import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  projectId: "gen-lang-client-0452189746",
  appId: "1:246321884570:web:1f0408ae462e7180cc1e23",
  apiKey: "AIzaSyABENzEpk6-GIy6xuHiG5_-Kh28pIA8w1g",
  authDomain: "gen-lang-client-0452189746.firebaseapp.com",
  storageBucket: "gen-lang-client-0452189746.firebasestorage.app",
  messagingSenderId: "246321884570"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, "ai-studio-signatureturkeyt-eb3c9af7-5ff5-439e-b51f-55e17103b039");
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
export { app, db, auth, googleProvider };
