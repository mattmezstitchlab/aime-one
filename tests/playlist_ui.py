"""Démonstration isolée dans le Studio. Pas de modification de projet pendant les essais."""

import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect

base = sys.argv[1].rstrip("/")
assert base.startswith("https://") and "grok.me" not in base
root = Path("dist").resolve()


def load(route):
    path = urlparse(route.request.url).path
    file = (root / (path.lstrip("/") or "index.html")).resolve()
    assert root in file.parents
    if not path.startswith("/api/") and file.is_file():
        return route.fulfill(path=file)
    return route.continue_()


with sync_playwright() as p:
    browser = p.chromium.launch(args=["--no-sandbox"])
    ctx = browser.new_context(viewport={"width": 1440, "height": 928})
    if "--local" in sys.argv:
        ctx.route(base + "/**", load)
    page = ctx.new_page()
    page.set_default_timeout(10000)
    errors = []
    writes = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "request",
        lambda r: (
            writes.append((r.method, r.url.split("?")[0]))
            if r.method not in ("GET", "HEAD", "OPTIONS") and r.url.startswith(base + "/api/")
            else None
        ),
    )

    def press(name, area=page):
        area.get_by_role("button", name=name, exact=True).first.click()

    def assert_state(who, title, state):
        expect(who.locator(".pl-row").filter(has_text=title).first).to_have_attribute("data-status", state)

    def shot(name):
        page.wait_for_timeout(240)
        page.screenshot(path="/tmp/playlist-release-" + name + ".png")

    page.goto(base, wait_until="domcontentloaded", timeout=24000)
    page.locator(".pl-launch").wait_for(timeout=21000)
    page.locator(".pl-launch").click()
    guest = page.locator("[data-role=guest]")
    owner = page.locator("[data-role=owner]")
    dj = page.locator("[data-role=dj]")
    left = page.locator(".left-pane")
    right = page.locator(".right-pane")
    dialog = page.locator("dialog[open]")
    expect(page.locator(".pl-person")).to_have_count(3)
    shot("initial")
    page.get_by_label("Rechercher un morceau").fill("etoiles")
    guest.locator(".pl-results button").first.click()
    press("Proposer", dialog)
    assert_state(guest, "Sous les étoiles", "pending")
    assert_state(owner, "Sous les étoiles", "pending")
    expect(dj).not_to_contain_text("Sous les étoiles")
    expect(guest).to_contain_text("Quota de suggestions atteint")
    press("Refuser", owner.locator(".pl-row").filter(has_text="Sous les étoiles"))
    page.get_by_label("Motif du refus (facultatif)").fill("Autre ambiance")
    press("Confirmer le refus")
    assert_state(guest, "Sous les étoiles", "rejected")
    expect(guest).to_contain_text("Autre ambiance")
    press("Proposer un morceau", guest)
    page.get_by_label("Titre du morceau").fill("Soirée témoin")
    page.get_by_label("Artiste", exact=True).fill("Quartet témoin")
    press("Proposer", dialog)
    press("Valider", owner.locator(".pl-row").filter(has_text="Soirée témoin"))
    assert_state(guest, "Soirée témoin", "approved")
    assert_state(dj, "Soirée témoin", "approved")
    shot("approved")
    press("Monter Soirée témoin", dj)
    expect(dj.locator(".pl-track").first).to_contain_text("Soirée témoin")
    dj.get_by_label("Moment de Soirée témoin").select_option("party")
    row = dj.locator(".pl-row").filter(has_text="Soirée témoin")
    press("Note", row)
    page.get_by_label("Consigne de mixage").fill("Final court")
    press("Enregistrer", dialog)
    expect(row).to_contain_text("Final court")
    press("Préparer", row)
    assert_state(guest, "Soirée témoin", "prepared")
    press("Marquer diffusé", row)
    assert_state(owner, "Soirée témoin", "played")
    press("Annuler la dernière action simulée")
    assert_state(dj, "Soirée témoin", "prepared")
    press("Rétablir la dernière action simulée")
    assert_state(dj, "Soirée témoin", "played")
    press("Moments et préférences", owner)
    dialog.get_by_label("Nom du moment 1", exact=True).fill("Accueil")
    page.get_by_label("Préférences musicales").fill("Jazz instrumental")
    press("Enregistrer", dialog)
    expect(dj).to_contain_text("Accueil")
    expect(dj).to_contain_text("Jazz instrumental")
    press("Voir le conducteur")
    expect(dialog).to_contain_text("Final court")
    press("Fermer", dialog)
    guest.locator(".pl-track").filter(has_text="Soirée témoin").first.click()
    expect(dialog).to_contain_text("Morceau préparé")
    press("Voir dans le graphe")
    expect(page.locator(".pl-trace")).to_contain_text("Marqué diffusé")
    shot("history")
    print(
        "Rôles simultanés, recherche, quota, refus motivé, proposition libre, classement, conducteur, historique et annulations vérifiés."
    )
    press("Événements", left)
    for case, detail in [
        ("Conflit de version", "Conflit"),
        ("Erreur de saisie", "Saisissez"),
        ("Refus d’accès", "non autorisée"),
    ]:
        press(case, left)
        expect(page.locator(".pl-flow")).to_contain_text(detail)
        expect(page.locator(".pl-flow")).to_contain_text("Journal uniquement")
    press("Règles", left)
    press("Vues simultanées des acteurs")
    press("Augmenter le quota", left)
    left.get_by_label("Qui valide ?").select_option("organizer")
    page.locator("[data-role=organizer]").wait_for()
    left.get_by_label("Qui valide ?").select_option("owner")
    right.get_by_label("Proposer un morceau", exact=True).uncheck()
    expect(guest).to_contain_text("Permission de proposer suspendue")
    right.get_by_label("Proposer un morceau", exact=True).check()
    press("Vue individuelle")
    for role in ["owner", "organizer", "dj", "collaborator", "visitor", "guest"]:
        right.get_by_label("Rôle simulé").select_option(role)
        expect(page.locator(".pl-person")).to_have_attribute("data-role", role)
    press("Vues simultanées des acteurs")
    right.get_by_label("Projet simulé").select_option("demonstration-scene")
    expect(guest).not_to_contain_text("Soirée témoin")
    right.get_by_label("Projet simulé").select_option("camille-louis")
    assert_state(guest, "Soirée témoin", "played")
    press("Données", right)
    right.locator(".pl-data button").filter(has_text="Soirée témoin").first.click()
    page.get_by_label("Titre du morceau").fill("Final témoin")
    press("Enregistrer", dialog)
    assert_state(dj, "Final témoin", "played")
    press("Acteurs", right)
    right.locator(".pl-actor-edit").click()
    page.get_by_label("Nom de l’acteur").fill("Lou")
    page.get_by_label("Organisation simulée").select_option("hosts")
    press("Enregistrer", dialog)
    expect(guest.locator(".pl-person-head")).to_contain_text("Lou")
    print(
        "Contrôles AI et ME, conflits, erreurs, données, permissions de démonstration, six rôles et isolation des contextes vérifiés."
    )
    page.set_viewport_size({"width": 375, "height": 812})
    shot("mobile")
    press("DJ", page.locator(".pl-jump"))
    expect(dj).to_be_in_viewport()
    press("AI — AIME ONE")
    press("Réinitialiser", left)
    press("Réinitialiser les essais")
    press("+ — Simulation et composition")
    expect(guest).not_to_contain_text("Final témoin")
    press("Quitter")
    expect(page.locator(".one-home")).to_be_visible()
    assert not writes, writes
    assert not errors, errors
    print(
        "Mobile : accès aux vues, remise à zéro et sortie vérifiés. Aucune requête de mutation à l’API AIME ONE pendant la simulation."
    )
    if "--installation" in sys.argv:
        # Installation volontaire, distincte du temps d’expérience. Ce navigateur ne contient que le projet d’essai.
        page.set_viewport_size({"width": 1440, "height": 920})
        try:
            press("Créer un projet vide")
            dialog.locator("input").first.fill("Essai Playlist ONE")
            press("Créer le projet", dialog)
            press("Accueil AIME ONE")
            press("Market")
            page.locator(".one-resource").filter(has_text="Playlist collaborative").first.click()
            page.locator("dialog summary").filter(has_text="Portfolio vivant").click()
            expect(dialog).to_contain_text("Problématique")
            press("Installer dans un projet", dialog)
            dialog.get_by_label("Suggestions par invité").select_option("5")
            dialog.locator(".one-tick input").check()
            press("Confirmer l’installation", dialog)
            page.locator(".pl-hero").wait_for(timeout=25000)
            expect(page.locator("[data-quota]")).to_have_text("5")

            def project():
                return page.evaluate(
                    """async()=>{const list=await(await fetch('/api/projects')).json();if(list.length!==1)throw Error('Nombre de projets incorrect');return(await fetch('/api/projects?id='+list[0].id)).json()}"""
                )

            before = project()
            assert any(x["id"] == "playlist" for x in before["draft"]["library"]["instruments"])
            writes.clear()
            press("Proposer un morceau", guest)
            dialog.get_by_label("Titre du morceau").fill("Suggestion privée de contrôle")
            dialog.get_by_label("Artiste").fill("Essai")
            press("Proposer", dialog)
            press("Valider", owner)
            expect(dj).to_contain_text("Suggestion privée de contrôle")
            press("Quitter")
            page.locator(".frame").wait_for()
            assert project() == before and not writes, writes
            press("Simuler la playlist")
            expect(guest).not_to_contain_text("Suggestion privée de contrôle")
            expect(page.locator("[data-quota]")).to_have_text("5")
            print(
                "Installation consentie sur un projet privé de contrôle, quota initial retrouvé. Le projet et sa révision restent identiques avant et après l’essai."
            )
        finally:
            page.evaluate(
                """async()=>{const get=(method,b)=>fetch('/api/projects',{method,headers:{'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).then(r=>r.json());for(const {id,revision} of await get('GET')){const next=await get('PUT',{id,revision,action:'archive'});await get('DELETE',{id,revision:next.revision})}}"""
            )
    browser.close()
