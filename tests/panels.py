"""Exercice des panneaux de l’éditeur existant, sur des copies privées des projets AIME ONE.

python tests/panels.py https://<origine-demo> --local : servir le build dist/ dans
Chromium, avec les véritables API de l'origine de démonstration, sans serveur de développement.
Sans --local : rejouer les mêmes contrôles sur la version déployée.
"""

import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip("/")
assert base.startswith("https://") and "grok.me" not in base
local = "--local" in sys.argv
root = Path("dist").resolve()


def use_build(route):
    path = urlparse(route.request.url).path
    if path.startswith("/api/"):
        return route.continue_()
    file = (root / (path.lstrip("/") or "index.html")).resolve()
    assert root in file.parents
    return route.fulfill(path=file) if file.is_file() else route.continue_()


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 1440, "height": 920})
    if local:
        ctx.route(base + "/**", use_build)
    pg = ctx.new_page()
    pg.set_default_timeout(15000)
    errors = []
    pg.on("pageerror", lambda error: errors.append(str(error)))
    left, stage, right = [pg.locator(s) for s in (".left-pane", ".stage", ".right-pane")]

    def click(area, name):
        area.get_by_role("button", name=name, exact=True).first.click()

    def wait_save():
        stage.locator(".stage-foot button").filter(has_text="Enregistré en recette").wait_for(timeout=30000)

    def switch(zone):
        pg.locator('.zone-switch button[data-zone="' + zone + '"]').click()

    def width(area):
        return round(area.bounding_box()["width"])

    try:
        pg.goto(base, wait_until="domcontentloaded", timeout=30000)
        click(pg, "Ouvrir Le Mont Noir — 365")
        expect(left).to_have_attribute("aria-label", "AI — AIME ONE")
        expect(stage).to_have_attribute("aria-label", "+ — Simulation et composition")
        expect(right).to_have_attribute("aria-label", "ME — UNION")
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(400)
        pg.screenshot(path="/tmp/aime-panels.png")
        click(left, "Apparence")
        click(left, "Centré")
        assert stage.locator(".v-hero.align-center").count() == 1
        right.get_by_label("Titre", exact=True).fill("Panorama en direct")
        assert stage.locator(".v-hero h1").text_content() == "Panorama en direct"
        assert stage.locator(".v-hero.align-center").count() == 1
        click(pg, "Annuler")
        expect(stage.locator(".v-hero h1")).not_to_have_text("Panorama en direct")
        click(pg, "Rétablir")
        expect(stage.locator(".v-hero h1")).to_have_text("Panorama en direct")
        click(right, "Identité")
        right.get_by_label("Nom du site").fill("Belvédère de contrôle")
        expect(stage.locator(".v-brand")).to_contain_text("Belvédère de contrôle")
        right.get_by_label("Notes privées · jamais exportées").fill("Sentinelle invisible")
        expect(stage).not_to_contain_text("Sentinelle invisible")
        click(right, "Contenu")
        click(left, "Structure")
        click(left, "Masquer Hero")
        expect(stage.locator(".v-hero")).to_have_count(0)
        click(left, "Afficher Hero")
        expect(stage.locator(".v-hero h1")).to_have_text("Panorama en direct")
        print(
            "Territoires : structure, apparence et textes sur le même brouillon, historique et exclusion des notes privées vérifiés."
        )
        for area, zone, direction in [(left, "AI", 1), (right, "ME", -1)]:
            grip = pg.get_by_role("separator", name="Redimensionner le panneau " + zone)
            start = width(area)
            box = grip.bounding_box()
            x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
            pg.mouse.move(x, y)
            pg.mouse.down()
            pg.mouse.move(x + direction * 64, y, steps=5)
            pg.mouse.up()
            assert width(area) >= start + 54
            after = width(area)
            grip.press("ArrowRight" if direction == 1 else "ArrowLeft")
            assert width(area) > after
            saved = width(area)
            click(area, "Replier le panneau " + zone)
            assert width(area) < 70
            click(area, "Déplier le panneau " + zone)
            assert abs(width(area) - saved) <= 1
            grip.dblclick()
            assert abs(width(area) - start) <= 1
        click(stage, "Agrandir le canevas")
        expect(left).not_to_be_visible()
        click(stage, "Rétablir les panneaux")
        wait_save()
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        print(
            "Bureau : deux séparateurs à la souris et au clavier, repli, restauration des largeurs, réinitialisation et grand canevas vérifiés."
        )
        click(pg, "Accueil AIME ONE")
        click(pg, "Ouvrir Camille & Louis")
        pg.set_viewport_size({"width": 375, "height": 812})
        switch("ai")
        click(left, "Apparence")
        click(left, "Gauche")
        switch("me")
        right.get_by_label("Titre", exact=True).fill("Une journée ensemble")
        switch("plus")
        expect(stage.locator(".v-hero h1")).to_have_text("Une journée ensemble")
        expect(stage.locator(".v-hero.align-center")).to_have_count(0)
        pg.screenshot(path="/tmp/aime-panels-mobile.png")
        switch("ai")
        expect(left.get_by_role("button", name="Gauche")).to_have_attribute("aria-pressed", "true")
        click(left, "Structure")
        click(left, "Programme")
        switch("plus")
        click(stage, "Calendrier")
        expect(stage.locator('[data-view="calendrier"]')).to_be_visible()
        switch("me")
        right.get_by_label("Titre dans le menu").fill("Notre programme")
        switch("ai")
        expect(left.locator(".page-row.current")).to_contain_text("Notre programme")
        switch("plus")
        expect(stage.locator(".v-page h1")).to_have_text("Notre programme")
        expect(stage.locator('[data-view="calendrier"]')).to_be_visible()
        wait_save()
        assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth")
        rows = pg.evaluate('async()=>await (await fetch("/api/projects")).json()')
        assert len(rows) == 2 and not any(r["publication"] for r in rows)
        pg.reload(wait_until="domcontentloaded")
        expect(stage.locator(".v-hero h1")).to_have_text("Une journée ensemble", timeout=25000)
        assert not errors, errors
        print(
            "Mariage natif à 375 px : AI / + / ME, sélection, texte, page, calendrier et rechargement du brouillon vérifiés. Deux instances privées, aucune publication."
        )
    finally:
        if pg.url.startswith(base):
            pg.evaluate(
                """async()=>{const get=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());const list=await get('GET');for(const {id,revision} of list){const next=await get('PUT',{id,revision,action:'archive'});await get('DELETE',{id,revision:next.revision})}}"""
            )
        browser.close()
