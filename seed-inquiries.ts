import { initializeApp } from 'firebase/app';
import { getFirestore, collection, setDoc, doc } from 'firebase/firestore';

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

const mockInquiries = [
  {
    id: "VIP-9428",
    guestName: "Eleanor Sterling",
    email: "e.sterling@example.com",
    phone: "+1 415 555 0198",
    createdAt: new Date().toISOString(),
    status: "new",
    dates: "Oct 12 - Oct 22, 2026",
    pax: 2,
    budgetPerPerson: "$6000+",
    destinationsInterested: ["Istanbul", "Cappadocia", "Ephesus", "Pamukkale"],
    specialRequests: "Anniversary trip. Must have sunrise balloon flight and Bosphorus dinner.",
    tierPreference: "luxury",
  }
];

async function seed() {
  for (const inq of mockInquiries) {
    await setDoc(doc(db, 'inquiries', inq.id), inq);
  }
  console.log("Seeded inquiries!");
  process.exit(0);
}
seed().catch(console.error);
