const fs = require('fs');
let content = fs.readFileSync('src/lib/firebase.ts', 'utf-8');
content = content.replace(
  "import { getAuth } from 'firebase/auth';",
  "import { getAuth, GoogleAuthProvider } from 'firebase/auth';"
);
content = content.replace(
  "export { app, db, auth };",
  "const googleProvider = new GoogleAuthProvider();\nexport { app, db, auth, googleProvider };"
);
fs.writeFileSync('src/lib/firebase.ts', content, 'utf-8');
