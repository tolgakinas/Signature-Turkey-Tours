const fs = require('fs');

let nav = fs.readFileSync('src/components/Navbar.tsx', 'utf-8');

nav = nav.replace(
  "  const primaryLinks: NavLink[] = [\n    { label: 'Signature Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n    { label: 'AI Trip Designer', href: '#custom-planner', highlight: true },\n  ];",
  "  const primaryLinks: NavLink[] = [\n    { label: 'Signature Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n  ];"
);

fs.writeFileSync('src/components/Navbar.tsx', nav, 'utf-8');
