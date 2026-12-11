const fs = require('fs');
let content = fs.readFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', 'utf-8');

const newSave = `  const handleSaveAsLead = async () => {
    try {
      const id = 'VIP-' + Math.floor(Math.random() * 10000);
      const lead = {
        id,
        createdAt: new Date().toISOString(),
        fullName: clientName,
        email: clientEmail,
        phoneOrWhatsApp: clientPhone,
        country,
        tourName: \`\${durationDays}-Day Bespoke Private Turkish Journey\`,
        travelDate,
        durationDays,
        travelersCount,
        accommodationTier: tier,
        balloonAddon: balloonFlight,
        bosphorusYachtAddon: bosphorusYacht,
        destinationsInterested: destinations,
        specialRequests: 'Generated via Instant VIP Quote Tool.',
        estimatedBudgetPerPerson: perPersonUSD,
        totalQuoteUSD: grandTotalUSD,
        status: 'quoted',
        assignedAgent: 'Aylin Demir (Senior Specialist)',
        notes: \`Itemized quote $\${grandTotalUSD} sent. Deposit required: $\${depositRequiredUSD}\`,
      };
      await setDoc(doc(db, 'inquiries', id), lead);
      onShowToast(\`Quotation converted into active booking lead #\${id}!\`);
      onLeadCreated();
    } catch (err) {
      onShowToast('Failed to convert quote to lead');
    }
  };`;

content = content.replace(/const handleSaveAsLead = async \(\) => \{[\s\S]*?onShowToast\('Failed to convert quote to lead'\);\s*\}\s*\};/m, newSave);
fs.writeFileSync('src/components/admin/AdminQuickQuoteBuilder.tsx', content, 'utf-8');
console.log("Fixed QuickQuote!");
