const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  "  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);",
  "  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);\n  const [dashboardOpen, setDashboardOpen] = useState(false);"
);

app = app.replace(
  "<Navbar\n        activeCurrency={activeCurrency}",
  "<Navbar\n        activeCurrency={activeCurrency}\n        onOpenDashboard={() => setDashboardOpen(true)}"
);

app = app.replace(
  "      <Navbar",
  "      <TravelerDashboard \n        isOpen={dashboardOpen} \n        onClose={() => setDashboardOpen(false)} \n        onOpenConcierge={() => setConciergeModalOpen(true)}\n      />\n      <Navbar"
);

fs.writeFileSync('src/App.tsx', app, 'utf-8');
