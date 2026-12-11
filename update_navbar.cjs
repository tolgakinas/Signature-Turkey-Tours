const fs = require('fs');

let nav = fs.readFileSync('src/components/Navbar.tsx', 'utf-8');

// Add import
nav = nav.replace(
  "import { CURRENCIES } from '../utils/currency';",
  "import { CURRENCIES } from '../utils/currency';\nimport { useAuth } from '../contexts/AuthContext';"
);

// Add onOpenDashboard to props interface
nav = nav.replace(
  "  onOpenAdmin?: () => void;",
  "  onOpenAdmin?: () => void;\n  onOpenDashboard?: () => void;"
);

// Add onOpenDashboard to component parameters
nav = nav.replace(
  "  onOpenAdmin,\n  activeSection,",
  "  onOpenAdmin,\n  onOpenDashboard,\n  activeSection,"
);

// Add useAuth hook
nav = nav.replace(
  "  const [isDarkMode, setIsDarkMode] = useState(true);",
  "  const [isDarkMode, setIsDarkMode] = useState(true);\n  const { user, signInWithGoogle, logout } = useAuth();"
);

// Replace Admin Portal Button
const adminButtonStr = `{/* Admin Portal Button */}
            {onOpenAdmin && (
              <button
                type="button"
                id="admin-portal-top-btn"
                onClick={onOpenAdmin}
                className="flex items-center gap-1 text-amber-700 dark:text-amber-300 hover:text-amber-200 bg-amber-950/60 hover:bg-amber-900/80 px-2.5 py-0.5 rounded border border-amber-600/50 text-xs font-bold transition-colors cursor-pointer"
                title="Open Operations Admin Panel & Dashboard"
              >
                <Award className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>Admin Panel</span>
              </button>
            )}`;

const travelerButtonStr = `{/* Traveler Login / Dashboard */}
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="flex items-center gap-1.5 text-stone-900 bg-amber-400 hover:bg-amber-300 px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Traveler Dashboard</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="text-stone-500 hover:text-stone-700 dark:text-stone-400 dark:hover:text-stone-200 text-xs font-medium cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="flex items-center gap-1.5 text-stone-900 bg-amber-400 hover:bg-amber-300 px-3 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer"
              >
                <span>Sign In / Register</span>
              </button>
            )}`;

nav = nav.replace(adminButtonStr, travelerButtonStr);

fs.writeFileSync('src/components/Navbar.tsx', nav, 'utf-8');
