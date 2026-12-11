const fs = require('fs');

let content = fs.readFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', 'utf-8');

content = content.replace(
  "import { AdminInquiryLead }",
  "import { doc, setDoc } from 'firebase/firestore';\nimport { db } from '../../lib/firebase';\nimport { AdminInquiryLead }"
);

const oldSave = `  const handleSaveAsLead = async () => {
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: clientName,
          email: clientEmail,
          phoneOrWhatsApp: clientPhone,
          country,
          tourName: \`\${durationDays}-Day Bespoke Private Turkish Journey\`,
          travelDate,
          durationDays,
          pax,
          tierPreference,
          quotedPriceUSD: calculatedPrice,
          destinationsInterested: destinations,
          specialRequests: adminNotes,
          status: 'new'
        }),
      });
      const data = await res.json();
      if (data.success) {
        onShowToast('Quote saved as new VIP Lead successfully!');
        // Ideally navigate to Inquiries tab here, but keeping it simple
      }
    } catch (e) {
      onShowToast('Failed to save lead.');
    }
  };`;

const newSave = `  const handleSaveAsLead = async () => {
    try {
      const id = 'VIP-' + Math.floor(Math.random() * 10000);
      const lead = {
          id,
          createdAt: new Date().toISOString(),
          guestName: clientName,
          email: clientEmail,
          phone: clientPhone,
          country,
          tourName: \`\${durationDays}-Day Bespoke Private Turkish Journey\`,
          travelDate,
          durationDays,
          pax,
          tierPreference,
          quotedPriceUSD: calculatedPrice,
          destinationsInterested: destinations,
          specialRequests: adminNotes,
          status: 'new'
      };
      await setDoc(doc(db, 'inquiries', id), lead);
      onShowToast('Quote saved as new VIP Lead successfully!');
    } catch (e) {
      onShowToast('Failed to save lead.');
    }
  };`;

content = content.replace(oldSave, newSave);

fs.writeFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', content, 'utf-8');
console.log("Patched QuickQuote!");
