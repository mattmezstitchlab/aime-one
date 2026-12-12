"""Test du pilote Calendrier dans un projet de référence du même espace AIME ONE."""

import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1].rstrip("/")
assert url.startswith("https://") and "grok.me" not in url
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    page = b.new_page(viewport={"width": 1420, "height": 930})
    page.set_default_timeout(22000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def click(name):
        page.get_by_role("button", name=name, exact=True).first.click()

    def state():
        return page.evaluate(
            """async()=>{const list=await(await fetch('/api/projects')).json();if(list.length!==1)throw Error('Nombre inattendu de projets');return (await fetch('/api/projects?id='+list[0].id)).json()}"""
        )

    def market():
        click("Accueil AIME ONE")
        click("Market")
        page.locator(".one-pills button").filter(has_text="Représentations").click()
        page.locator("button.one-resource").filter(has_text="Calendrier").first.click()

    def consent(button):
        page.locator("dialog .one-tick input").check()
        click(button)
        page.locator("dialog[open]").wait_for(state="hidden")
        page.locator(".studio-header").wait_for()

    page.goto(url, wait_until="domcontentloaded")
    try:
        click("Market")
        expect(page.locator(".one-pills button")).to_have_count(8)
        click("Contrat UNION")
        expect(page.locator("dialog")).to_contain_text("Non connecté")
        page.locator("dialog summary").filter(has_text="Vérifier la compatibilité").click()
        page.get_by_role("checkbox", name="Événements").check()
        click("Vérifier les contrats")
        expect(page.locator(".cap-preflight [aria-live]")).to_contain_text("Cartographie · nécessite places")
        expect(page.locator(".cap-preflight [aria-live]")).to_contain_text("Calendrier")
        click("Fermer")
        click("Accueil")
        click("Choisir un modèle")
        page.locator("button.one-resource").filter(has_text="La Halle des Arts").click()
        click("Utiliser ce modèle")
        page.locator("dialog input").first.fill("Scène de référence")
        click("Créer le projet")
        page.locator(".studio-header").wait_for()
        click("Publier")
        click("Publier en recette")
        page.locator("dialog[open]").wait_for(state="hidden")
        before = state()
        market()
        expect(page.locator("dialog")).to_contain_text("Mise à jour disponible")
        click("Démonstration")
        page.locator(".cap-preview .v-calendar").wait_for()
        page.locator(".cap-preview .v-calendar button").first.click()
        page.locator(".v-dialog").wait_for()
        page.keyboard.press("Escape")
        click("Retour à la fiche")
        click("Mettre à jour")
        page.get_by_label("Premier jour de la semaine").select_option("sunday")
        consent("Confirmer la mise à jour")
        expect(page.locator(".frame .v-calendar b").first).to_contain_text("dim")
        updated = state()
        assert updated["id"] == before["id"]
        assert updated["published"] == before["published"]
        assert before["draft"]["content"] == updated["draft"]["content"]
        assert updated["versions"][0]["name"] == "Avant mise à jour · Calendrier"
        click("Collections")
        page.locator(".record-open").first.click()
        page.get_by_role("textbox", name="Titre *").fill("Concert partagé")
        page.locator("dialog").get_by_role("button", name="Enregistrer", exact=True).click()
        click("Éditeur")
        page.locator(".stage-foot").filter(has_text="Enregistré en recette").wait_for()
        click("Agenda")
        expect(page.locator(".frame [data-view]")).to_contain_text("Concert partagé")
        market()
        click("Désinstaller")
        consent("Confirmer la désinstallation")
        after = state()
        assert after["published"] == before["published"]
        assert after["draft"]["content"]["events"][0]["title"]["fr"] == "Concert partagé"
        assert not any(i["id"] == "calendar" for i in after["draft"]["library"]["instruments"])
        market()
        click("Installer dans un projet")
        consent("Confirmer l’installation")
        installed = state()
        assert installed["id"] == before["id"]
        assert installed["draft"]["content"] == after["draft"]["content"]
        assert installed["published"] == before["published"]
        click("Outils")
        click("Versions et partage")
        page.locator(".one-version").first.get_by_role("button", name="Restaurer").click()
        click("Confirmer la restauration")
        page.locator("dialog[open]").wait_for(state="hidden")
        restored = state()
        assert restored["draft"] == after["draft"] and restored["published"] == before["published"]
        assert not errors, errors
        print(
            "Projet de référence : démo, mise à jour 1.1.0, semaine au dimanche, propagation du titre, désinstallation, réinstallation et restauration sans nouvelle instance ni modification de la publication."
        )
    finally:
        page.evaluate(
            """async()=>{const list=await(await fetch('/api/projects')).json();for(const r of list){const edit=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});const nr=await (await edit('PUT',{id:r.id,action:'archive',revision:r.revision})).json();await edit('DELETE',{id:r.id,revision:nr.revision})}}"""
        )
        b.close()
