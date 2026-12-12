"""Test du gestionnaire ZIP. Le fichier synthétique est un contrat de contrôle, pas UNION."""

import io, json, sys, zipfile
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1].rstrip("/")
assert url.startswith("https://") and "grok.me" not in url
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    pg = browser.new_page(viewport={"width": 1366, "height": 880})
    pg.set_default_timeout(20000)
    errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.goto(url, wait_until="domcontentloaded")

    def click(name):
        pg.get_by_role("button", name=name, exact=True).first.click()

    def load(manifest, allowed=True):
        payload = io.BytesIO()
        with zipfile.ZipFile(payload, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("control/do-not-load.js", "window.executedByManager=true")
            z.writestr("control/aime-one/manifest.json", json.dumps(manifest))
        pg.locator("input[type=file]").set_input_files(
            {"name": "controle.zip", "mimeType": "application/zip", "buffer": payload.getvalue()}
        )
        if allowed:
            pg.locator("dialog input[type=checkbox]").check()
        else:
            expect(pg.locator("dialog [role=alert]").first).to_be_visible()

    click("Univers")
    pg.locator(".one-resource").first.click()
    with pg.expect_download() as d:
        click("Exporter le manifeste")
    original = json.loads(d.value.path().read_text())
    click("Fermer")
    m = {
        **original,
        "id": "exemple-controle",
        "name": "Paquet de contrôle",
        "author": "Vérification",
        "license": "CC0-1.0",
        "notice": "Test de contrôle des contrats",
    }
    click("Importer un univers")
    load(m)
    click("Enregistrer l’univers")
    pg.locator("dialog").wait_for(state="hidden")
    click("Externes")
    pg.locator(".one-resource").first.click()
    click("Installer l’univers")
    pg.locator("dialog").wait_for(state="hidden")
    pg.locator(".one-resource").first.click()
    click("Mettre à jour")
    m["version"] = "1.1.1"
    load(m)
    click("Appliquer la mise à jour")
    pg.locator("dialog").wait_for(state="hidden")
    expect(pg.locator(".one-resource").first).to_contain_text("1.1.1")
    pg.locator(".one-resource").first.click()
    click("Désinstaller")
    click("Confirmer la désinstallation")
    pg.locator("dialog").wait_for(state="hidden")
    click("Importer un univers")
    load({**m, "script": "non pris en charge"}, False)
    expect(pg.get_by_role("button", name="Enregistrer l’univers")).to_be_disabled()
    assert not pg.evaluate("window.executedByManager===true")
    assert not errors, errors
    print(
        "Archive déclarative : enregistrement, installation, mise à jour 1.1.1, désinstallation, exécutable ignoré et champ script refusé."
    )
    browser.close()
