# NOVA SHOP

NOVA SHOP est un site e-commerce de demonstration qui presente un catalogue de produits dans les categories electronique, mode, maison et accessoires. Il permet de parcourir les pages du site, de gerer un panier partage et persistant, puis de simuler une commande.

## Technologies utilisees

- HTML5 pour les pages et les formulaires.
- CSS3 pour la mise en page responsive et les styles partages ou propres a chaque page.
- JavaScript natif (Vanilla JS), sans framework ni outil de compilation.
- `localStorage` pour conserver le panier dans le navigateur.
- Google Fonts et Material Symbols pour les polices et icones.

Le paiement et l'envoi du formulaire de contact sont des simulations front-end : aucune transaction ni requete a un serveur n'est effectuee.

## Pages principales

| Page | Fichier |
| --- | --- |
| Accueil | [`index.html`](./index.html) |
| Catalogue | [`html/catalog.html`](./html/catalog.html) |
| Categories | [`html/categories.html`](./html/categories.html) |
| Detail produit | [`html/product-detail.html`](./html/product-detail.html) |
| Panier | [`html/cart.html`](./html/cart.html) |
| Paiement | [`html/checkout.html`](./html/checkout.html) |
| Confirmation de commande | [`html/confirmed.html`](./html/confirmed.html) |
| A propos | [`html/about.html`](./html/about.html) |
| Contact | [`html/contact.html`](./html/contact.html) |
| FAQ | [`html/faq.html`](./html/faq.html) |
| Conditions generales | [`html/terms&conditions.html`](./html/terms&conditions.html) |

## Architecture des dossiers

```text
e-comm/
├── index.html                 # Page d'accueil
├── README.md
├── html/                      # Pages secondaires du site
├── css/
│   ├── style.css              # Styles partages : base, navigation, pied de page, toast
│   ├── shared-cart.css        # Styles du tiroir de panier partage
│   └── <page>.css             # Styles specifiques aux pages
└── js/
    ├── script.js              # Comportements communs : navigation mobile, recherche,
    │                           # validation des formulaires et notifications toast
    ├── cart-drawer.js         # Etat du panier, persistance et tiroir partage
    └── <page>.js              # Comportements specifiques aux pages
```

Les pages chargent les feuilles et scripts communs, puis leurs ressources specifiques. Le panier est gere par `js/cart-drawer.js`, partage entre les pages et sauvegarde dans `localStorage` sous la cle `nova-shop-cart`.

Le parcours de commande est : panier → paiement simule → page de confirmation.

## Lancer le site en local

Le projet ne necessite ni installation de dependances ni compilation. Depuis le dossier racine, demarrez un serveur HTTP local :

```powershell
python -m http.server 8000
```

Ouvrez ensuite [http://localhost:8000](http://localhost:8000). Vous pouvez aussi utiliser l'extension Live Server de VS Code.
