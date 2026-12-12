# Belote entre amis

Site de belote en ligne avec salons à code. Quatre modes : belote sans annonce, belote avec annonces, contrée et coinche. Des robots peuvent compléter la table. Personne n'a besoin de créer un compte : il suffit d'un pseudo et d'un code de salon.

## Comment on joue

1. Une personne crée un salon et reçoit un code de 5 caractères (par exemple `K7M2Q`).
2. Elle l'envoie à ses amis, ou bien leur envoie le lien avec le bouton « Copier le lien » (`https://ton-site/#K7M2Q`).
3. Les amis ouvrent le site, tapent leur pseudo et le code, et s'assoient. Ceux qui sont assis face à face jouent dans la même équipe.
4. L'hôte complète les places vides avec des robots s'il manque du monde, puis lance la partie.

Si quelqu'un perd la connexion, il retrouve sa place en rouvrant le lien. L'hôte peut aussi le remplacer par un robot.

## Mettre le site en ligne gratuitement (Render)

1. Crée un compte sur [github.com](https://github.com) et un nouveau dépôt, par exemple `belote`. Envoie-y tout le contenu de ce dossier : avec le bouton « Add file → Upload files », dépose `server.js`, `package.json`, `render.yaml`, `README.md` et le dossier `public`. N'envoie pas `node_modules`.
2. Crée un compte sur [render.com](https://render.com) en te connectant avec GitHub.
3. Clique sur **New → Web Service** et choisis ton dépôt `belote`. Render remplit les réglages à partir de `render.yaml` :
   - Build Command : `npm install`
   - Start Command : `npm start`
   - Instance Type : **Free**
4. Clique sur **Deploy**. Au bout de 2 à 3 minutes, tu obtiens une adresse du type `https://belote-xxxx.onrender.com`. C'est le lien à donner à tes amis.

Avec l'offre gratuite de Render, le site se met en veille après environ 15 minutes sans visite. Le premier qui l'ouvre ensuite attend 30 à 60 secondes que le serveur redémarre. Les salons sont gardés en mémoire, donc un redémarrage les efface (les parties en cours aussi).

D'autres hébergeurs qui font tourner Node.js marchent de la même façon : Railway, Fly.io, Glitch, ou un petit serveur à toi. Il faut seulement qu'ils acceptent les WebSockets.

## Jouer en local (même Wi-Fi)

Il faut [Node.js](https://nodejs.org) 18 ou plus récent.

```bash
npm install
npm start
```

Ouvre `http://localhost:3000`. Tes amis connectés au même Wi-Fi peuvent utiliser `http://<l'IP de ton PC>:3000`. Pour choisir un autre port : `PORT=8080 npm start`.

## Fichiers

- `server.js` : le serveur web, les salons, les robots et l'arbitrage. Les mains restent cachées sur le serveur et chaque joueur ne reçoit que ses propres cartes.
- `public/engine.js` : les règles (donne, enchères, cartes jouables, plis, annonces, scores, robots), partagées entre le serveur et la page.
- `public/index.html` : la page de jeu.

## Règles appliquées

- Il faut fournir la couleur demandée. Si on ne peut pas, il faut couper, sauf quand le partenaire est maître du pli. Si un adversaire a déjà coupé, on doit surcouper quand c'est possible. L'obligation de monter à l'atout est une option.
- Belote-rebelote : 20 points (pas en tout-atout ni en sans-atout).
- Annonces : tierce 20, cinquante 50, cent 100, carré de valets 200, carré de neufs 150, carré d'as, de dix, de rois ou de dames 100. Seule l'équipe qui a la meilleure annonce marque.
- Belote : le preneur doit faire plus de points que la défense, sinon il est dedans et la défense marque 162. En cas d'égalité, c'est un litige et les points du preneur vont en réserve. Capot : 250.
- Contrée et coinche : on enchérit de 80 à 160, ou capot. Pour réussir, il faut atteindre le contrat et au moins 82 points. Si le contrat est réussi, on marque les points faits (arrondis à la dizaine) + le contrat. S'il chute, la défense marque 160 + le contrat. Contré : ×2, surcontré : ×4. La coinche, c'est la contrée avec les annonces.
