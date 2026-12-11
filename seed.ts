import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc } from 'firebase/firestore';
import { TOURS_DATA } from './src/data/toursData.js';
import { EXPERIENCES_DATA } from './src/data/experiencesData.js';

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

async function seed() {
  console.log("Seeding tours...");
  for (const tour of TOURS_DATA) {
    await setDoc(doc(db, 'tours', tour.id), tour);
  }
  console.log("Seeding experiences...");
  for (const exp of EXPERIENCES_DATA) {
    await setDoc(doc(db, 'experiences', exp.id), exp);
  }
  console.log("Done!");
  process.exit(0);
}
seed().catch(console.error);
