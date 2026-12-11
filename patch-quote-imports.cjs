const fs = require('fs');
let content = fs.readFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', 'utf-8');
content = content.replace(
  "import { AdminInquiryLead } from '../../types';",
  "import { doc, setDoc } from 'firebase/firestore';\nimport { db } from '../../lib/firebase';\nimport { AdminInquiryLead } from '../../types';"
);
fs.writeFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', content, 'utf-8');
console.log("Imports patched!");
