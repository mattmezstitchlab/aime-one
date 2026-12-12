"""python tests/browser.py https://<déploiement de recette> ; ne jamais cibler la production de l'agence."""

import sys, os, tempfile, json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1].rstrip("/")
assert "grok.me" not in url and url.startswith("https://")
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    ctx = b.new_context(ignore_https_errors=True, viewport={"width": 1440, "height": 940})
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(url, wait_until="domcontentloaded")
    page.locator('.one-cards').wait_for(timeout=45000)
    page.screenshot(path='/tmp/one-accueil.png')
    page.get_by_role('button',name='Ouvrir Le Mont Noir — 365',exact=True).click()
    page.locator(".v-hero h1").wait_for(timeout=45000)
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    page.screenshot(path="/tmp/recette-desktop.png")

    def button(name):
        return page.get_by_role("button", name=name, exact=True).first

    button("Photo suivante").click()
    assert "02" in page.locator(".v-carousel").inner_text()
    button("Photo précédente").click()
    page.get_by_role("textbox", name="Titre", exact=True).fill("Titre indépendant")
    expect(page.locator(".v-hero h1")).to_have_text("Titre indépendant")
    page.locator(".stage-foot button").filter(has_text="Enregistré en recette").wait_for(timeout=25000)
    page.reload()
    expect(page.locator(".v-hero h1")).to_have_text("Titre indépendant", timeout=20000)
    print("Rechargement du brouillon serveur validé")
    button("System Health").click()
    button("Lancer les 21 scénarios").click()
    button("En cours…").wait_for(state="hidden", timeout=90000)
    page.wait_for_timeout(900)
    page.screenshot(path="/tmp/recette-health.png")
    print("Mesures de la série :", page.locator(".check-row summary").all_inner_texts())
    print("détails", page.locator(".check-row p").all_text_contents())
    expect(page.locator(".check-row .ok")).to_have_count(21)
    expect(page.locator(".check-row").filter(has_text="Non vérifiée")).to_have_count(21)
    button("Registre").click()
    expect(page.locator(".run-row")).to_have_count(1)
    page.locator(".run-row summary").first.click()
    expect(page.locator(".reg-result")).to_have_count(21)
    measure = page.evaluate(
        "async()=>{const [r]=await(await fetch('/api/health',{cache:'no-store'})).json();return {at:r.at,build:r.build,results:r.results}}"
    )
    assert len(measure["results"]) == 21
    button("Éditeur").first.click()
    button("Publier").click()
    button("Publier en recette").click()
    page.locator("dialog").wait_for(state="hidden", timeout=25000)
    button("Exporter").click()
    with page.expect_download(timeout=50000) as dl:
        page.get_by_role("button", name="Site HTML autonome").click()
    with tempfile.TemporaryDirectory() as folder:
        path = Path(folder) / "test.html"
        dl.value.save_as(path)
        print("Export", path.stat().st_size, "octets", hashlib.sha256(path.read_bytes()).hexdigest())
        data = path.read_bytes().split(b'id="aime-embedded"')[1].split(b">", 1)[1].split(b"</script>")[0]
        assert b"privateNotes" not in data and len(json.loads(data)["site"]["content"]["events"]) == 8
        offline = b.new_context(offline=True, viewport={"width": 1180, "height": 820})
        test = offline.new_page()
        req = []
        test.on("request", lambda r: req.append(r.url[:120]) if r.url.startswith("http") else None)
        test.on("pageerror", lambda e: errors.append(str(e)))
        test.add_init_script(
            "for(const storage of ['localStorage','sessionStorage','indexedDB'])Object.defineProperty(window,storage,{get(){throw Error('Stockage interdit')}})"
        )
        test.goto(path.as_uri())
        expect(test.locator(".v-hero h1")).to_have_text("Titre indépendant")
        assert test.locator(".v-bg img").evaluate("i=>i.naturalWidth>0")
        test.screenshot(path="/tmp/qa-autonome.png")
        test.locator("[data-route=programmation]").click()
        for name, code in [
            ("Agenda", "agenda"),
            ("Calendrier", "calendrier"),
            ("Cartes", "cartes"),
            ("Chronologie", "timeline"),
            ("Liste", "liste"),
        ]:
            test.get_by_role("button", name=name, exact=True).first.click()
            expect(test.locator('[data-view="' + code + '"]')).to_contain_text("La Maison des mémoires")
        test.locator("[data-route=carte]").click()
        expect(test.locator(".v-marker")).to_have_count(9)
        assert not req, req
        print(
            "Lecteur autonome : file:, contexte neuf, réseau coupé, stockage interdit, titre, photo, cinq vues et 9 marqueurs, aucune requête HTTP"
        )
        measure["export_examine"] = {
            "octets": path.stat().st_size,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
            "requetes_http": len(req),
            "repères": test.locator(".v-marker").count(),
        }
    # Nettoyage par le même cookie de capacité, sans privilège de maintenance.
    page.evaluate(
        """async()=>{const list=await(await fetch('/api/projects')).json();for(const r of list){const edit=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const nr=await (await edit('PUT',{id:r.id,action:'archive',revision:r.revision})).json();await edit('DELETE',{id:r.id,revision:nr.revision})}}"""
    )
    for w, h in [(375, 812), (1280, 800), (1600, 1000)]:
        mobile = b.new_page(ignore_https_errors=True, viewport={"width": w, "height": h})
        mobile.goto(url)
        mobile.get_by_role('button',name='Ouvrir Le Mont Noir — 365',exact=True).click()
        mobile.locator(".v-hero").wait_for()
        mobile.wait_for_timeout(800)
        mobile.screenshot(path="/tmp/recette-%s.png" % w)
        assert mobile.evaluate("document.documentElement.scrollWidth<=innerWidth")
        mobile.close()
    print("Erreurs JS :", errors)
    assert not errors
    if os.getenv("AIME_MESURES"):
        measure.update(
            {"environnement": "Recette isolée · Chromium " + b.version, "production": "Non vérifiée"}
        )
        Path(os.environ["AIME_MESURES"]).write_text(json.dumps(measure, ensure_ascii=False, indent=2) + "\n")
    b.close()
