import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ projectId: 'gen-lang-client-0452189746' });
const db = getFirestore();
db.collection('tours').get().then(snap => {
  console.log("Tours size:", snap.size);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});
