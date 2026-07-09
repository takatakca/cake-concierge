# Plan de photos produit — prompts de génération

> Statut : plan prêt, génération et upload non lancés.
> Objectif : remplacer les visuels génériques/mock par des photos réalistes, appétissantes et cohérentes pour la boutique.

## Contraintes créatives

- Style : photo culinaire réaliste, style boulangerie artisanale italienne.
- Arrière-plan : surface propre (marbre blanc, bois clair ou textile neutre), flou doux.
- Éclairage : naturel latéral, ombres douces, pas de flash plat.
- Aucun logo visible, aucune marque tierce, aucune référence à Lafrenaie ou concurrents.
- Pas de visages humains (mains acceptables si nécessaire pour la mise en scène, mais de préférence absentes).
- Format carré 1:1 pour les fiches produit / cartes.
- Format paysage 16:9 ou 3:2 pour les galeries de détail (optionnel).
- Couleurs dominantes : tons chauds, crème, chocolat, fruits frais, doré du beurre.

## Prompts par catégorie

### 1. Gâteaux 6"
**Carré :**
> Professional food photography of a small 6-inch round layer cake on a white marble surface, artisanal Italian bakery style. Smooth pastel buttercream with minimal piping, one fresh raspberry on top. Soft natural side light, shallow depth of field, clean neutral background. No logos, no text, no people. Appetizing and realistic.

**Détail :**
> Wide-angle food photography of a 6-inch celebration cake on a wooden board, sliced to show moist layers and filling. Bakery kitchen background softly blurred. Warm natural light, creamy tones, no logos or text.

### 2. Gâteaux 8"
**Carré :**
> Realistic food photo of an 8-inch round layered cake on a cake stand, elegant Italian patisserie style. Dark chocolate ganache drip, gold leaf accents, fresh berries. Clean marble background, soft window light, shallow focus. No logos, no faces.

**Détail :**
> Wide food photography of an 8-inch chocolate layer cake with glossy ganache and mixed berries, one slice removed to reveal interior. Rustic wood table, linen napkin, natural daylight. No text or branding.

### 3. Gâteaux 10"
**Carré :**
> Realistic photo of a large 10-inch round cake decorated with rosette buttercream in cream and soft pink. Elegant bakery presentation on a white pedestal, fresh flowers as garnish, marble background. Natural light, no logos, no people.

**Détail :**
> Wide food photo of a 10-inch party cake on a dessert table with small plates and forks. Soft bokeh background, celebration setting, warm tones. No faces, no logos.

### 4. Cheesecake
**Carré :**
> Professional food photo of a classic New York style cheesecake on a white plate, clean bakery background. Golden graham cracker crust, smooth creamy top with a thin line of berry coulis. Soft natural light, no logos, no text.

**Détail :**
> Wide food photography of a whole cheesecake with one slice lifted out, showing dense creamy texture and crust. Berry compote on the side, marble surface, warm daylight. No branding.

### 5. Cupcakes
**Carré :**
> Realistic photo of six cupcakes in a neat box, each topped with swirled buttercream and colorful sprinkles. Artisanal bakery style, clean white background, soft natural light. No logos, no people.

**Détail :**
> Wide food photography of a variety of cupcakes on a marble counter, some with chocolate frosting, some with vanilla and fresh fruit. Shallow depth of field, warm bakery atmosphere. No text or logos.

### 6. Pâtisseries
**Carré :**
> Realistic close-up food photo of assorted Italian pastries — cannoli, lobster tail, éclair — arranged on a white rectangular plate. Powdered sugar dusting, clean marble background, natural side light. No logos, no faces.

**Détail :**
> Wide food photography of a pastry display case style assortment of Italian patisserie on a marble counter. Soft bokeh, warm light, elegant presentation. No branding or people.

### 7. Cannoli
**Carré :**
> Professional food photo of three Sicilian cannoli standing upright on a small white plate, ends dipped in crushed pistachios and chocolate chips. Clean background, natural light, crispy shell texture visible. No logos, no text.

**Détail :**
> Wide food photography of cannoli on a wooden board with scattered pistachios and powdered sugar. Rustic Italian bakery style, warm daylight. No faces, no branding.

### 8. Viennoiseries
**Carré :**
> Realistic photo of a golden butter croissant and a brioche bun on a small marble board. Flaky layers visible, warm bakery tones, clean background, soft natural light. No logos, no people.

**Détail :**
> Wide food photography of assorted viennoiseries — croissants, pain au chocolat, brioche — on a bakery counter with coffee cup in background. Morning light, cozy atmosphere. No text or logos.

### 9. Pizza froide
**Carré :**
> Realistic food photo of a cold Italian-style pizza slab on a wooden board, topped with fresh mozzarella, cherry tomatoes, basil and prosciutto. Clean background, natural light, appetizing colors. No logos, no faces.

**Détail :**
> Wide food photography of a sliced cold pizza on a marble counter with small plates and olive oil bottle in soft focus. Bright daylight, fresh ingredients visible. No branding.

### 10. Fête des Mères
**Carré :**
> Realistic photo of an elegant Mother's Day cake, 8-inch round, decorated with pale pink buttercream roses, edible pearls and a small white chocolate plaque. Clean marble background, soft natural light, no logos, no people.

**Détail :**
> Wide food photography of a Mother's Day cake on a dessert table with a small vase of flowers and pastel napkins. Warm, celebratory atmosphere, shallow depth of field. No text or faces.

## Recommandations techniques

- Générer d'abord les formats carrés (1:1) pour les cartes produit.
- Stocker les images dans le bucket `product-images` via `/admin/images`.
- Désigner une image principale (`is_primary`) par produit.
- Utiliser les images générées comme amorçe ; remplacer par de vraies photos professionnelles dès que possible.
- Pour chaque image générée, conserver le prompt dans les métadonnées `alt_text` ou dans ce document.

## Prochaines étapes

1. Valider ces prompts.
2. Générer un lot test (3–5 images) avec le modèle d'image choisi.
3. Uploader via `/admin/images` en tant qu'admin.
4. Vérifier l'affichage sur les fiches, les cartes, le panier et la caisse.
5. Itérer sur le style avant de générer le catalogue complet.
