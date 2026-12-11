const fs = require('fs');

let nav = fs.readFileSync('src/components/Navbar.tsx', 'utf-8');

nav = nav.replace(
  "  const primaryLinks: NavLink[] = [\n    { label: 'Signature Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n    { label: 'Map', href: '#routes-map' },\n    { label: 'Hot Air Balloons', href: '#balloons' },\n    { label: 'Tiers', href: '#tiers' },\n    { label: 'Reviews', href: '#reviews' }\n  ];\n\n  const moreLinks: NavLink[] = [\n    { label: 'Why Choose Us', href: '#why-us' },\n    { label: 'Travel Guide', href: '#guide' },\n  ];",
  "  const primaryLinks: NavLink[] = [\n    { label: 'Tours', href: '#tours' },\n    { label: 'Destinations', href: '#destinations' },\n    { label: 'Map', href: '#routes-map' },\n    { label: 'Balloons', href: '#balloons' },\n    { label: 'Tiers', href: '#tiers' },\n    { label: 'Reviews', href: '#reviews' },\n    { label: 'Guide', href: '#guide' },\n  ];\n\n  const moreLinks: NavLink[] = [];"
);

nav = nav.replace(
  "            {/* \"More\" Dropdown */}\n            <div className=\"relative group\">\n              <button className=\"flex items-center gap-1 text-stone-600 dark:text-stone-300 hover:text-white transition-colors py-1 outline-none\">\n                More <ChevronDown className=\"w-4 h-4 text-stone-500 dark:text-stone-400 group-hover:text-stone-600 dark:text-stone-300 transition-colors\" />\n              </button>\n              <div className=\"absolute top-full right-0 pt-4 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0\">\n                <div className=\"bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg shadow-2xl py-2 flex flex-col\">\n                  {moreLinks.map((link) => (\n                    <a\n                      key={link.href}\n                      href={link.href}\n                      className=\"px-4 py-2 text-stone-600 dark:text-stone-300 hover:text-amber-700 dark:text-amber-300 hover:bg-stone-200 dark:hover:bg-stone-800 transition-colors\"\n                    >\n                      {link.label}\n                    </a>\n                  ))}\n                </div>\n              </div>\n            </div>",
  ""
);

nav = nav.replace(
  "hidden lg:flex items-center gap-6",
  "hidden lg:flex items-center gap-4 xl:gap-6"
);

fs.writeFileSync('src/components/Navbar.tsx', nav, 'utf-8');
