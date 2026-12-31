# BOTW Upgrader — Guide d'installation

1. **Images** : Place toutes tes images `.png` dans le dossier `images/`.
2. **Police (.otf)** : Place ton fichier de police dans `fonts/HylianSerif.otf` (renomme-le exactement ainsi ou modifie le nom dans `style.css`).
3. **Firebase** : Ouvre `firebase-config.js` et colle ton objet `firebaseConfig` depuis la Console Firebase.
4. **GitHub & Netlify** : Pousse tout le dossier sur GitHub, puis connecte le dépôt sur Netlify (pas besoin de commande de build, répertoire publié = `/`).
5. **Android Studio** : Tu peux charger l'URL Netlify dans une WebView Android ou utiliser Capacitor (`npx cap init` / `npx cap add android`).
