const fs = require('fs');
let code = fs.readFileSync('src/components/TravelerDashboard.tsx', 'utf-8');

code = code.replace(
  "const fetchedBookings = querySnapshot.docs.map(doc => ({\n        ...doc.data() as any,\n        id: doc.id,\n        ...doc.data()\n      }));",
  "const fetchedBookings: any[] = querySnapshot.docs.map(doc => ({\n        id: doc.id,\n        ...doc.data()\n      }));"
);
fs.writeFileSync('src/components/TravelerDashboard.tsx', code, 'utf-8');
