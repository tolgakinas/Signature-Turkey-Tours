const fs = require('fs');
let nav = fs.readFileSync('src/components/Navbar.tsx', 'utf-8');
nav = nav.replace(
  "TÜRSAB Licensed Tour Operator (License #15764-A)",
  "TÜRSAB Licensed Tour Operator (#A-15764)"
);
fs.writeFileSync('src/components/Navbar.tsx', nav, 'utf-8');
