# Registre électoral — mise à jour

1. Ajouter un relevé à la fin de `news/rejis-elektoral/data.json` (date AAAA-MM-JJ, total, source ; `departements` si le CEP les publie : [nom FR, nom HT, inscrits]). Vérifier que la somme des départements égale le total.
2. `python3 tools/rejis/afich.py` → régénère affiche-ht/fr (.jpg/.webp) et partage.jpg.
3. Remplacer `v=AAAAMMJJ` par la nouvelle date dans `news/rejis-elektoral/index.html` (og:image) et dans `brek-spots.js` (carte d’accueil) ; mettre à jour le total dans le texte de la carte.
4. Commit, push. La page lit data.json elle-même.
