// Remplace ces valeurs par celles de ton projet Firebase (Project Settings > Web App)
const firebaseConfig = {
  apiKey: "AIzaSyBcAsyHwbnyHrRPNYBAp2SkQZEOcSW5flM",
  authDomain: "upgrader-botw.firebaseapp.com",
  projectId: "upgrader-botw",
  storageBucket: "upgrader-botw.firebasestorage.app",
  messagingSenderId: "521682744947",
  appId: "1:521682744947:web:3913d3f2465a7e2e885c06"
};

let auth = null;
let db = null;
const isFirebaseConfigured = Boolean(firebaseConfig.apiKey) && firebaseConfig.apiKey !== "TON_API_KEY";

if (isFirebaseConfigured && typeof firebase !== "undefined") {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
}