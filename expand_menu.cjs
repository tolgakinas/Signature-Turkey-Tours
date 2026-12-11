const fs = require('fs');

let nav = fs.readFileSync('src/components/Navbar.tsx', 'utf-8');

nav = nav.replace(
  "  const primaryLinks: NavLink[] = [\n    { label: 'Signature Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n  ];\n\n  const moreLinks: NavLink[] = [\n    { label: 'Interactive Map', href: '#routes-map' },\n    { label: 'Hot Air Balloons', href: '#balloons' },\n    { label: 'Hotel Tiers', href: '#tiers' },\n    { label: 'Reviews', href: '#reviews' },\n    { label: 'Why Choose Us', href: '#why-us' },\n    { label: 'Travel Guide', href: '#guide' },\n  ];",
  "  const primaryLinks: NavLink[] = [\n    { label: 'Signature Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n    { label: 'Map', href: '#routes-map' },\n    { label: 'Hot Air Balloons', href: '#balloons' },\n    { label: 'Tiers', href: '#tiers' },\n    { label: 'Reviews', href: '#reviews' }\n  ];\n\n  const moreLinks: NavLink[] = [\n    { label: 'Why Choose Us', href: '#why-us' },\n    { label: 'Travel Guide', href: '#guide' },\n  ];"
);

fs.writeFileSync('src/components/Navbar.tsx', nav, 'utf-8');
