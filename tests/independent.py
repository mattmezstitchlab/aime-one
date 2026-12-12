"""python tests/independent.py [https://origine-de-démo] : sans origine, tester dist/ sans serveur."""

from playwright.sync_api import sync_playwright, expect
from pathlib import Path
from urllib.parse import urlparse
import sys

static = len(sys.argv) < 2
base = "https://aime.invalid" if static else sys.argv[1].rstrip("/")
assert base.startswith("https://") and "grok.me" not in base
root = Path("dist").resolve()
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 1440, "height": 940})
    pg = ctx.new_page()
    errors = []
    writes = []
    pg.on("pageerror", lambda e: errors.append(str(e)))

    def request(r):
        if r.url.startswith(base + "/api/") and r.method != "GET":
            writes.append(r.method)

    pg.on("request", request)

    def local(r):
        u = urlparse(r.request.url)
        dest = (root / (u.path.strip("/") or "index.html")).resolve()
        if not u.hostname == "aime.invalid" or root not in dest.parents or not dest.is_file():
            return r.fulfill(status=404, body="Pas de service distant")
        return r.fulfill(path=dest)

    if static:
        pg.route("**/*", local)
    pg.set_default_timeout(12000)
    pg.goto(base, wait_until="domcontentloaded", timeout=28000)
    pg.locator(".one-home").wait_for(timeout=30000)
    if static:
        expect(pg.locator(".trial-banner")).to_contain_text("Démo autonome")
    else:
        expect(pg.locator(".trial-banner")).to_have_count(0)
    dialog = pg.locator("dialog[open]")

    def click(k, scope=pg):
        scope.get_by_role("button", name=k, exact=True).first.click()

    def start(resource, target=None):
        click("Market")
        pg.locator("button.one-resource").filter(has_text=resource).first.click()
        click("Essayer +")
        expect(dialog).to_contain_text("Choisir un projet")
        if target:
            dialog.locator(".trial-targets button").filter(has_text=target).first.click()
        click("Ouvrir dans le Studio")
        pg.locator(".trial-header,.pl-bar").first.wait_for()

    def add(name):
        click("Combiner")
        dialog.locator(".trial-targets button").filter(has_text=name).first.click()

    def validate():
        click("Valider", pg.locator(".trial-header"))
        expect(dialog).to_contain_text("vérifiés")
        expect(dialog.locator(".primary")).to_be_disabled()
        dialog.locator(".one-tick input").check()
        click("Confirmer l’installation", dialog)
        dialog.wait_for(state="hidden", timeout=29000)
        pg.locator(".studio-header:not(.trial-header)").wait_for()

    def projects():
        return pg.evaluate(
            """async local=>local?(await import('/runtime/demo.js')).call('/api/projects'):await(await fetch('/api/projects')).json()""",
            static,
        )

    def discard():
        click("Quitter", pg.locator(".trial-header"))
        click("Quitter sans installer")
        pg.locator(".one-home").wait_for()

    try:
        assert projects() == []
        start("Calendrier", "Camille & Louis")
        pg.locator(".frame .v-calendar").wait_for()
        pg.get_by_label("Premier jour de la semaine").select_option("sunday")
        expect(pg.locator(".v-calendar>b").first).to_have_text("dim.")
        pg.get_by_label("Titre de la fiche", exact=True).fill("Fête locale")
        expect(pg.locator(".v-calendar")).to_contain_text("Fête locale")
        click("Comparer")
        expect(pg.locator(".trial-compare > section").first).not_to_contain_text("Fête locale")
        expect(pg.locator(".trial-compare > section").last).to_contain_text("Fête locale")
        click("Comparer")
        add("Timeline")
        expect(pg.locator(".v-timeline, [data-view=timeline]").first).to_contain_text("Fête locale")
        click("Annuler")
        expect(pg.locator(".trial-tools .menu-line")).to_have_count(1)
        click("Rétablir")
        expect(pg.locator(".trial-tools .menu-line")).to_have_count(2)
        pg.keyboard.press("Control+s")
        pg.wait_for_timeout(830)
        assert projects() == [] and not writes
        pg.get_by_label("Nom du site", exact=True).fill("Essai indépendant")
        validate()
        assert len(projects()) == 1
        click("Accueil AIME ONE")
        before = projects()
        writes.clear()
        start("Obsidienne", "Essai indépendant")
        expect(pg.locator(".frame .visitor")).to_have_class(__import__("re").compile("pref-dark"))
        pg.get_by_label("Nom du site").fill("Abandon")
        discard()
        assert before == projects() and not writes
        start("Recherche", "Essai indépendant")
        pg.get_by_label("Nom du site").fill("Essai final")
        validate()
        after = projects()
        assert (
            len(after) == 1
            and after[0]["revision"] == before[0]["revision"] + 1
            and after[0]["name"] == "Essai final"
        )
        pg.reload(wait_until="domcontentloaded")
        expect(pg.locator(".project-pick")).to_contain_text("Essai final")
        click("Accueil AIME ONE")
        start("Playlist collaborative", "Camille & Louis")
        click("Augmenter le quota")
        click("Retour à l’essai")
        expect(pg.get_by_label("Suggestions par invité")).to_have_value("4")
        discard()
        assert projects() == after
        pg.set_viewport_size({"width": 375, "height": 812})
        pg.locator("button.one-resource").filter(has_text="Calendrier").first.click()
        click("Essayer +")
        dialog.locator(".trial-targets button").filter(has_text="Camille & Louis").first.click()
        click("Ouvrir dans le Studio")
        click("AI — AIME ONE")
        add("Timeline")
        click("ME — UNION")
        pg.get_by_label("Titre de la fiche", exact=True).fill("Mobile ONE")
        click("+ — Simulation et composition")
        expect(pg.locator("[data-view=timeline]")).to_contain_text("Mobile ONE")
        click("Comparer")
        expect(pg.locator(".trial-compare>section")).to_have_count(2)
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        pg.set_viewport_size({"width": 1440, "height": 900})
        discard()
        assert projects() == after
        if static:
            click("Réglages")
            click("Administration")
            click("Lancer les 21 scénarios")
            pg.get_by_role("button", name="En cours…").wait_for(state="hidden", timeout=54000)
            expect(pg.locator(".check-row .ok")).to_have_count(21, timeout=20000)
            print("System Health autonome · 21 contrôles vérifiés sans API distante.")
        assert not errors, errors
        print(
            ("Autonome" if static else "Hébergé")
            + " : Essayer +, combinaison et réglages, original isolé, comparaison, installation, annulation, réouverture, multi-acteurs et mobile vérifiés."
        )
    except Exception:
        print("Erreurs JS", errors)
        print(pg.locator("body").inner_text()[-570:])
        pg.screenshot(path="/tmp/essayer-error.png")
        raise
    finally:
        if not static:
            pg.evaluate(
                """async()=>{const op=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());for(const {id,revision} of await op('GET')){const next=await op('PUT',{id,revision,action:'archive'});await op('DELETE',{id,revision:next.revision})}}"""
            )
        browser.close()
