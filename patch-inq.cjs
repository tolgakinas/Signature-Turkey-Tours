const fs = require('fs');

let content = fs.readFileSync('src/components/admin/AdminInquiriesManager.tsx', 'utf-8');

content = content.replace(
  "import { AdminInquiryLead",
  "import { doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';\nimport { db } from '../../lib/firebase';\nimport { AdminInquiryLead"
);

// update lead
const oldUpdate = `  const handleUpdateLeadStatus = async (leadId: string, updates: Partial<AdminInquiryLead>) => {
    try {
      setIsSaving(true);
      const res = await fetch(\`/api/admin/inquiries/\${leadId}\`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        onShowToast(\`Lead #\${leadId} updated successfully\`);
        onRefresh();
        if (currentLead && currentLead.id === leadId) {
          setCurrentLead({ ...currentLead, ...updates });
        }
      }
    } catch (err) {
      onShowToast('Failed to update lead');
    } finally {
      setIsSaving(false);
    }
  };`;

const newUpdate = `  const handleUpdateLeadStatus = async (leadId: string, updates: Partial<AdminInquiryLead>) => {
    try {
      setIsSaving(true);
      await updateDoc(doc(db, 'inquiries', leadId), updates);
      onShowToast(\`Lead #\${leadId} updated successfully\`);
      onRefresh();
      if (currentLead && currentLead.id === leadId) {
        setCurrentLead({ ...currentLead, ...updates });
      }
    } catch (err) {
      onShowToast('Failed to update lead');
    } finally {
      setIsSaving(false);
    }
  };`;
content = content.replace(oldUpdate, newUpdate);

// delete lead
const oldDel = `  const handleDeleteLead = async (leadId: string) => {
    if (!window.confirm(\`Are you sure you want to permanently delete lead #\${leadId}?\`)) return;
    try {
      const res = await fetch(\`/api/admin/inquiries/\${leadId}\`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        onShowToast(\`Lead #\${leadId} deleted.\`);
        if (currentLead && currentLead.id === leadId) {
          setCurrentLead(null);
        }
        onRefresh();
      }
    } catch (err) {
      onShowToast('Failed to delete lead');
    }
  };`;

const newDel = `  const handleDeleteLead = async (leadId: string) => {
    if (!window.confirm(\`Are you sure you want to permanently delete lead #\${leadId}?\`)) return;
    try {
      await deleteDoc(doc(db, 'inquiries', leadId));
      onShowToast(\`Lead #\${leadId} deleted.\`);
      if (currentLead && currentLead.id === leadId) {
        setCurrentLead(null);
      }
      onRefresh();
    } catch (err) {
      onShowToast('Failed to delete lead');
    }
  };`;
content = content.replace(oldDel, newDel);

// create lead
const oldCreate = `  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLeadForm),
      });
      const data = await res.json();
      if (data.success) {
        onShowToast(\`New VIP booking lead #\${data.lead.id} created!\`);
        onCloseNewLeadModal();
        onRefresh();
        setCurrentLead(data.lead);
        setNewLeadForm({ guestName: '', email: '', phone: '', destinationsInterested: [], status: 'new' });
      }
    } catch (err) {
      onShowToast('Failed to create lead');
    }
  };`;

const newCreate = `  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = 'VIP-' + Math.floor(Math.random() * 10000);
      const lead = { ...newLeadForm, id, createdAt: new Date().toISOString() };
      await setDoc(doc(db, 'inquiries', id), lead);
      onShowToast(\`New VIP booking lead #\${id} created!\`);
      onCloseNewLeadModal();
      onRefresh();
      setCurrentLead(lead as AdminInquiryLead);
      setNewLeadForm({ guestName: '', email: '', phone: '', destinationsInterested: [], status: 'new' });
    } catch (err) {
      onShowToast('Failed to create lead');
    }
  };`;
content = content.replace(oldCreate, newCreate);

fs.writeFileSync('src/components/admin/AdminInquiriesManager.tsx', content, 'utf-8');
console.log("Patched AdminInquiriesManager!");
