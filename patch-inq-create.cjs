const fs = require('fs');
let content = fs.readFileSync('src/components/admin/AdminInquiriesManager.tsx', 'utf-8');

// I need to find newLeadForm fields. Let's see what they are first.
console.log(content.match(/newLeadForm/g).length);
