const fs = require('fs');

let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  "import { AdminLayout } from './components/admin/AdminLayout';",
  "import { AdminLayout } from './components/admin/AdminLayout';\nimport { TravelerDashboard } from './components/TravelerDashboard';"
);

app = app.replace(
  "const [adminPanelOpen, setAdminPanelOpen] = useState(false);",
  "const [adminPanelOpen, setAdminPanelOpen] = useState(false);\n  const [dashboardOpen, setDashboardOpen] = useState(false);"
);

app = app.replace(
  "onOpenAdmin={() => setAdminPanelOpen(true)}",
  "onOpenAdmin={() => setAdminPanelOpen(true)}\n        onOpenDashboard={() => setDashboardOpen(true)}"
);

app = app.replace(
  "{/* Optional Admin Panel */}",
  `<TravelerDashboard 
        isOpen={dashboardOpen} 
        onClose={() => setDashboardOpen(false)} 
        onOpenConcierge={() => setConciergeModalOpen(true)}
      />

      {/* Optional Admin Panel */}`
);

fs.writeFileSync('src/App.tsx', app, 'utf-8');
