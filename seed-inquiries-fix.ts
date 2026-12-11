import { initializeApp } from 'firebase/app';
import { getFirestore, collection, setDoc, doc, writeBatch, getDocs } from 'firebase/firestore';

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
    fullName: "Eleanor Sterling",
    email: "e.sterling@example.com",
    phoneOrWhatsApp: "+1 415 555 0198",
    country: "United States",
    tourName: "10-Day Classic Signature Turkey Tour",
    tourId: "10-day-classic",
    travelDate: "2026-10-15",
    durationDays: 10,
    travelersCount: 2,
    adultsCount: 2,
    childrenCount: 0,
    accommodationTier: "luxury",
    balloonAddon: true,
    bosphorusYachtAddon: true,
    destinationsInterested: ["Istanbul", "Cappadocia", "Ephesus", "Pamukkale"],
    specialRequests: "Anniversary trip. Must have sunrise balloon flight and Bosphorus dinner.",
    estimatedBudgetPerPerson: 6500,
    status: "new",
    assignedAgent: "Aylin Demir",
    createdAt: new Date().toISOString()
  },
  {
    id: "VIP-8120",
    fullName: "James Cavendish",
    email: "james.c@example.co.uk",
    phoneOrWhatsApp: "+44 7700 900123",
    country: "United Kingdom",
    tourName: "7-Day Imperial Istanbul & Cappadocia Escape",
    tourId: "7-day-istanbul-cappadocia",
    travelDate: "2026-09-05",
    durationDays: 7,
    travelersCount: 4,
    adultsCount: 2,
    childrenCount: 2,
    accommodationTier: "comfort",
    balloonAddon: true,
    bosphorusYachtAddon: false,
    destinationsInterested: ["Istanbul", "Cappadocia"],
    specialRequests: "Family trip. Need interconnected rooms in Cappadocia.",
    estimatedBudgetPerPerson: 3200,
    status: "quoted",
    assignedAgent: "Burak Yilmaz",
    createdAt: new Date(Date.now() - 86400000).toISOString()
  }
];

async function seed() {
  const snap = await getDocs(collection(db, 'inquiries'));
  const batch = writeBatch(db);
  snap.forEach(d => batch.delete(d.ref));
  for (const inq of mockInquiries) {
    batch.set(doc(db, 'inquiries', inq.id), inq);
  }
  await batch.commit();
  console.log("Seeded properly!");
  process.exit(0);
}
seed().catch(console.error);
