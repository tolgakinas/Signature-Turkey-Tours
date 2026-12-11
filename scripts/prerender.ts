/**
 * Static prerender for hosts that only serve the built `dist/` folder.
 *
 * The production site is served as static files, so the Express routes in
 * server.ts (robots.txt, sitemap, llms.txt, Markdown negotiation, JSON-LD,
 * server-rendered HTML) never run there. This script writes the same output
 * to `dist/` as plain files after `vite build`, and `public/.htaccess`
 * handles Markdown negotiation, Link headers and the SPA fallback.
 */
import fs from "fs";
import path from "path";
import { TOURS_DATA } from "../src/data/toursData";
import { EXPERIENCES_DATA } from "../src/data/experiencesData";
import { FAQS_DATA } from "../src/data/faqsData";
import {
  BUSINESS_INFO,
  DESTINATIONS_SUMMARY,
  MCP_RESOURCES,
  MCP_TOOLS,
  SITE_URL,
  buildLlmsTxt,
  buildMcpServerCard,
  buildPageData,
  buildRobotsTxt,
  buildSitemapXml,
  injectPageIntoHtml,
} from "../server/agentReady";

const distDir = path.resolve(process.cwd(), "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("prerender: dist/index.html not found. Run `vite build` first.");
  process.exit(1);
}

const shellPath = path.join(distDir, "spa-shell.html");
// Keep an untouched copy of the Vite shell: server.ts renders from it, and
// re-running this script must not inject into already-prerendered HTML.
if (!fs.existsSync(shellPath)) {
  fs.copyFileSync(templatePath, shellPath);
}
const template = fs.readFileSync(shellPath, "utf-8");
const tours = TOURS_DATA;
const experiences = EXPERIENCES_DATA;

function write(relPath: string, content: string) {
  const target = path.join(distDir, relPath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content);
}

// Route -> flat file base name ("/" -> "index", "/about" -> "about",
// "/tours/x" -> "tours/x"). Flat files avoid Apache's trailing-slash redirect.
const routes: { route: string; file: string }[] = [
  { route: "/", file: "index" },
  { route: "/about", file: "about" },
  { route: "/contact", file: "contact" },
  { route: "/terms", file: "terms" },
  { route: "/privacy", file: "privacy" },
  ...tours.map((t) => ({
    route: `/tours/${encodeURIComponent(t.id)}`,
    file: `tours/${encodeURIComponent(t.id)}`,
  })),
];

for (const { route, file } of routes) {
  const page = buildPageData(route, tours, experiences);
  write(`${file}.html`, injectPageIntoHtml(template, page));
  write(`${file}.md`, page.markdown);
}

write("robots.txt", buildRobotsTxt());
write("sitemap.xml", buildSitemapXml(tours));
write("llms.txt", buildLlmsTxt(tours, experiences));
write(
  ".well-known/mcp/server-card.json",
  JSON.stringify(buildMcpServerCard(), null, 2)
);

// Data for the PHP MCP endpoint (public/api/mcp.php), which serves /api/mcp
// on hosts without Node.
write(
  "api/mcp-data.json",
  JSON.stringify({
    siteUrl: SITE_URL,
    business: BUSINESS_INFO,
    destinations: DESTINATIONS_SUMMARY,
    tools: MCP_TOOLS,
    resources: MCP_RESOURCES,
    llmsTxt: buildLlmsTxt(tours, experiences),
    faqs: FAQS_DATA,
    tours: tours.map((t) => ({
      id: t.id,
      title: t.title,
      tagline: t.tagline,
      durationDays: t.durationDays,
      durationNights: t.durationNights,
      destinations: t.destinations,
      highlights: t.highlights,
      included: t.included,
      pricePerPersonUSD: t.pricePerPersonUSD,
      itinerary: t.itinerary.map((d) => ({
        day: d.day,
        location: d.location,
        title: d.title,
        description: d.description,
      })),
    })),
    experiences: experiences.map((e) => ({
      id: e.id,
      title: e.title,
      location: e.location,
      duration: e.duration,
      priceUSD: e.priceUSD,
      description: e.description,
    })),
  })
);

console.log(`prerender: wrote ${routes.length} pages (HTML + Markdown) and agent files to dist/`);
