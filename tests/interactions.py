"""Vérifications de recette via la seule interface, puis nettoyage API du contexte de test."""

import sys, tempfile, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1].rstrip("/")
assert url.startswith("https://") and "grok.me" not in url
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    pg = browser.new_page(viewport={"width": 1440, "height": 920})
    pg.set_default_timeout(12000)
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url, wait_until="domcontentloaded", timeout=25000)
    pg.get_by_role('button',name='Ouvrir Le Mont Noir — 365',exact=True).click(timeout=30000)
    pg.locator(".v-hero").wait_for(timeout=20000)

    def press(k):
        pg.get_by_role("button", name=k, exact=True).first.click()

    def reader(k):
        pg.locator(".visitor").get_by_role("button", name=k, exact=True).first.click()

    def fill(name, value):
        pg.get_by_role("textbox", name=name, exact=True).first.fill(value)

    def route(k):
        pg.locator('[data-route="' + k + '"]').click()

    try:
        press("Collections")
        pg.locator(".record-open").first.click()
        fill("Titre *", "Événement relais")
        pg.locator("dialog:visible").get_by_role("button", name="Enregistrer").click()
        expect(pg.locator(".record-open").first).to_contain_text("Événement relais")
        press("Éditeur")
        pg.locator(".v-search input").fill("evenement relais")
        expect(pg.locator(".v-results")).to_contain_text("Événement relais")
        press("Annuler")
        expect(pg.locator(".v-results")).not_to_contain_text("Événement relais")
        press("Rétablir")
        expect(pg.locator(".v-results")).to_contain_text("Événement relais")
        press("Vidéo")
        pg.wait_for_function('document.querySelector(".visitor video")?.currentTime > 0.2')
        reader("Pause")
        assert pg.locator("video").evaluate("el=>el.paused")
        press("Photo")
        print("Édition, index, historique, lecture vidéo et pause : OK")
        for lang, sample in [("en", "Sometimes"), ("nl", "Soms"), ("fr", "Il suffit")]:
            pg.locator('select[aria-label="Langue du contenu"]').first.select_option(lang)
            expect(pg.locator(".v-hero h1")).to_contain_text(sample)
        pg.locator('.v-navtools button[aria-label="Accessibilité"]').click()
        pg.get_by_label("Contraste renforcé").check()
        pg.keyboard.press("Escape")
        expect(pg.locator(".visitor")).to_have_class("visitor pref-contrast")
        press("Cadran des saisons")
        reader("Été")
        expect(pg.locator(".v-season-panel")).to_contain_text("Événement relais")
        press("Découverte")
        reader("Composer mon parcours")
        expect(pg.locator(".v-block-discovery .v-list button").first).to_be_visible()
        print("Langues, contraste, cadran, parcours : OK")
        pg.locator(".page-switch select").select_option("carte")
        expect(pg.locator(".v-marker")).to_have_count(9)
        for mode in ["Plan", "Satellite", "Clair", "Sombre"]:
            reader(mode)
            pg.wait_for_timeout(800)
            tiles = pg.locator(".leaflet-tile-loaded").count()
            print(
                "Fond",
                mode,
                ":",
                tiles,
                "tuiles chargées, avertissement :",
                pg.locator(".v-geo>p").count() > 0,
            )
        pg.locator(".v-route select").select_option(index=1)
        pg.locator(".leaflet-overlay-pane path").wait_for()
        route("programmation")
        reader("Cartes")
        expect(pg.locator(".v-mosaic")).to_contain_text("Événement relais")
        pg.locator(".v-mosaic button").first.click()
        pg.locator(".v-dialog").wait_for()
        pg.keyboard.press("Escape")
        press("Outils")
        press("Communication Studio")
        expect(pg.locator("canvas")).to_have_attribute("aria-label", "Événement relais")
        pg.locator(".poster-grid select").nth(1).select_option("square")
        expect(pg.get_by_role("button", name="PNG")).to_be_enabled()
        assert pg.locator("canvas").evaluate("el=>el.width===el.height")
        with pg.expect_download(timeout=15000) as dl:
            press("PNG")
        assert dl.value.path().read_bytes()[:8] == b"\x89PNG\r\n\x1a\n"
        press("Outils")
        press("Simulateur économique")
        before = pg.locator(".sim-output strong").inner_text()
        pg.locator(".sim input").first.press("ArrowRight")
        assert pg.locator(".sim-output strong").inner_text() != before
        print("Carte, programmation, communication PNG, simulation : OK")
        press("Éditeur")
        press("Collections")
        pg.get_by_role("button", name="Rendre privé", exact=True).first.click()
        press("Éditeur")
        expect(pg.locator(".visitor")).not_to_contain_text("Événement relais")
        press("Annuler")
        press("Collections")
        press("Archiver")
        press("Archives")
        expect(pg.locator(".record-open").first).to_contain_text("Événement relais")
        press("Restaurer")
        press("Actives")
        expect(pg.locator(".record-open").first).to_contain_text("Événement relais")
        print("Privé, archive et restauration : OK")
        press("Outils")
        press("Instances")
        pg.locator(".model-card").nth(1).click()
        expect(pg.locator(".project-pick")).to_contain_text("Halle")
        assert pg.locator(".history-buttons button").first.is_disabled()
        press("Exporter")
        with pg.expect_download() as bundle:
            pg.get_by_role("button", name="Bundle Studio", exact=False).click()
        body = json.loads(bundle.value.path().read_text())
        assert "Mont Noir" not in str(body)
        press("Outils")
        press("Instances")
        pg.locator('.tool-header button[aria-label="Importer un projet"]').click()
        pg.locator("dialog input[type=file]").set_input_files(
            {"name": "aime.json", "mimeType": "application/json", "buffer": json.dumps(body).encode("utf8")}
        )
        pg.get_by_text("Structure validée", exact=False).wait_for()
        pg.locator("dialog").get_by_role("button", name="Importer").click()
        expect(pg.locator(".project-pick")).to_contain_text("importé", timeout=15000)
        press("Outils")
        press("Instances")
        pg.locator('.tool-header button[aria-label="Nouveau projet"]').click()
        press("Composer")
        fill("Nom du projet", "Atelier de recette")
        fill("Décrivez le projet", "Un lieu culturel avec des spectacles et un agenda")
        press("Créer le projet")
        expect(pg.locator(".project-pick")).to_contain_text("Atelier de recette", timeout=15000)
        expect(pg.locator(".visitor")).not_to_contain_text("Mont Noir")
        print("Changement, import bundle et projet issu du Composer : OK")
        assert not errors, errors
    finally:
        pg.wait_for_timeout(2100)
        pg.evaluate(
            """async()=>{const list=await(await fetch('/api/projects')).json();for(const r of list){const edit=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const nr=await (await edit('PUT',{id:r.id,action:'archive',revision:r.revision})).json();await edit('DELETE',{id:r.id,revision:nr.revision})}}"""
        )
        browser.close()
