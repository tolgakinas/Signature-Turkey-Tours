const fs = require('fs');
let content = fs.readFileSync('src/components/admin/AdminInquiriesManager.tsx', 'utf-8');
content = content.replace(
  "import { AdminInquiryLead, InquiryStatus, PaymentStatus, AccommodationTierType } from '../../types';",
  "import { doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';\nimport { db } from '../../lib/firebase';\nimport { AdminInquiryLead, InquiryStatus, PaymentStatus, AccommodationTierType } from '../../types';"
);
fs.writeFileSync('src/components/admin/AdminInquiriesManager.tsx', content, 'utf-8');
console.log("Imports patched!");
