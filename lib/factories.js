// Données des fabriques Arena, extraction cec3eaf9c6907a84ecb5523b0749c47d54818703dda2717f010148714bac1b35. Serveur uniquement.
export const sourceHash="cec3eaf9c6907a84ecb5523b0749c47d54818703dda2717f010148714bac1b35";
export const schemas={
  "people": {
    "label": [
      "Personnes",
      "Personen",
      "People"
    ],
    "icon": "user",
    "titleKey": "name",
    "fields": [
      "name",
      "role",
      "bio",
      "contact",
      "links"
    ]
  },
  "organizations": {
    "label": [
      "Organisations",
      "Organisaties",
      "Organizations"
    ],
    "icon": "building",
    "titleKey": "name",
    "fields": [
      "name",
      "type",
      "desc",
      "contact",
      "links"
    ]
  },
  "places": {
    "label": [
      "Lieux",
      "Plaatsen",
      "Places"
    ],
    "icon": "pin",
    "titleKey": "name",
    "fields": [
      "name",
      "category",
      "lat",
      "lng",
      "alt",
      "desc",
      "address",
      "hours",
      "access"
    ]
  },
  "events": {
    "label": [
      "Événements",
      "Evenementen",
      "Events"
    ],
    "icon": "calendar",
    "titleKey": "title",
    "fields": [
      "title",
      "cat",
      "season",
      "date",
      "time",
      "place",
      "dur",
      "pub",
      "desc",
      "img",
      "status"
    ]
  },
  "services": {
    "label": [
      "Services",
      "Diensten",
      "Services"
    ],
    "icon": "wrench",
    "titleKey": "name",
    "fields": [
      "name",
      "provider",
      "category",
      "desc",
      "price",
      "contact"
    ]
  },
  "products": {
    "label": [
      "Produits",
      "Producten",
      "Products"
    ],
    "icon": "package",
    "titleKey": "name",
    "fields": [
      "name",
      "producer",
      "category",
      "desc",
      "price",
      "img"
    ]
  },
  "projects": {
    "label": [
      "Projets",
      "Projecten",
      "Projects"
    ],
    "icon": "layers",
    "titleKey": "name",
    "fields": [
      "name",
      "lead",
      "status",
      "desc",
      "start",
      "end"
    ]
  },
  "needs": {
    "label": [
      "Besoins",
      "Behoeften",
      "Needs"
    ],
    "icon": "heart",
    "titleKey": "title",
    "fields": [
      "title",
      "type",
      "desc",
      "urgency",
      "contact"
    ]
  },
  "resources": {
    "label": [
      "Ressources",
      "Middelen",
      "Resources"
    ],
    "icon": "archive",
    "titleKey": "name",
    "fields": [
      "name",
      "type",
      "desc",
      "owner",
      "available"
    ]
  },
  "media": {
    "label": [
      "Médias",
      "Media",
      "Media"
    ],
    "icon": "camera",
    "titleKey": "title",
    "fields": [
      "title",
      "type",
      "url",
      "credit",
      "license",
      "tags"
    ]
  },
  "documents": {
    "label": [
      "Documents",
      "Documenten",
      "Documents"
    ],
    "icon": "file",
    "titleKey": "title",
    "fields": [
      "title",
      "type",
      "version",
      "date",
      "author",
      "status"
    ]
  }
};
export const scenarios=[
  {
    "id": "create",
    "label": "Création d’un projet"
  },
  {
    "id": "clone",
    "label": "Clonage indépendant"
  },
  {
    "id": "independence",
    "label": "Indépendance des collections"
  },
  {
    "id": "persistence",
    "label": "Persistance après rechargement"
  },
  {
    "id": "event-causality",
    "label": "Modification d’un événement → représentations"
  },
  {
    "id": "archive",
    "label": "Archivage"
  },
  {
    "id": "undo",
    "label": "Annuler / Rétablir"
  },
  {
    "id": "navigation",
    "label": "Navigation"
  },
  {
    "id": "map",
    "label": "Carte"
  },
  {
    "id": "config-switch",
    "label": "Changement de configuration"
  },
  {
    "id": "publish",
    "label": "Publication (brouillon ≠ publié)"
  },
  {
    "id": "export",
    "label": "Export JSON"
  },
  {
    "id": "import",
    "label": "Import + validation + restauration"
  },
  {
    "id": "html-reopen",
    "label": "Réouverture du HTML exporté"
  }
];
export const assemblies={
  "montnoir": {
    "config": {
      "site": {
        "name": "Le Mont Noir",
        "signature": "365",
        "tagline": {
          "fr": "Un territoire. Deux pays. Quatre saisons.",
          "nl": "Een gebied. Twee landen. Vier seizoenen.",
          "en": "One territory. Two countries. Four seasons."
        },
        "logo": "montnoir",
        "domain": "montnoir365.aime",
        "seo": {
          "title": "LE MONT NOIR — 365",
          "description": "Un territoire. Deux pays. Quatre saisons. Découvrez les paysages, séjours, carte interactive et culture des Monts de Flandre.",
          "keywords": "mont noir, zwarteberg, flandres, yourcenar, aime, aime one, 365"
        }
      },
      "design": {
        "radius": 8
      },
      "hero": {
        "kickerA": {
          "fr": "Monts de Flandre",
          "nl": "Vlaamse Heuvels",
          "en": "Flemish Hills"
        },
        "kickerB": {
          "fr": "France & Belgique",
          "nl": "Frankrijk & België",
          "en": "France & Belgium"
        },
        "titleLines": {
          "fr": [
            "Il suffit parfois",
            "de prendre un peu",
            "de hauteur."
          ],
          "nl": [
            "Soms volstaat het",
            "om even wat hoogte",
            "te nemen."
          ],
          "en": [
            "Sometimes all it takes",
            "is a little bit",
            "of height."
          ]
        },
        "ctaPrimary": {
          "fr": "Explorer le territoire",
          "nl": "Het gebied ontdekken",
          "en": "Explore the territory"
        },
        "ctaSecondary": {
          "fr": "Voir la carte",
          "nl": "Kaart bekijken",
          "en": "View map"
        },
        "videoUrl": "",
        "frames": [
          {
            "id": "1470071459604-3b5ec3a7fe05",
            "season": "printemps",
            "caption": "Printemps sur les crêtes"
          },
          {
            "id": "1441974231531-c6227db76b6e",
            "season": "ete",
            "caption": "Lumière d’été en forêt"
          },
          {
            "id": "1476820865390-c52aeebb9891",
            "season": "automne",
            "caption": "Brumes et feuilles d’automne"
          },
          {
            "id": "1483664852095-d6cc6870702d",
            "season": "hiver",
            "caption": "Silence d’hiver"
          }
        ]
      },
      "territory": {
        "center": [
          50.7755,
          2.7335
        ],
        "zoom": 13,
        "country": "France / Belgique",
        "region": "Hauts-de-France / West-Vlaanderen"
      },
      "modules": {
        "seasonDial": true,
        "intentSearch": true,
        "discoveryEngine": true,
        "map": true,
        "programme": true,
        "stays": true,
        "commStudio": true,
        "economicSimulator": true,
        "spaces": true,
        "systemHealth": true
      },
      "homeSections": [
        {
          "id": "intent-search",
          "type": "intent",
          "label": "Recherche par intention",
          "visible": true
        },
        {
          "id": "season-dial",
          "type": "dial",
          "label": "Cadran des 4 saisons",
          "visible": true
        },
        {
          "id": "territory-grid",
          "type": "territory-grid",
          "label": "Lieux emblématiques",
          "visible": true
        },
        {
          "id": "discovery-engine",
          "type": "discovery",
          "label": "Moteur de découverte",
          "visible": true
        },
        {
          "id": "territory-details",
          "type": "places-list",
          "label": "Lieux détaillés",
          "visible": true
        },
        {
          "id": "programme-preview",
          "type": "programme-preview",
          "label": "Aperçu programmation",
          "visible": true
        }
      ],
      "nav": [
        {
          "id": "accueil",
          "label": [
            "Accueil",
            "Start",
            "Home"
          ],
          "visible": true
        },
        {
          "id": "territoire",
          "label": [
            "Territoire",
            "Gebied",
            "Territory"
          ],
          "visible": true,
          "children": [
            {
              "id": "page:mont-noir",
              "label": [
                "Le Mont Noir",
                "De Zwarteberg",
                "Mont Noir"
              ],
              "ref": "L001"
            },
            {
              "id": "page:parc",
              "label": [
                "Parc départemental",
                "Departementaal park",
                "Departmental park"
              ],
              "ref": "L004"
            },
            {
              "id": "page:sabliere",
              "label": [
                "La Sablière",
                "De Sablière",
                "La Sablière"
              ],
              "ref": "L002"
            },
            {
              "id": "page:villa",
              "label": [
                "Villa Yourcenar",
                "Villa Yourcenar",
                "Villa Yourcenar"
              ],
              "ref": "L003"
            },
            {
              "id": "page:musee",
              "label": [
                "Musée Yourcenar",
                "Yourcenar museum",
                "Yourcenar museum"
              ],
              "ref": "L009"
            },
            {
              "id": "page:residence",
              "label": [
                "Résidence d’écriture",
                "Schrijfresidentie",
                "Writing residency"
              ],
              "ref": "S002"
            },
            {
              "id": "page:eden",
              "label": [
                "L’Eden",
                "L’Eden",
                "L’Eden"
              ],
              "ref": "L005"
            },
            {
              "id": "page:maison-nature",
              "label": [
                "Maison de la nature",
                "Huis van de Natuur",
                "Nature House"
              ],
              "ref": "L008"
            },
            {
              "id": "page:commerces",
              "label": [
                "Commerces & restaurants",
                "Winkels & restaurants",
                "Shops & restaurants"
              ],
              "ref": "PR001"
            },
            {
              "id": "page:artisans",
              "label": [
                "Artisans & associations",
                "Ambachtslieden & verenigingen",
                "Makers & associations"
              ],
              "ref": "PR001"
            },
            {
              "id": "page:activites",
              "label": [
                "Activités FR & BE",
                "Activiteiten FR & BE",
                "Activities FR & BE"
              ],
              "ref": "E001"
            },
            {
              "id": "page:renovations",
              "label": [
                "Rénovations",
                "Renovaties",
                "Renovations"
              ],
              "ref": "PJ001"
            },
            {
              "id": "page:clim-monts",
              "label": [
                "Clim@Monts",
                "Clim@Monts",
                "Clim@Monts"
              ],
              "ref": "S003"
            }
          ]
        },
        {
          "id": "carte",
          "label": [
            "Carte",
            "Kaart",
            "Map"
          ],
          "visible": true
        },
        {
          "id": "sejours",
          "label": [
            "Séjours",
            "Verblijven",
            "Stays"
          ],
          "visible": true
        },
        {
          "id": "programmation",
          "label": [
            "Programme",
            "Programma",
            "Programme"
          ],
          "visible": true
        },
        {
          "id": "aime",
          "label": [
            "AIME ONE",
            "AIME ONE",
            "AIME ONE"
          ],
          "visible": true
        },
        {
          "id": "studio",
          "label": [
            "Studio",
            "Studio",
            "Studio"
          ],
          "visible": true
        },
        {
          "id": "admin",
          "label": [
            "Espaces",
            "Ruimtes",
            "Spaces"
          ],
          "visible": true
        },
        {
          "id": "health",
          "label": [
            "System Health",
            "Systeemstatus",
            "System Health"
          ],
          "visible": true
        }
      ],
      "routes": [
        {
          "id": "RT01",
          "name": [
            "Boucle transfrontalière Mont Noir – Westouter",
            "Grensoverschrijdende lus Zwarteberg – Westouter",
            "Cross-border loop Mont Noir – Westouter"
          ],
          "difficulty": "moyen",
          "country": "FR / BE",
          "km": "8,5 km (indicatif)",
          "color": "#466644",
          "coords": [
            [
              50.7792,
              2.7383
            ],
            [
              50.785,
              2.731
            ],
            [
              50.796,
              2.715
            ],
            [
              50.788,
              2.742
            ],
            [
              50.7792,
              2.7383
            ]
          ],
          "note": "Tracé indicatif — vérifier le balisage officiel sur place."
        },
        {
          "id": "RT02",
          "name": [
            "Sentier littéraire Yourcenar",
            "Literair pad Yourcenar",
            "Yourcenar literary trail"
          ],
          "difficulty": "facile",
          "country": "FR",
          "km": "4,2 km (indicatif)",
          "color": "#8a5a2b",
          "coords": [
            [
              50.763,
              2.722
            ],
            [
              50.7635,
              2.7225
            ],
            [
              50.771,
              2.7305
            ],
            [
              50.7755,
              2.7351
            ]
          ],
          "note": "Tracé indicatif reliant Saint-Jans-Cappel, la Villa et le parc."
        },
        {
          "id": "RT03",
          "name": [
            "Balade familiale du Parc départemental",
            "Gezinswandeling Departementaal Park",
            "Family walk in the Departmental Park"
          ],
          "difficulty": "facile",
          "country": "FR",
          "km": "2,8 km (indicatif)",
          "color": "#2a5b6e",
          "coords": [
            [
              50.7755,
              2.7351
            ],
            [
              50.776,
              2.736
            ],
            [
              50.7758,
              2.7362
            ],
            [
              50.7775,
              2.7395
            ],
            [
              50.7755,
              2.7351
            ]
          ],
          "note": "Tracé indicatif — accès et horaires à confirmer auprès du Département du Nord."
        }
      ]
    },
    "collections": {
      "people": [
        {
          "id": "P001",
          "name": "Marguerite Yourcenar",
          "role": [
            "Écrivaine",
            "Schrijfster",
            "Writer"
          ],
          "bio": [
            "Autrice française, première femme élue à l’Académie française. Ses liens avec le Mont Noir ont inspiré la villa qui porte son nom.",
            "Franse schrijfster, eerste vrouw in de Académie française. Haar band met de Zwarteberg inspireerde de villa.",
            "French writer, first woman elected to the Académie française. Her ties to Mont Noir inspired the villa bearing her name."
          ],
          "archived": false,
          "verified": true
        },
        {
          "id": "P002",
          "name": "Matthieu Lecointre",
          "role": [
            "Concepteur AIME",
            "AIME ontwerper",
            "AIME designer"
          ],
          "bio": [
            "Initiateur du projet Le Mont Noir 365 et de la démarche AIME ONE.",
            "Initiator van Le Mont Noir 365 en de AIME ONE-aanpak.",
            "Initiator of Le Mont Noir 365 and the AIME ONE approach."
          ],
          "archived": false,
          "verified": true
        }
      ],
      "organizations": [
        {
          "id": "O001",
          "name": "AIME",
          "type": [
            "Association",
            "Vereniging",
            "Association"
          ],
          "desc": [
            "Structure à l’origine du concept Le Mont Noir 365 et du moteur universel AIME ONE.",
            "Structuur achter Le Mont Noir 365 en de AIME ONE-engine.",
            "Organisation behind Le Mont Noir 365 and the AIME ONE universal engine."
          ],
          "archived": false,
          "verified": true
        },
        {
          "id": "O002",
          "name": [
            "Conseil Départemental du Nord",
            "Departementraad van Nord",
            "Nord Departmental Council"
          ],
          "type": [
            "Collectivité",
            "Overheid",
            "Local authority"
          ],
          "desc": [
            "Gestionnaire du parc départemental du Mont Noir et de la Villa Marguerite Yourcenar.",
            "Beheerder van het departementale park van de Zwarteberg en Villa Marguerite Yourcenar.",
            "Manager of the Mont Noir departmental park and Villa Marguerite Yourcenar."
          ],
          "archived": false,
          "verified": true
        },
        {
          "id": "O003",
          "name": "Commune de Saint-Jans-Cappel",
          "type": [
            "Commune",
            "Gemeente",
            "Municipality"
          ],
          "desc": [
            "Commune française au pied du Mont Noir.",
            "Franse gemeente aan de voet van de Zwarteberg.",
            "French municipality at the foot of Mont Noir."
          ],
          "archived": false,
          "verified": true
        },
        {
          "id": "O004",
          "name": "Commune de Heuvelland",
          "type": [
            "Commune",
            "Gemeente",
            "Municipality"
          ],
          "desc": [
            "Commune belge du versant nord, incluant Westouter.",
            "Belgische gemeente aan de noordkant, waaronder Westouter.",
            "Belgian municipality on the northern slope, including Westouter."
          ],
          "archived": false,
          "verified": true
        }
      ],
      "places": [
        {
          "id": "L001",
          "name": "Mont Noir · Zwarteberg",
          "category": "sommet",
          "lat": 50.7792,
          "lng": 2.7383,
          "alt": 152,
          "desc": [
            "Sommet des Monts de Flandre, à la frontière franco-belge.",
            "Top van de Vlaamse Heuvels, op de Frans-Belgische grens.",
            "Summit of the Flemish Hills, on the Franco-Belgian border."
          ],
          "address": [
            "Saint-Jans-Cappel / Heuvelland",
            "Saint-Jans-Cappel / Heuvelland",
            "Saint-Jans-Cappel / Heuvelland"
          ],
          "hours": [
            "Accès libre",
            "Vrij toegankelijk",
            "Open access"
          ],
          "access": [
            "Sentiers balisés",
            "Bewegwijzerde paden",
            "Marked trails"
          ],
          "img": "1472214103451-9374bd1c798e",
          "verified": true,
          "archived": false
        },
        {
          "id": "L002",
          "name": "La Sablière du Mont Noir",
          "category": "equipement",
          "lat": 50.7755,
          "lng": 2.7351,
          "alt": 140,
          "desc": [
            "Site d’animation nature au cœur du parc départemental. Activités de plein air, concerts et ateliers en saison.",
            "Natuuractiviteitensite in het departementale park. Outdoor activiteiten, concerten en workshops.",
            "Nature activity site in the departmental park. Outdoor activities, concerts and workshops in season."
          ],
          "address": [
            "Parc départemental du Mont Noir",
            "Departementaal park Zwarteberg",
            "Mont Noir departmental park"
          ],
          "hours": [
            "Variable selon saison — à vérifier",
            "Variabel per seizoen — te controleren",
            "Seasonal — to be verified"
          ],
          "access": [
            "Parking, sentiers",
            "Parking, paden",
            "Parking, trails"
          ],
          "img": "1507371341162-763b5e419408",
          "verified": true,
          "archived": false
        },
        {
          "id": "L003",
          "name": "Villa Marguerite Yourcenar",
          "category": "culture",
          "lat": 50.7635,
          "lng": 2.7225,
          "alt": 75,
          "desc": [
            "Maison de l’écrivaine, lieu de mémoire et résidence internationale d’écriture. Modalités d’ouverture à vérifier.",
            "Huis van de schrijfster, herinneringsplaats en internationale schrijfresidentie.",
            "Writer’s house, memorial site and international writing residency. Visit conditions to be verified."
          ],
          "address": [
            "Saint-Jans-Cappel",
            "Saint-Jans-Cappel",
            "Saint-Jans-Cappel"
          ],
          "hours": [
            "Horaires à vérifier",
            "Openingstijden controleren",
            "Check opening hours"
          ],
          "access": [
            "Parking à proximité",
            "Parking nabij",
            "Parking nearby"
          ],
          "img": "1507842217343-583bb7270b66",
          "verified": true,
          "archived": false
        },
        {
          "id": "L004",
          "name": "Parc départemental du Mont Noir",
          "category": "nature",
          "lat": 50.776,
          "lng": 2.736,
          "alt": 130,
          "desc": [
            "Espace naturel protégé géré par le Département du Nord. Sentiers, points de vue et patrimoine naturel.",
            "Beschermd natuurgebied beheerd door het Departement Nord.",
            "Protected natural area managed by the Nord Department. Trails, viewpoints and natural heritage."
          ],
          "address": [
            "Route du Mont Noir",
            "Route du Mont Noir",
            "Route du Mont Noir"
          ],
          "hours": [
            "Accès libre",
            "Vrij toegankelijk",
            "Open access"
          ],
          "access": [
            "Parking, sentiers balisés",
            "Parking, bewegwijzerde paden",
            "Parking, marked trails"
          ],
          "img": "1551632811-561732d1e306",
          "verified": true,
          "archived": false
        },
        {
          "id": "L005",
          "name": "L’Eden du Mont Noir",
          "category": "hebergement",
          "lat": 50.777,
          "lng": 2.734,
          "alt": 135,
          "desc": [
            "Site d’hébergement et d’activités. Disponibilités, tarifs et coordonnées exactes à vérifier auprès des gestionnaires.",
            "Accommodatie- en activiteitensite. Te verifiëren bij de beheerders.",
            "Accommodation and activity site. Availability and rates to be verified with managers."
          ],
          "address": [
            "Route du Mont Noir",
            "Route du Mont Noir",
            "Route du Mont Noir"
          ],
          "hours": [
            "Saisonnier — à vérifier",
            "Seizoensgebonden — te controleren",
            "Seasonal — to be verified"
          ],
          "access": [
            "Parking",
            "Parking",
            "Parking"
          ],
          "img": "1518780664697-55e3ad937233",
          "verified": false,
          "archived": false
        },
        {
          "id": "L006",
          "name": "Westouter",
          "category": "village",
          "lat": 50.796,
          "lng": 2.715,
          "alt": 55,
          "desc": [
            "Village belge de la commune de Heuvelland, sur le versant nord.",
            "Belgisch dorp in de gemeente Heuvelland, aan de noordkant.",
            "Belgian village in Heuvelland municipality, on the northern slope."
          ],
          "address": [
            "Heuvelland, Belgique",
            "Heuvelland, België",
            "Heuvelland, Belgium"
          ],
          "hours": [
            "Accès libre",
            "Vrij toegankelijk",
            "Open access"
          ],
          "access": [
            "Routes, sentiers",
            "Wegen, paden",
            "Roads, trails"
          ],
          "img": "1470071459604-3b5ec3a7fe05",
          "verified": true,
          "archived": false
        },
        {
          "id": "L007",
          "name": "Bailleul · Belle",
          "category": "village",
          "lat": 50.74,
          "lng": 2.733,
          "alt": 35,
          "desc": [
            "Ville française, porte d’entrée des Monts de Flandre. Commerces, musée et patrimoine.",
            "Franse stad, toegang tot de Vlaamse Heuvels.",
            "French town, gateway to the Flemish Hills. Shops, museum and heritage."
          ],
          "address": [
            "Bailleul",
            "Bailleul",
            "Bailleul"
          ],
          "hours": [
            "Accès libre",
            "Vrij toegankelijk",
            "Open access"
          ],
          "access": [
            "Gare, routes",
            "Station, wegen",
            "Railway, roads"
          ],
          "img": "1414235077428-338989a2e8c0",
          "verified": true,
          "archived": false
        },
        {
          "id": "L008",
          "name": "Maison de la nature",
          "category": "equipement",
          "lat": 50.7758,
          "lng": 2.7362,
          "alt": 138,
          "desc": [
            "Lieu d’éducation à l’environnement au sein du parc départemental. Horaires à vérifier.",
            "Locatie voor milieu-educatie in het departementale park. Te controleren.",
            "Environmental education venue in the departmental park. Programme to be verified."
          ],
          "address": [
            "Parc départemental du Mont Noir",
            "Departementaal park",
            "Departmental park"
          ],
          "hours": [
            "Saisonnier — à vérifier",
            "Seizoensgebonden — te controleren",
            "Seasonal — to be verified"
          ],
          "access": [
            "Parking",
            "Parking",
            "Parking"
          ],
          "img": "1476234251651-f353703a034d",
          "verified": false,
          "archived": false
        },
        {
          "id": "L009",
          "name": "Musée Marguerite Yourcenar",
          "category": "culture",
          "lat": 50.763,
          "lng": 2.722,
          "alt": 72,
          "desc": [
            "Espace muséographique dédié à l’écrivaine, à Saint-Jans-Cappel. Conditions d’ouverture à vérifier.",
            "Museumruimte gewijd aan de schrijfster in Saint-Jans-Cappel. Te controleren.",
            "Museum space dedicated to the writer in Saint-Jans-Cappel. Opening conditions to be verified."
          ],
          "address": [
            "Saint-Jans-Cappel",
            "Saint-Jans-Cappel",
            "Saint-Jans-Cappel"
          ],
          "hours": [
            "À vérifier",
            "Te controleren",
            "To be verified"
          ],
          "access": [
            "Parking",
            "Parking",
            "Parking"
          ],
          "img": "1434030216411-0b793f4b4173",
          "verified": false,
          "archived": false
        }
      ],
      "events": [
        {
          "id": "E001",
          "title": "Les Sessions du Mont Noir",
          "cat": "music",
          "season": "ete",
          "date": "2027-06-20",
          "time": "19h00",
          "place": "L002",
          "dur": "2h30",
          "pub": "all",
          "desc": [
            "Concert intimiste avec des artistes locaux, à la lumière du soir. Date indicative de prototype.",
            "Intiem concert met lokale artiesten in het avondlicht.",
            "Intimate concert with local artists at dusk. Prototype indicative date."
          ],
          "img": "1514525253161-7a46d19cd819",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E002",
          "title": [
            "Atelier gravure végétale",
            "Workshop botanisch graveren",
            "Botanical engraving workshop"
          ],
          "cat": "workshops",
          "season": "printemps",
          "date": "2027-04-12",
          "time": "14h00",
          "place": "L002",
          "dur": "3h",
          "pub": "twelve",
          "desc": [
            "Création artistique et transmission intergénérationnelle. Programmation démonstrative.",
            "Artistieke creatie en intergenerationele uitwisseling.",
            "Artistic creation and intergenerational sharing."
          ],
          "img": "1452860606245-08befc0ff44b",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E003",
          "title": [
            "Promenade sonore au crépuscule",
            "Klankwandeling bij schemering",
            "Twilight sound walk"
          ],
          "cat": "nature",
          "season": "automne",
          "date": "2027-10-05",
          "time": "17h30",
          "place": "L001",
          "dur": "1h30",
          "pub": "all",
          "desc": [
            "Musique, poésie, nature et patrimoine mêlés sur les sentiers.",
            "Muziek, poëzie, natuur en erfgoed samen.",
            "Music, poetry, nature and heritage combined along the trails."
          ],
          "img": "1448375240586-882707db888b",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E004",
          "title": "La Maison des mémoires",
          "cat": "meetings",
          "season": "hiver",
          "date": "2027-01-18",
          "time": "15h00",
          "place": "L003",
          "dur": "2h",
          "pub": "adults",
          "desc": [
            "Récits de vie, photographie et écriture entre générations.",
            "Levensverhalen, fotografie en schrijven tussen generaties.",
            "Life stories, photography and writing across generations."
          ],
          "img": "1434030216411-0b793f4b4173",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E005",
          "title": [
            "Marché des créateurs",
            "Makersmarkt",
            "Makers market"
          ],
          "cat": "creators",
          "season": "ete",
          "date": "2027-07-11",
          "time": "10h00",
          "place": "L002",
          "dur": [
            "Journée",
            "Hele dag",
            "All day"
          ],
          "pub": "all",
          "desc": [
            "Artisans et artistes du territoire réunis en plein air.",
            "Ambachtslieden en kunstenaars samen.",
            "Makers and artists brought together outdoors."
          ],
          "img": "1555529669-e69e7aa0ba9a",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E006",
          "title": [
            "Éveil nature en famille",
            "Natuur met het gezin",
            "Nature for families"
          ],
          "cat": "family",
          "season": "printemps",
          "date": "2027-05-03",
          "time": "10h30",
          "place": "L008",
          "dur": "1h30",
          "pub": "family",
          "desc": [
            "Découverte sensorielle de la biodiversité pour petits et grands.",
            "Zintuiglijke ontdekking voor jong en oud.",
            "Sensory biodiversity discovery for all ages."
          ],
          "img": "1476234251651-f353703a034d",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E007",
          "title": "Les Hivernales AIME",
          "cat": "culture",
          "season": "hiver",
          "date": "2027-02-07",
          "time": "18h00",
          "place": "L002",
          "dur": "3h",
          "pub": "all",
          "desc": [
            "Rendez-vous culturels hors saison au cœur de l’hiver flamand.",
            "Culturele ontmoetingen buiten het seizoen.",
            "Off-season cultural gatherings in the Flemish winter."
          ],
          "img": "1418065460487-3e41a6c84dc5",
          "status": "programmed",
          "verified": false,
          "archived": false
        },
        {
          "id": "E008",
          "title": [
            "Ciné-forêt plein air",
            "Openluchtbioscoop",
            "Open-air forest cinema"
          ],
          "cat": "culture",
          "season": "ete",
          "date": "2027-08-09",
          "time": "21h30",
          "place": "L002",
          "dur": "2h",
          "pub": "all",
          "desc": [
            "Projection en plein air sous les étoiles.",
            "Openluchtfilm onder de sterren.",
            "Open-air screening under the stars."
          ],
          "img": "1489599849927-2ee91cede3ba",
          "status": "programmed",
          "verified": false,
          "archived": false
        }
      ],
      "services": [
        {
          "id": "S001",
          "name": [
            "Accueil du parc",
            "Parkonthaal",
            "Park welcome"
          ],
          "provider": "O002",
          "category": "accueil",
          "desc": [
            "Point d’information saisonnier du parc départemental. Horaires à vérifier.",
            "Seizoensgebonden infopunt van het departementale park.",
            "Seasonal information point of the departmental park."
          ],
          "price": [
            "Gratuit",
            "Gratis",
            "Free"
          ],
          "verified": false,
          "archived": false
        },
        {
          "id": "S002",
          "name": [
            "Résidence d’écriture",
            "Schrijfresidentie",
            "Writing residency"
          ],
          "provider": "O002",
          "category": "culture",
          "desc": [
            "Résidence internationale d’écriture en lien avec l’œuvre de Marguerite Yourcenar.",
            "Internationale schrijfresidentie.",
            "International writing residency linked to Marguerite Yourcenar."
          ],
          "price": [
            "Sur candidature",
            "Op aanvraag",
            "By application"
          ],
          "verified": true,
          "archived": false
        },
        {
          "id": "S003",
          "name": [
            "Programme Clim@Monts",
            "Clim@Monts programma",
            "Clim@Monts programme"
          ],
          "provider": "O002",
          "category": "environnement",
          "desc": [
            "Sensibilisation au climat et à la biodiversité des Monts de Flandre.",
            "Educatieprogramma over klimaat en biodiversiteit.",
            "Education programme on climate and biodiversity of the Flemish Hills."
          ],
          "price": [
            "Gratuit",
            "Gratis",
            "Free"
          ],
          "verified": false,
          "archived": false
        }
      ],
      "products": [
        {
          "id": "PR001",
          "name": [
            "Produits du terroir flamand",
            "Vlaamse streekproducten",
            "Flemish local produce"
          ],
          "producer": "O003",
          "category": "gastronomie",
          "desc": [
            "Spécialités flamandes, bières locales, fromages et produits de saison. Producteurs à référencer.",
            "Vlaamse specialiteiten, lokale bieren en kazen.",
            "Flemish specialities, local beers, cheeses and seasonal produce."
          ],
          "price": [
            "Variable",
            "Variabel",
            "Variable"
          ],
          "img": "1466637574441-749b8f19452f",
          "verified": false,
          "archived": false
        }
      ],
      "projects": [
        {
          "id": "PJ001",
          "name": "Le Mont Noir 365",
          "lead": "O001",
          "status": "prototype",
          "desc": [
            "Prototype territorial complet, précurseur d’AIME ONE.",
            "Volledig territoriaal prototype, voorloper van AIME ONE.",
            "Complete territorial prototype, precursor to AIME ONE."
          ],
          "start": "2024",
          "end": "",
          "verified": true,
          "archived": false
        },
        {
          "id": "PJ002",
          "name": [
            "Dynamique transfrontalière FR/BE",
            "Grensoverschrijdende dynamiek FR/BE",
            "Cross-border FR/BE dynamic"
          ],
          "lead": "O001",
          "status": [
            "en cours",
            "lopend",
            "ongoing"
          ],
          "desc": [
            "Coopération entre versants français et belge des Monts de Flandre.",
            "Samenwerking tussen Franse en Belgische hellingen.",
            "Cooperation between the French and Belgian slopes."
          ],
          "start": "2024",
          "end": "",
          "verified": false,
          "archived": false
        }
      ],
      "needs": [
        {
          "id": "N001",
          "title": [
            "Bénévoles accueil événementiel",
            "Vrijwilligers evenementenonthaal",
            "Event welcome volunteers"
          ],
          "type": "benevolat",
          "desc": [
            "Renfort ponctuel lors des événements saisonniers."
          ],
          "urgency": "moyenne",
          "archived": false,
          "verified": false
        }
      ],
      "resources": [
        {
          "id": "R001",
          "name": [
            "Salle de la Sablière",
            "Zaak van de Sablière",
            "La Sablière hall"
          ],
          "type": "espace",
          "desc": [
            "Espace d’activités au cœur du parc, sur réservation."
          ],
          "owner": "O002",
          "available": true,
          "archived": false,
          "verified": false
        }
      ],
      "media": [
        {
          "id": "M001",
          "title": [
            "Galerie des paysages",
            "Landschapsgalerij",
            "Landscape gallery"
          ],
          "type": "photo",
          "url": "",
          "credit": "Unsplash (démonstration)",
          "license": "À vérifier par image",
          "tags": [
            "paysage"
          ],
          "archived": false,
          "verified": false
        }
      ],
      "documents": [
        {
          "id": "D001",
          "title": [
            "Charte d’accueil du parc",
            "Handvest parkonthaal",
            "Park welcome charter"
          ],
          "type": "charte",
          "version": "1",
          "date": "2026-01-01",
          "author": "O002",
          "status": "publié",
          "archived": false,
          "verified": false
        }
      ]
    }
  },
  "halle": {
    "config": {
      "site": {
        "name": "La Halle des Arts",
        "signature": "",
        "tagline": {
          "fr": "Un lieu, des artistes, des publics — démonstration fictive.",
          "nl": "Een plek, kunstenaars, publiek — fictieve demo.",
          "en": "One venue, artists, audiences — fictional demo."
        },
        "logo": "culture",
        "domain": "",
        "seo": {
          "title": "La Halle des Arts — démo fictive",
          "description": "Démonstration fictive explicite de la configuration La Halle des Arts sur AIME ONE CORE.",
          "keywords": "halle des arts, démo fictive, aime one"
        }
      },
      "design": {
        "radius": 8
      },
      "hero": {
        "kickerA": {
          "fr": "Espace culturel",
          "nl": "Culturele ruimte",
          "en": "Cultural venue"
        },
        "kickerB": {
          "fr": "Démonstration fictive",
          "nl": "Fictieve demonstratie",
          "en": "Fictional demonstration"
        },
        "titleLines": {
          "fr": [
            "La culture",
            "en grand",
            "et pour toutes et tous."
          ],
          "nl": [
            "Cultuur",
            "voor iedereen,",
            "groots."
          ],
          "en": [
            "Culture,",
            "big",
            "and for everyone."
          ]
        },
        "ctaPrimary": {
          "fr": "Découvrir",
          "nl": "Ontdekken",
          "en": "Discover"
        },
        "ctaSecondary": {
          "fr": "Voir la carte",
          "nl": "Kaart bekijken",
          "en": "View map"
        },
        "videoUrl": "",
        "frames": [
          {
            "id": "1470229722913-7c0e2dbbafd3",
            "season": "ete",
            "caption": "La grande scène (démo)"
          },
          {
            "id": "1493225457124-a3eb161ffa5f",
            "season": "printemps",
            "caption": "Concert intimiste (démo)"
          },
          {
            "id": "1501281668745-f7f57925c3b4",
            "season": "automne",
            "caption": "Publics en soirée (démo)"
          }
        ]
      },
      "territory": {
        "center": [
          50.6292,
          3.0573
        ],
        "zoom": 13,
        "country": "Démonstration",
        "region": "Ville fictive (coordonnées indicatives)"
      },
      "modules": {
        "seasonDial": true,
        "intentSearch": true,
        "discoveryEngine": true,
        "map": true,
        "programme": true,
        "stays": false,
        "commStudio": true,
        "economicSimulator": true,
        "spaces": true,
        "systemHealth": true
      },
      "homeSections": [
        {
          "id": "intent-search",
          "type": "intent",
          "label": "Recherche par intention",
          "visible": true
        },
        {
          "id": "territory-grid",
          "type": "territory-grid",
          "label": "Lieux de la Halle",
          "visible": true
        },
        {
          "id": "discovery-engine",
          "type": "discovery",
          "label": "Composer ma soirée",
          "visible": true
        },
        {
          "id": "programme-preview",
          "type": "programme-preview",
          "label": "Aperçu programmation",
          "visible": true
        }
      ],
      "nav": [
        {
          "id": "accueil",
          "label": [
            "Accueil",
            "Start",
            "Home"
          ],
          "visible": true
        },
        {
          "id": "programmation",
          "label": [
            "Programmation",
            "Programma",
            "Programme"
          ],
          "visible": true
        },
        {
          "id": "territoire",
          "label": [
            "Lieux",
            "Plekken",
            "Venues"
          ],
          "visible": true
        },
        {
          "id": "carte",
          "label": [
            "Carte",
            "Kaart",
            "Map"
          ],
          "visible": true
        },
        {
          "id": "aime",
          "label": [
            "AIME ONE",
            "AIME ONE",
            "AIME ONE"
          ],
          "visible": true
        },
        {
          "id": "studio",
          "label": [
            "Studio",
            "Studio",
            "Studio"
          ],
          "visible": true
        },
        {
          "id": "admin",
          "label": [
            "Espaces",
            "Ruimtes",
            "Spaces"
          ],
          "visible": true
        },
        {
          "id": "health",
          "label": [
            "System Health",
            "Systeemstatus",
            "System Health"
          ],
          "visible": true
        }
      ],
      "routes": [
        {
          "id": "RT-H1",
          "name": [
            "Parcours culturel de la Halle (démo)",
            "Cultureel parcours van de Halle (demo)",
            "Halle cultural trail (demo)"
          ],
          "difficulty": "facile",
          "country": "Démo",
          "km": "1,8 km (indicatif)",
          "color": "#7a4a6e",
          "coords": [
            [
              50.6292,
              3.0573
            ],
            [
              50.632,
              3.06
            ],
            [
              50.637,
              3.055
            ]
          ],
          "note": "Tracé fictif de démonstration."
        }
      ]
    },
    "collections": {
      "people": [
        {
          "id": "H-P1",
          "name": "Artiste invitée A (démo)",
          "role": [
            "Artiste fictive",
            "Fictieve artiest",
            "Fictional artist"
          ],
          "bio": [
            "Personne fictive créée uniquement pour la démonstration."
          ],
          "archived": false,
          "verified": false,
          "demo": true
        }
      ],
      "organizations": [
        {
          "id": "H-O1",
          "name": "Association de la Halle (fictive)",
          "type": [
            "Association fictive"
          ],
          "desc": [
            "Structure fictive de démonstration."
          ],
          "archived": false,
          "verified": false,
          "demo": true
        }
      ],
      "places": [
        {
          "id": "H-L1",
          "name": "La Grande Halle (démo)",
          "category": "salle",
          "lat": 50.6292,
          "lng": 3.0573,
          "alt": 20,
          "desc": [
            "Grande salle de concerts et d’expositions. Lieu fictif de démonstration."
          ],
          "address": [
            "Adresse fictive"
          ],
          "hours": [
            "Selon programmation"
          ],
          "access": [
            "Tram, vélo"
          ],
          "img": "1470229722913-7c0e2dbbafd3",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "H-L2",
          "name": "Scène du Canal (démo)",
          "category": "plein-air",
          "lat": 50.632,
          "lng": 3.06,
          "alt": 18,
          "desc": [
            "Scène extérieure au bord du canal. Lieu fictif."
          ],
          "address": [
            "Berges fictives"
          ],
          "hours": [
            "Saisonnier"
          ],
          "access": [
            "À pied, vélo"
          ],
          "img": "1501281668745-f7f57925c3b4",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "H-L3",
          "name": "Atelier des Lumières (démo)",
          "category": "atelier",
          "lat": 50.637,
          "lng": 3.055,
          "alt": 22,
          "desc": [
            "Ateliers participatifs et fabrique artistique. Lieu fictif."
          ],
          "address": [
            "Rue fictive"
          ],
          "hours": [
            "Mer — sam"
          ],
          "access": [
            "Tram"
          ],
          "img": "1493225457124-a3eb161ffa5f",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "events": [
        {
          "id": "H-E1",
          "title": "Concert d’ouverture (démo)",
          "cat": "music",
          "season": "ete",
          "date": "2027-06-18",
          "time": "20h00",
          "place": "H-L1",
          "dur": "2h",
          "pub": "all",
          "desc": [
            "Concert fictif de démonstration pour illustrer la configuration culturelle."
          ],
          "img": "1470229722913-7c0e2dbbafd3",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "H-E2",
          "title": "Exposition Lumières du Nord (démo)",
          "cat": "culture",
          "season": "automne",
          "date": "2027-10-02",
          "time": "11h00",
          "place": "H-L1",
          "dur": [
            "3 semaines",
            "3 weken",
            "3 weeks"
          ],
          "pub": "all",
          "desc": [
            "Exposition fictive."
          ],
          "img": "1501281668745-f7f57925c3b4",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "H-E3",
          "title": "Atelier danse en famille (démo)",
          "cat": "family",
          "season": "printemps",
          "date": "2027-04-24",
          "time": "10h30",
          "place": "H-L3",
          "dur": "1h30",
          "pub": "family",
          "desc": [
            "Atelier fictif intergénérationnel."
          ],
          "img": "1493225457124-a3eb161ffa5f",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "H-E4",
          "title": "Nuit des musées (démo)",
          "cat": "culture",
          "season": "hiver",
          "date": "2027-01-30",
          "time": "18h00",
          "place": "H-L2",
          "dur": "4h",
          "pub": "all",
          "desc": [
            "Soirée fictive hors saison."
          ],
          "img": "1514525253161-7a46d19cd819",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "services": [
        {
          "id": "H-S1",
          "name": "Billetterie (démo)",
          "provider": "H-O1",
          "category": "accueil",
          "desc": [
            "Service fictif — aucun paiement connecté."
          ],
          "price": [
            "Variable (démo)"
          ],
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "products": [],
      "projects": [],
      "needs": [],
      "resources": [],
      "media": [],
      "documents": []
    }
  },
  "horizon": {
    "config": {
      "site": {
        "name": "Horizon Vivant",
        "signature": "",
        "tagline": {
          "fr": "Le vivant, ensemble, près de chez nous — démo fictive.",
          "nl": "Levend samen, dichtbij — fictieve demo.",
          "en": "Living things, together, near home — fictional demo."
        },
        "logo": "association",
        "domain": "",
        "seo": {
          "title": "Horizon Vivant — démo fictive",
          "description": "Démonstration fictive explicite de la configuration associative Horizon Vivant.",
          "keywords": "horizon vivant, démo fictive, association, aime one"
        }
      },
      "design": {
        "radius": 8
      },
      "hero": {
        "kickerA": {
          "fr": "Association",
          "nl": "Vereniging",
          "en": "Association"
        },
        "kickerB": {
          "fr": "Démonstration fictive",
          "nl": "Fictieve demonstratie",
          "en": "Fictional demonstration"
        },
        "titleLines": {
          "fr": [
            "Le vivant",
            "ensemble,",
            "près de chez nous."
          ],
          "nl": [
            "Het levende,",
            "samen,",
            "dichtbij."
          ],
          "en": [
            "Living things,",
            "together,",
            "near home."
          ]
        },
        "ctaPrimary": {
          "fr": "Découvrir",
          "nl": "Ontdekken",
          "en": "Discover"
        },
        "ctaSecondary": {
          "fr": "Voir la carte",
          "nl": "Kaart bekijken",
          "en": "View map"
        },
        "videoUrl": "",
        "frames": [
          {
            "id": "1441974231531-c6227db76b6e",
            "season": "printemps",
            "caption": "Sous-bois (démo)"
          },
          {
            "id": "1476234251651-f353703a034d",
            "season": "ete",
            "caption": "Éducation nature (démo)"
          }
        ]
      },
      "territory": {
        "center": [
          48.4,
          -4.4833
        ],
        "zoom": 12,
        "country": "Démo",
        "region": "Territoire fictif (coordonnées indicatives)"
      },
      "modules": {
        "seasonDial": true,
        "intentSearch": true,
        "discoveryEngine": true,
        "map": true,
        "programme": true,
        "stays": false,
        "commStudio": true,
        "economicSimulator": true,
        "spaces": true,
        "systemHealth": true
      },
      "homeSections": [
        {
          "id": "season-dial",
          "type": "dial",
          "label": "Cadran des saisons",
          "visible": true
        },
        {
          "id": "intent-search",
          "type": "intent",
          "label": "Recherche par intention",
          "visible": true
        },
        {
          "id": "territory-grid",
          "type": "territory-grid",
          "label": "Nos lieux",
          "visible": true
        },
        {
          "id": "programme-preview",
          "type": "programme-preview",
          "label": "Activités à venir",
          "visible": true
        }
      ],
      "nav": [
        {
          "id": "accueil",
          "label": [
            "Accueil",
            "Start",
            "Home"
          ],
          "visible": true
        },
        {
          "id": "territoire",
          "label": [
            "Nos lieux",
            "Onze plekken",
            "Our places"
          ],
          "visible": true
        },
        {
          "id": "programmation",
          "label": [
            "Activités",
            "Activiteiten",
            "Activities"
          ],
          "visible": true
        },
        {
          "id": "carte",
          "label": [
            "Carte",
            "Kaart",
            "Map"
          ],
          "visible": true
        },
        {
          "id": "admin",
          "label": [
            "Espaces",
            "Ruimtes",
            "Spaces"
          ],
          "visible": true
        },
        {
          "id": "health",
          "label": [
            "System Health",
            "Systeemstatus",
            "System Health"
          ],
          "visible": true
        }
      ],
      "routes": [
        {
          "id": "RT-Z1",
          "name": [
            "Boucle du jardin partagé (démo)",
            "Tuinlus (demo)",
            "Shared garden loop (demo)"
          ],
          "difficulty": "facile",
          "country": "Démo",
          "km": "2,1 km (indicatif)",
          "color": "#2a7a6e",
          "coords": [
            [
              48.4,
              -4.4833
            ],
            [
              48.403,
              -4.48
            ],
            [
              48.4,
              -4.4833
            ]
          ],
          "note": "Tracé fictif de démonstration."
        }
      ]
    },
    "collections": {
      "people": [],
      "organizations": [
        {
          "id": "Z-O1",
          "name": "Horizon Vivant (association fictive)",
          "type": [
            "Association fictive"
          ],
          "desc": [
            "Structure fictive de démonstration."
          ],
          "archived": false,
          "verified": false,
          "demo": true
        }
      ],
      "places": [
        {
          "id": "Z-L1",
          "name": "Jardin partagé Horizon (démo)",
          "category": "jardin",
          "lat": 48.4,
          "lng": -4.4833,
          "alt": 30,
          "desc": [
            "Jardin collectif fictif, support des ateliers."
          ],
          "address": [
            "Adresse fictive"
          ],
          "hours": [
            "Accès membres"
          ],
          "access": [
            "À pied"
          ],
          "img": "1416879595882-3373a0480b5b",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "Z-L2",
          "name": "Maison des associations (démo)",
          "category": "equipement",
          "lat": 48.403,
          "lng": -4.48,
          "alt": 28,
          "desc": [
            "Local associatif fictif."
          ],
          "address": [
            "Rue fictive"
          ],
          "hours": [
            "Sur rendez-vous"
          ],
          "access": [
            "Bus"
          ],
          "img": "1476234251651-f353703a034d",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "events": [
        {
          "id": "Z-E1",
          "title": "Plantation participative (démo)",
          "cat": "nature",
          "season": "printemps",
          "date": "2027-03-20",
          "time": "10h00",
          "place": "Z-L1",
          "dur": "3h",
          "pub": "all",
          "desc": [
            "Chantier participatif fictif."
          ],
          "img": "1416879595882-3373a0480b5b",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "Z-E2",
          "title": "Éveil nature en famille (démo)",
          "cat": "family",
          "season": "ete",
          "date": "2027-07-08",
          "time": "10h30",
          "place": "Z-L1",
          "dur": "1h30",
          "pub": "family",
          "desc": [
            "Sortie fictive pour petits et grands."
          ],
          "img": "1476234251651-f353703a034d",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "Z-E3",
          "title": "Assemblée des bénévoles (démo)",
          "cat": "meetings",
          "season": "hiver",
          "date": "2027-01-15",
          "time": "18h30",
          "place": "Z-L2",
          "dur": "2h",
          "pub": "adults",
          "desc": [
            "Réunion fictive."
          ],
          "img": "1517486808906-6ca8b3f04846",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "services": [],
      "products": [],
      "projects": [],
      "needs": [
        {
          "id": "Z-N1",
          "title": "Bénévoles jardinage (démo)",
          "type": "benevolat",
          "desc": [
            "Besoin fictif de démonstration."
          ],
          "urgency": "moyenne",
          "archived": false,
          "verified": false,
          "demo": true
        }
      ],
      "resources": [],
      "media": [],
      "documents": []
    }
  },
  "atelier": {
    "config": {
      "site": {
        "name": "Atelier Boréal",
        "signature": "",
        "tagline": {
          "fr": "Des objets pensés pour durer — démo fictive.",
          "nl": "Objecten ontworpen om te duren — fictieve demo.",
          "en": "Objects designed to last — fictional demo."
        },
        "logo": "pro",
        "domain": "",
        "seo": {
          "title": "Atelier Boréal — démo fictive",
          "description": "Démonstration fictive explicite de la configuration professionnelle Atelier Boréal.",
          "keywords": "atelier boréal, démo fictive, pro, aime one"
        }
      },
      "design": {
        "radius": 8
      },
      "hero": {
        "kickerA": {
          "fr": "Atelier de production",
          "nl": "Productieatelier",
          "en": "Production studio"
        },
        "kickerB": {
          "fr": "Démonstration fictive",
          "nl": "Fictieve demonstratie",
          "en": "Fictional demonstration"
        },
        "titleLines": {
          "fr": [
            "Des objets",
            "pensés pour",
            "durer."
          ],
          "nl": [
            "Objecten",
            "ontworpen om",
            "te duren."
          ],
          "en": [
            "Objects",
            "designed",
            "to last."
          ]
        },
        "ctaPrimary": {
          "fr": "Découvrir",
          "nl": "Ontdekken",
          "en": "Discover"
        },
        "ctaSecondary": {
          "fr": "Voir la carte",
          "nl": "Kaart bekijken",
          "en": "View map"
        },
        "videoUrl": "",
        "frames": [
          {
            "id": "1452860606245-08befc0ff44b",
            "season": "hiver",
            "caption": "Atelier (démo)"
          },
          {
            "id": "1416879595882-3373a0480b5b",
            "season": "automne",
            "caption": "Matières (démo)"
          }
        ]
      },
      "territory": {
        "center": [
          44.8378,
          -0.5792
        ],
        "zoom": 12,
        "country": "Démo",
        "region": "Atelier fictif (coordonnées indicatives)"
      },
      "modules": {
        "seasonDial": false,
        "intentSearch": true,
        "discoveryEngine": false,
        "map": true,
        "programme": true,
        "stays": false,
        "commStudio": true,
        "economicSimulator": true,
        "spaces": true,
        "systemHealth": true
      },
      "homeSections": [
        {
          "id": "intent-search",
          "type": "intent",
          "label": "Recherche par intention",
          "visible": true
        },
        {
          "id": "territory-grid",
          "type": "territory-grid",
          "label": "L’atelier",
          "visible": true
        },
        {
          "id": "gallery",
          "type": "gallery",
          "label": "Galerie produits",
          "visible": true
        }
      ],
      "nav": [
        {
          "id": "accueil",
          "label": [
            "Accueil",
            "Start",
            "Home"
          ],
          "visible": true
        },
        {
          "id": "collection:products",
          "label": [
            "Produits",
            "Producten",
            "Products"
          ],
          "visible": true
        },
        {
          "id": "collection:services",
          "label": [
            "Services",
            "Diensten",
            "Services"
          ],
          "visible": true
        },
        {
          "id": "carte",
          "label": [
            "Carte",
            "Kaart",
            "Map"
          ],
          "visible": true
        },
        {
          "id": "studio",
          "label": [
            "Studio",
            "Studio",
            "Studio"
          ],
          "visible": true
        },
        {
          "id": "admin",
          "label": [
            "Espaces",
            "Ruimtes",
            "Spaces"
          ],
          "visible": true
        },
        {
          "id": "health",
          "label": [
            "System Health",
            "Systeemstatus",
            "System Health"
          ],
          "visible": true
        }
      ],
      "routes": []
    },
    "collections": {
      "people": [],
      "organizations": [
        {
          "id": "B-O1",
          "name": "Atelier Boréal (structure fictive)",
          "type": [
            "Atelier fictif"
          ],
          "desc": [
            "Structure fictive de démonstration."
          ],
          "archived": false,
          "verified": false,
          "demo": true
        }
      ],
      "places": [
        {
          "id": "B-L1",
          "name": "Atelier Boréal (démo)",
          "category": "atelier",
          "lat": 44.8378,
          "lng": -0.5792,
          "alt": 15,
          "desc": [
            "Atelier fictif de démonstration. Visites sur rendez-vous fictif."
          ],
          "address": [
            "Adresse fictive"
          ],
          "hours": [
            "Sur rendez-vous"
          ],
          "access": [
            "Tram"
          ],
          "img": "1452860606245-08befc0ff44b",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "events": [
        {
          "id": "B-E1",
          "title": "Portes ouvertes (démo)",
          "cat": "culture",
          "season": "hiver",
          "date": "2027-02-13",
          "time": "14h00",
          "place": "B-L1",
          "dur": "3h",
          "pub": "all",
          "desc": [
            "Événement fictif de démonstration."
          ],
          "img": "1452860606245-08befc0ff44b",
          "status": "programmed",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "services": [
        {
          "id": "B-S1",
          "name": "Fabrication sur mesure (démo)",
          "provider": "B-O1",
          "category": "production",
          "desc": [
            "Service fictif de démonstration."
          ],
          "price": [
            "Sur devis fictif"
          ],
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "products": [
        {
          "id": "B-PR1",
          "name": "Lampe Boréal n°1 (démo)",
          "producer": "B-O1",
          "category": "luminaire",
          "desc": [
            "Produit fictif de démonstration."
          ],
          "price": [
            "Prix fictif"
          ],
          "img": "1507473885765-e6ed057f782c",
          "verified": false,
          "demo": true,
          "archived": false
        },
        {
          "id": "B-PR2",
          "name": "Tabouret Frêne (démo)",
          "producer": "B-O1",
          "category": "mobilier",
          "desc": [
            "Produit fictif de démonstration."
          ],
          "price": [
            "Prix fictif"
          ],
          "img": "1538688525198-9b88f6f53126",
          "verified": false,
          "demo": true,
          "archived": false
        }
      ],
      "projects": [],
      "needs": [],
      "resources": [],
      "media": [],
      "documents": []
    }
  },
  "starter": {
    "config": {
      "site": {
        "name": "Mon projet AIME",
        "signature": "AIME STARTER",
        "tagline": "",
        "logo": "minimal",
        "domain": "",
        "seo": {
          "title": "Mon projet AIME — AIME Starter",
          "description": "Projet AIME Starter neutre, prêt à personnaliser.",
          "keywords": "aime starter, neutre"
        }
      },
      "design": {
        "radius": 8
      },
      "hero": {
        "kickerA": "",
        "kickerB": "",
        "titleLines": "",
        "ctaPrimary": {
          "fr": "Découvrir",
          "nl": "Ontdekken",
          "en": "Discover"
        },
        "ctaSecondary": {
          "fr": "Voir la carte",
          "nl": "Kaart bekijken",
          "en": "View map"
        },
        "videoUrl": "",
        "frames": []
      },
      "territory": {
        "center": [
          46.5,
          2.5
        ],
        "zoom": 11,
        "country": "",
        "region": ""
      },
      "modules": {
        "seasonDial": false,
        "intentSearch": true,
        "discoveryEngine": false,
        "map": true,
        "programme": true,
        "stays": false,
        "commStudio": true,
        "economicSimulator": false,
        "spaces": true,
        "systemHealth": true
      },
      "homeSections": [
        {
          "id": "intent-search",
          "type": "intent",
          "label": "Recherche par intention",
          "visible": true
        },
        {
          "id": "territory-grid",
          "type": "territory-grid",
          "label": "Vos lieux",
          "visible": true
        },
        {
          "id": "programme-preview",
          "type": "programme-preview",
          "label": "Votre programme",
          "visible": true
        }
      ],
      "nav": [
        {
          "id": "accueil",
          "label": [
            "Accueil",
            "Start",
            "Home"
          ],
          "visible": true
        },
        {
          "id": "carte",
          "label": [
            "Carte",
            "Kaart",
            "Map"
          ],
          "visible": true
        },
        {
          "id": "programmation",
          "label": [
            "Programme",
            "Programma",
            "Programme"
          ],
          "visible": true
        },
        {
          "id": "studio",
          "label": [
            "Studio",
            "Studio",
            "Studio"
          ],
          "visible": true
        },
        {
          "id": "projets",
          "label": [
            "Projets",
            "Projecten",
            "Projects"
          ],
          "visible": true
        },
        {
          "id": "health",
          "label": [
            "System Health",
            "Systeemstatus",
            "System Health"
          ],
          "visible": true
        }
      ],
      "routes": []
    },
    "collections": {
      "people": [],
      "organizations": [],
      "places": [],
      "events": [],
      "services": [],
      "products": [],
      "projects": [],
      "needs": [],
      "resources": [],
      "media": [],
      "documents": []
    }
  }
};
