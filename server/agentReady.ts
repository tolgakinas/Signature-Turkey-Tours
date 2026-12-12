import type { Request } from "express";
import type { TourPackage, SignatureExperience } from "../src/types";
import { FAQS_DATA } from "../src/data/faqsData";
import { REVIEWS_DATA } from "../src/data/reviewsData";

export const SITE_URL = (
  process.env.SITE_URL || "https://signatureturkeytours.com"
).replace(/\/+$/, "");

export const BUSINESS_INFO = {
  name: "Signature Turkey Tours",
  legalName: "Signature Turkey Tours — TÜRSAB Class A Licensed Tour Operator",
  tursabLicense: "15764-A",
  tagline: "Luxury & Bespoke Private Turkey Travel",
  description:
    "TÜRSAB-licensed (#15764-A) bespoke private tours of Turkey with scholar historian guides, Cappadocia cave suites, sunrise balloons, and VIP Mercedes transfers.",
  email: "concierge@signatureturkeytours.com",
  telephone: "+90-544-836-28-45",
  telephoneDisplay: "+90 544 836 28 45",
  telephoneHref: "tel:+905448362845",
  whatsappUrl:
    "https://wa.me/905448362845?text=Hello%2C%20I%20am%20interested%20in%20a%20private%20tour%20with%20Signature%20Turkey%20Tours",
  priceRange: "$$$",
  ratingValue: "5.0",
  reviewCount: "450",
  foundedYear: "2014",
  headquarters: {
    streetAddress: "Divanyolu Cad. No: 48, Sultanahmet",
    addressLocality: "Fatih, Istanbul",
    addressRegion: "Istanbul",
    postalCode: "34122",
    addressCountry: "TR",
    latitude: 41.0082,
    longitude: 28.9784,
  },
  cappadociaOffice: "Bilal Köyü Yolu, Göreme, Nevşehir, Turkey",
  sameAs: [
    "https://www.instagram.com/signatureturkeytours",
    "https://www.facebook.com/signatureturkeytours",
    "https://www.linkedin.com/company/signature-turkey-tours",
    "https://www.tripadvisor.com/Attraction_Review-g293974-signature-turkey-tours",
    "https://www.youtube.com/@signatureturkeytours",
    "https://www.tursab.org.tr",
  ],
};

export const DESTINATIONS_SUMMARY = [
  {
    id: "istanbul",
    name: "Istanbul",
    tagline: "Imperial crossroads spanning Europe and Asia",
    recommendedStay: "3–4 Days",
    highlights:
      "Hagia Sophia, Blue Mosque, Topkapi Palace Harem, Basilica Cistern, private Bosphorus sunset yacht cruise.",
  },
  {
    id: "cappadocia",
    name: "Cappadocia",
    tagline: "Fairy chimneys, luxury cave suites & sunrise balloons",
    recommendedStay: "3–4 Days",
    highlights:
      "Dawn deluxe hot air balloon flight, Göreme Open-Air Museum, Kaymakli & Derinkuyu underground cities, Uchisar Castle.",
  },
  {
    id: "ephesus",
    name: "Ephesus & Aegean Coast",
    tagline: "Monumental Greco-Roman marble city & Şirince vineyards",
    recommendedStay: "2 Days",
    highlights:
      "Library of Celsus, Roman Terrace Houses, Great Theatre, Temple of Artemis, House of the Virgin Mary.",
  },
  {
    id: "pamukkale",
    name: "Pamukkale & Hierapolis",
    tagline: "Thermal white travertine pools & antique Roman spa city",
    recommendedStay: "1–2 Days",
    highlights:
      "Calcium travertine terraces, Cleopatra's Antique Thermal Pool, Hierapolis Amphitheater.",
  },
  {
    id: "antalya",
    name: "Antalya & Mediterranean Riviera",
    tagline: "Turquoise bays, Kaleiçi Old Town & Aspendos Theatre",
    recommendedStay: "2–4 Days",
    highlights:
      "Aspendos Roman Theater, Perge ancient city, Kaleiçi Ottoman quarter, Düden waterfalls.",
  },
  {
    id: "turquoise-coast",
    name: "Bodrum, Göcek & Turquoise Coast",
    tagline: "Private wooden Gulet yacht charters & sunken Lycian ruins",
    recommendedStay: "4–7 Days",
    highlights:
      "Kekova Sunken City, Göcek 12 Islands, Ölüdeniz Blue Lagoon, Bodrum Castle, Kaş.",
  },
  {
    id: "gobeklitepe",
    name: "Göbeklitepe & Mesopotamia",
    tagline: "12,000-year-old temple complex & UNESCO gastronomy",
    recommendedStay: "2–3 Days",
    highlights:
      "Göbeklitepe megaliths, Zeugma Mosaic Museum, Gaziantep baklava ateliers, Şanlıurfa.",
  },
];

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

/**
 * 1, 2, 4: robots.txt with Content-Signal directive and Sitemap pointer
 */
export function buildRobotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /api/admin/",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "",
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

/**
 * 3: XML Sitemap listing all core pages and tour pages
 */
export function buildSitemapXml(tours: TourPackage[]): string {
  const today = new Date().toISOString().split("T")[0];
  const staticPages = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/tours", priority: "0.95", changefreq: "weekly" },
    { path: "/destinations", priority: "0.9", changefreq: "monthly" },
    { path: "/map", priority: "0.8", changefreq: "monthly" },
    { path: "/balloons", priority: "0.85", changefreq: "monthly" },
    { path: "/tiers", priority: "0.8", changefreq: "monthly" },
    { path: "/experiences", priority: "0.85", changefreq: "weekly" },
    { path: "/reviews", priority: "0.8", changefreq: "weekly" },
    { path: "/guide", priority: "0.85", changefreq: "monthly" },
    { path: "/custom-planner", priority: "0.85", changefreq: "monthly" },
    { path: "/about", priority: "0.8", changefreq: "monthly" },
    { path: "/contact", priority: "0.8", changefreq: "monthly" },
    { path: "/terms", priority: "0.5", changefreq: "yearly" },
    { path: "/privacy", priority: "0.5", changefreq: "yearly" },
    { path: "/llms.txt", priority: "0.7", changefreq: "weekly" },
  ];

  const tourPages = tours.map((t) => ({
    path: `/tours/${encodeURIComponent(t.id)}`,
    priority: "0.9",
    changefreq: "weekly",
  }));

  const urls = [...staticPages, ...tourPages]
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeHtml(`${SITE_URL}${u.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * 15: llms.txt summary & link index
 */
export function buildLlmsTxt(
  tours: TourPackage[],
  experiences: SignatureExperience[]
): string {
  const tourLines = tours
    .map(
      (t) =>
        `- [${t.title}](${SITE_URL}/tours/${encodeURIComponent(t.id)}): ${t.durationDays} days, ${t.destinations.join(", ")}. Starting from $${t.pricePerPersonUSD.classic} USD (Classic) to $${t.pricePerPersonUSD.luxury} USD (Luxury) per person.`
    )
    .join("\n");

  const expLines = experiences
    .slice(0, 8)
    .map(
      (e) =>
        `- **${e.title}** (${e.location}, ${e.duration}): From $${e.priceUSD} USD — ${e.description}`
    )
    .join("\n");

  return `# ${BUSINESS_INFO.name}

> ${BUSINESS_INFO.description}

Signature Turkey Tours is an Association of Turkish Travel Agencies (TÜRSAB Class A #${BUSINESS_INFO.tursabLicense}) licensed luxury tour operator headquartered in Istanbul with a regional operations office in Göreme, Cappadocia. Every journey is 100% private with Ministry-licensed scholar historian guides, chauffeured Mercedes-Benz VIP vehicles, skip-the-line museum passes, domestic flight coordination, and 24/7 on-ground WhatsApp concierge support.

## Core Pages

- [Homepage](${SITE_URL}/): Overview of Signature Turkey Tours, highlights, and links to all dedicated travel planning pages.
- [Signature Private Tours](${SITE_URL}/tours): Filterable catalog of all 100% private Turkey itineraries with Classic, Comfort & Luxury pricing.
- [Featured Turkey Destinations](${SITE_URL}/destinations): Guides to Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Turquoise Coast & Göbeklitepe.
- [Interactive Turkey Route Map](${SITE_URL}/map): Visual map of flight connections, coastal routes, and regional highlights.
- [Cappadocia Hot Air Balloons](${SITE_URL}/balloons): Deluxe vs. Private dawn balloon flights, SHGM safety rules, and 100% weather refund guarantee.
- [Accommodation Tiers](${SITE_URL}/tiers): Detailed comparison of Classic 4-Star, Comfort Cave Suites, and Luxury Sultan palace properties.
- [Signature Private Experiences](${SITE_URL}/experiences): Bosphorus sunset yachts, culinary masterclasses, Ottoman hammams & exclusive VIP add-ons.
- [Verified Traveler Reviews](${SITE_URL}/reviews): 5.0/5.0 verified reviews from 450+ private guests worldwide.
- [Turkey Travel Guide & FAQs](${SITE_URL}/guide): Visas, best seasons, packing advice, domestic flights, and logistics answers.
- [AI Custom Itinerary Builder](${SITE_URL}/custom-planner): Interactive bespoke trip designer with instant multi-currency pricing.
- [About Signature Turkey Tours](${SITE_URL}/about): Company heritage, TÜRSAB #${BUSINESS_INFO.tursabLicense} licensing, private scholar guides, and safety standards.
- [Contact & Concierge](${SITE_URL}/contact): Direct email, 24/7 WhatsApp/telephone concierge, Istanbul HQ & Cappadocia office addresses.
- [Terms of Service](${SITE_URL}/terms): Booking deposit policy, cancellation terms, weather refund guarantee for Cappadocia balloons, and travel insurance guidance.
- [Privacy Policy](${SITE_URL}/privacy): Data protection, KVKK & GDPR compliance, and inquiry handling practices.

## Signature Private Turkey Tours

${tourLines}

## Signature Experiences

${expLines}

## Accommodation Tiers

- **Classic Tier**: Handpicked 4-star boutique heritage hotels ($280–$380/day/person).
- **Comfort Tier**: Superior boutique hotels, restored luxury cave suites, and 5-star sea-view rooms ($420–$560/day/person).
- **Luxury Sultan Tier**: Iconic properties including Çırağan Palace Kempinski, Four Seasons Bosphorus, and Museum Hotel Relais & Châteaux ($680–$1,100+/day/person).

## Agent & Machine-Readable Interfaces

- **Markdown Content Negotiation**: Send \`Accept: text/markdown\` (or append \`?format=markdown\`) to any page URL for clean Markdown output.
- [XML Sitemap](${SITE_URL}/sitemap.xml): Complete list of public pages and tour itineraries.
- [MCP Server Card](${SITE_URL}/.well-known/mcp/server-card.json): SEP-1649 discovery metadata for the Signature Turkey Tours MCP server.
- [MCP JSON-RPC Endpoint](${SITE_URL}/api/mcp): Streamable HTTP JSON-RPC 2.0 endpoint exposing tour search, itinerary details, price estimation, FAQ lookup, and inquiry submission tools.
- [Tours REST API](${SITE_URL}/api/tours): JSON catalog of all private tour packages.
- [Experiences REST API](${SITE_URL}/api/experiences): JSON catalog of private experiences and masterclasses.

## Direct Contact

- Email: ${BUSINESS_INFO.email}
- Phone / 24/7 WhatsApp: ${BUSINESS_INFO.telephoneDisplay}
- Istanbul HQ: ${BUSINESS_INFO.headquarters.streetAddress}, ${BUSINESS_INFO.headquarters.addressLocality}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey
- Cappadocia Office: ${BUSINESS_INFO.cappadociaOffice}
`;
}

/**
 * 17: RFC 8288 Link header advertising llms.txt, Markdown alternate, sitemap & MCP Server Card
 */
export function buildLinkHeader(pagePath: string): string {
  const cleanPath = pagePath === "/" ? "/" : pagePath.replace(/\/+$/, "");
  const mdUrl = `${SITE_URL}${cleanPath}?format=markdown`;
  return [
    `<${SITE_URL}/llms.txt>; rel="llms-txt"; type="text/plain"`,
    `<${mdUrl}>; rel="alternate"; type="text/markdown"`,
    `<${SITE_URL}/sitemap.xml>; rel="sitemap"; type="application/xml"`,
    `<${SITE_URL}/.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`,
  ].join(", ");
}

/**
 * 16: Detect whether caller prefers text/markdown over text/html
 */
export function wantsMarkdown(req: Request): boolean {
  if (req.query && req.query.format === "markdown") {
    return true;
  }
  const accept = (req.headers.accept || "").toLowerCase();
  if (!accept.includes("text/markdown")) {
    return false;
  }
  const parseQuality = (mime: string): number => {
    const parts = accept.split(",").map((s) => s.trim());
    for (const part of parts) {
      const [type, ...params] = part.split(";").map((s) => s.trim());
      if (type === mime) {
        const qParam = params.find((p) => p.startsWith("q="));
        if (qParam) {
          const val = parseFloat(qParam.slice(2));
          return Number.isNaN(val) ? 1 : val;
        }
        return 1;
      }
    }
    return 0;
  };
  const mdQ = parseQuality("text/markdown");
  const htmlQ = parseQuality("text/html");
  return mdQ > 0 && mdQ >= htmlQ;
}

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const LOGO_URL = `${SITE_URL}/logo.png`;

/**
 * Plain schema.org Organization node (exact "@type": "Organization", not only
 * as part of a multi-type array) so every crawler and agent recognises it.
 */
export function buildOrganizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: BUSINESS_INFO.name,
    legalName: BUSINESS_INFO.legalName,
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: LOGO_URL,
      contentUrl: LOGO_URL,
      width: 512,
      height: 512,
      caption: BUSINESS_INFO.name,
    },
    image: { "@id": `${SITE_URL}/#logo` },
    description: BUSINESS_INFO.description,
    email: BUSINESS_INFO.email,
    telephone: BUSINESS_INFO.telephone,
    foundingDate: BUSINESS_INFO.foundedYear,
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_INFO.headquarters.streetAddress,
      addressLocality: BUSINESS_INFO.headquarters.addressLocality,
      addressRegion: BUSINESS_INFO.headquarters.addressRegion,
      postalCode: BUSINESS_INFO.headquarters.postalCode,
      addressCountry: BUSINESS_INFO.headquarters.addressCountry,
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: BUSINESS_INFO.telephone,
        email: BUSINESS_INFO.email,
        contactType: "customer service",
        availableLanguage: ["English", "Turkish"],
        areaServed: "Worldwide",
      },
      {
        "@type": "ContactPoint",
        telephone: BUSINESS_INFO.telephone,
        email: BUSINESS_INFO.email,
        contactType: "reservations",
        availableLanguage: ["English", "Turkish"],
        areaServed: "Worldwide",
      },
    ],
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "license",
      name: `TÜRSAB Class A Travel Agency License #${BUSINESS_INFO.tursabLicense}`,
      recognizedBy: {
        "@type": "Organization",
        name: "Association of Turkish Travel Agencies (TÜRSAB)",
        url: "https://www.tursab.org.tr",
      },
    },
    sameAs: BUSINESS_INFO.sameAs,
  };
}

/**
 * 9, 10, 11, 12, 14: Comprehensive JSON-LD graph
 */
export function buildHomeJsonLd(tours: TourPackage[]) {
  const orgId = ORGANIZATION_ID;
  const siteId = `${SITE_URL}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationJsonLd(),
      {
        "@type": ["TravelAgency", "LocalBusiness"],
        "@id": `${SITE_URL}/#travelagency`,
        parentOrganization: { "@id": orgId },
        name: BUSINESS_INFO.name,
        legalName: BUSINESS_INFO.legalName,
        url: SITE_URL,
        logo: LOGO_URL,
        image:
          "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1600&q=85",
        description: BUSINESS_INFO.description,
        email: BUSINESS_INFO.email,
        telephone: BUSINESS_INFO.telephone,
        priceRange: BUSINESS_INFO.priceRange,
        foundingDate: BUSINESS_INFO.foundedYear,
        areaServed: {
          "@type": "Country",
          name: "Turkey",
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: BUSINESS_INFO.headquarters.streetAddress,
          addressLocality: BUSINESS_INFO.headquarters.addressLocality,
          addressRegion: BUSINESS_INFO.headquarters.addressRegion,
          postalCode: BUSINESS_INFO.headquarters.postalCode,
          addressCountry: BUSINESS_INFO.headquarters.addressCountry,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: BUSINESS_INFO.headquarters.latitude,
          longitude: BUSINESS_INFO.headquarters.longitude,
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: BUSINESS_INFO.telephone,
            email: BUSINESS_INFO.email,
            contactType: "customer service",
            availableLanguage: ["English", "Turkish"],
            areaServed: "Worldwide",
          },
          {
            "@type": "ContactPoint",
            telephone: BUSINESS_INFO.telephone,
            email: BUSINESS_INFO.email,
            contactType: "reservations",
            availableLanguage: ["English", "Turkish"],
            areaServed: "Worldwide",
          },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [
              "Monday",
              "Tuesday",
              "Wednesday",
              "Thursday",
              "Friday",
              "Saturday",
              "Sunday",
            ],
            opens: "00:00",
            closes: "23:59",
          },
        ],
        sameAs: BUSINESS_INFO.sameAs,
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: BUSINESS_INFO.ratingValue,
          reviewCount: BUSINESS_INFO.reviewCount,
          bestRating: "5",
          worstRating: "1",
        },
      },
      {
        "@type": "WebSite",
        "@id": siteId,
        url: SITE_URL,
        name: BUSINESS_INFO.name,
        description: BUSINESS_INFO.description,
        publisher: { "@id": orgId },
        inLanguage: "en",
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/tours?destination={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        "@id": `${SITE_URL}/#tours`,
        name: "Signature Private Turkey Tour Packages",
        numberOfItems: tours.length,
        itemListElement: tours.map((tour, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "TouristTrip",
            name: tour.title,
            description: tour.tagline,
            url: `${SITE_URL}/tours/${encodeURIComponent(tour.id)}`,
            provider: { "@id": orgId },
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "USD",
              lowPrice: tour.pricePerPersonUSD.classic,
              highPrice: tour.pricePerPersonUSD.luxury,
              offerCount: 3,
              availability: "https://schema.org/InStock",
            },
          },
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: FAQS_DATA.slice(0, 3).map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer.replace(/\s+/g, " ").trim().slice(0, 260),
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
        ],
      },
    ],
  };
}

export interface RenderedPage {
  title: string;
  description: string;
  canonical: string;
  jsonLd: unknown;
  bodyHtml: string;
  markdown: string;
  statusCode?: number;
}

function buildNavFooterHtml(): { nav: string; footer: string } {
  const nav = `<header><nav aria-label="Main navigation"><a href="/">Signature Turkey Tours</a> | <a href="/tours">Tours</a> | <a href="/destinations">Destinations</a> | <a href="/map">Map</a> | <a href="/balloons">Balloons</a> | <a href="/tiers">Hotel Tiers</a> | <a href="/experiences">Experiences</a> | <a href="/reviews">Reviews</a> | <a href="/guide">Travel Guide</a> | <a href="/custom-planner">Custom Planner</a> | <a href="/about">About</a> | <a href="/contact">Contact</a></nav></header>`;
  const footer = `<footer><p>Signature Turkey Tours — TÜRSAB Class A Licensed Tour Operator #${BUSINESS_INFO.tursabLicense}. Istanbul HQ: ${escapeHtml(BUSINESS_INFO.headquarters.streetAddress)}, ${escapeHtml(BUSINESS_INFO.headquarters.addressLocality)}, Turkey. Cappadocia Office: ${escapeHtml(BUSINESS_INFO.cappadociaOffice)}.</p><p>Contact: <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a> | <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a></p><nav aria-label="Legal and company links"><a href="/tours">Tours</a> | <a href="/destinations">Destinations</a> | <a href="/about">About Us</a> | <a href="/contact">Contact</a> | <a href="/terms">Terms of Service</a> | <a href="/privacy">Privacy Policy</a> | <a href="/llms.txt">llms.txt</a> | <a href="/sitemap.xml">Sitemap</a></nav></footer>`;
  return { nav, footer };
}

/**
 * 5, 6, 7, 8, 13, 14, 16: Server-rendered HTML & Markdown for every public route
 */
export function buildPageData(
  pagePath: string,
  tours: TourPackage[],
  experiences: SignatureExperience[]
): RenderedPage {
  const normalized =
    pagePath === "/" ? "/" : pagePath.replace(/\/+$/, "");
  const { nav, footer } = buildNavFooterHtml();

  // ---- ABOUT PAGE ----
  if (normalized === "/about") {
    const canonical = `${SITE_URL}/about`;
    const title = "About Us | Signature Turkey Tours — TÜRSAB #15764-A";
    const description =
      "Learn about Signature Turkey Tours, a TÜRSAB Class A (#15764-A) licensed luxury private tour operator in Istanbul and Cappadocia.";
    const bodyHtml = `${nav}<main><h1>About Signature Turkey Tours</h1><p>Signature Turkey Tours is a boutique, TÜRSAB Class A licensed tour operator (#${BUSINESS_INFO.tursabLicense}) crafting 100% private journeys across Turkey since ${BUSINESS_INFO.foundedYear}. Rated ${BUSINESS_INFO.ratingValue}/5.0 across ${BUSINESS_INFO.reviewCount}+ verified travelers.</p><h2>Our Private Travel Philosophy</h2><ul><li>Ministry-licensed scholar historian guides specializing in Byzantine, Ottoman, and Greco-Roman heritage.</li><li>Private chauffeured Mercedes-Benz VIP Sprinter and Vito vehicles with Wi-Fi and refreshments.</li><li>Handpicked 4-star heritage boutiques, Cappadocia luxury cave suites, and 5-star Bosphorus palaces.</li><li>100% weather safety refund guarantee for Cappadocia sunrise hot air balloon flights.</li><li>24/7 on-ground concierge offices in Sultanahmet (Istanbul) and Göreme (Cappadocia).</li></ul><h2>Licensing &amp; Offices</h2><p>Istanbul Headquarters: ${escapeHtml(BUSINESS_INFO.headquarters.streetAddress)}, ${escapeHtml(BUSINESS_INFO.headquarters.addressLocality)}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey. Cappadocia Office: ${escapeHtml(BUSINESS_INFO.cappadociaOffice)}.</p><p>Direct Concierge: <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a> | <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a></p></main>${footer}`;
    const markdown = `# About Signature Turkey Tours

Signature Turkey Tours is a TÜRSAB Class A licensed tour operator (#${BUSINESS_INFO.tursabLicense}) crafting 100% private journeys across Turkey since ${BUSINESS_INFO.foundedYear}, rated ${BUSINESS_INFO.ratingValue}/5.0 from ${BUSINESS_INFO.reviewCount}+ verified travelers.

## Our Private Travel Philosophy
- Ministry-licensed scholar historian guides
- Private chauffeured Mercedes-Benz VIP vehicles
- Classic, Comfort, and Luxury Sultan handpicked hotels & Cappadocia cave suites
- 100% weather safety refund guarantee for Cappadocia hot air balloon flights
- 24/7 on-ground concierge in Istanbul and Cappadocia

## Offices & Contact
- **Istanbul HQ**: ${BUSINESS_INFO.headquarters.streetAddress}, ${BUSINESS_INFO.headquarters.addressLocality}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey
- **Cappadocia Office**: ${BUSINESS_INFO.cappadociaOffice}
- **Phone / WhatsApp**: ${BUSINESS_INFO.telephoneDisplay}
- **Email**: ${BUSINESS_INFO.email}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: title,
        url: canonical,
        description,
        mainEntity: { "@id": `${SITE_URL}/#organization` },
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- CONTACT PAGE ----
  if (normalized === "/contact") {
    const canonical = `${SITE_URL}/contact`;
    const title = "Contact & 24/7 Concierge | Signature Turkey Tours";
    const description =
      "Contact Signature Turkey Tours 24/7 concierge by email, phone, or WhatsApp for tailored private Turkey itineraries and instant quotations.";
    const bodyHtml = `${nav}<main><h1>Contact Signature Turkey Tours</h1><p>Speak directly with our Istanbul and Cappadocia private travel specialists. Typical quotation response time is under 2 hours.</p><h2>Direct Machine-Readable Contact Details</h2><ul><li>Email: <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a></li><li>Telephone / 24/7 WhatsApp: <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a></li><li>Istanbul HQ: ${escapeHtml(BUSINESS_INFO.headquarters.streetAddress)}, ${escapeHtml(BUSINESS_INFO.headquarters.addressLocality)}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey</li><li>Cappadocia Office: ${escapeHtml(BUSINESS_INFO.cappadociaOffice)}</li><li>TÜRSAB License: Class A #${BUSINESS_INFO.tursabLicense}</li></ul><h2>Request a Tailored Private Tour Quote</h2><form action="/api/inquiries" method="post" toolname="request_private_tour_quote" tooldescription="Submit a bespoke private Turkey tour booking inquiry for a tailored quotation"><label>Full Name <input name="fullName" type="text" required /></label><label>Email <input name="email" type="email" required /></label><label>Phone / WhatsApp <input name="phoneOrWhatsApp" type="tel" /></label><label>Tour Interest <input name="tourName" type="text" value="10-Day Classic Signature Turkey Tour" /></label><label>Notes <textarea name="specialRequests"></textarea></label><button type="submit">Send Private Inquiry</button></form></main>${footer}`;
    const markdown = `# Contact Signature Turkey Tours

Reach our Istanbul & Cappadocia private travel specialists 24/7. Formal proposals are delivered within 2 hours.

- **Email**: ${BUSINESS_INFO.email}
- **Phone / 24/7 WhatsApp**: ${BUSINESS_INFO.telephoneDisplay}
- **Istanbul HQ**: ${BUSINESS_INFO.headquarters.streetAddress}, ${BUSINESS_INFO.headquarters.addressLocality}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey
- **Cappadocia Office**: ${BUSINESS_INFO.cappadociaOffice}
- **TÜRSAB License**: Class A #${BUSINESS_INFO.tursabLicense}

Submit inquiries programmatically via \`POST ${SITE_URL}/api/inquiries\` or through our MCP server at \`${SITE_URL}/api/mcp\`.
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: title,
        url: canonical,
        description,
        mainEntity: {
          "@type": "Organization",
          name: BUSINESS_INFO.name,
          email: BUSINESS_INFO.email,
          telephone: BUSINESS_INFO.telephone,
        },
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- TERMS PAGE ----
  if (normalized === "/terms") {
    const canonical = `${SITE_URL}/terms`;
    const title = "Terms of Service & Booking Policy | Signature Turkey Tours";
    const description =
      "Booking deposit terms, cancellation policy, Cappadocia balloon weather refund guarantee, and TÜRSAB #15764-A consumer protections.";
    const bodyHtml = `${nav}<main><h1>Terms of Service &amp; Booking Conditions</h1><p>These terms govern private travel services operated by Signature Turkey Tours (TÜRSAB Class A License #${BUSINESS_INFO.tursabLicense}).</p><h2>1. Reservations &amp; Deposits</h2><p>A 30% deposit secures private guides, boutique hotels, domestic flights, and VIP vehicles. Remaining balance is due 30 days before arrival.</p><h2>2. Cancellations &amp; Modifications</h2><p>Cancellations made 45+ days prior to departure receive a full refund minus non-refundable domestic airfare tickets. Date changes are accommodated free of charge subject to hotel availability.</p><h2>3. Cappadocia Hot Air Balloon Weather Guarantee</h2><p>Flights are regulated by Turkish Civil Aviation (SHGM). If weather cancels your morning flight, we prioritize rebooking the next morning or provide a 100% refund of the balloon fee.</p><h2>4. Licensing &amp; Liability</h2><p>All tours are operated in compliance with Turkish Ministry of Culture and Tourism and TÜRSAB regulations. Comprehensive personal travel insurance is recommended for all guests.</p><p>Questions: <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a> | <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a></p></main>${footer}`;
    const markdown = `# Terms of Service — Signature Turkey Tours

Operated by Signature Turkey Tours (TÜRSAB Class A License #${BUSINESS_INFO.tursabLicense}).

## 1. Reservations & Deposits
- 30% deposit secures private guides, hotels, domestic flights, and VIP vehicles.
- Remaining balance is due 30 days prior to arrival.

## 2. Cancellations & Changes
- 45+ days before departure: full refund minus non-refundable domestic flight tickets.
- Free itinerary adjustments subject to supplier availability.

## 3. Cappadocia Balloon Weather Guarantee
- Regulated by SHGM (Turkish Civil Aviation). Grounded flights are rescheduled to the next morning or refunded 100%.

## 4. Contact
- Email: ${BUSINESS_INFO.email}
- Phone: ${BUSINESS_INFO.telephoneDisplay}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- PRIVACY PAGE ----
  if (normalized === "/privacy") {
    const canonical = `${SITE_URL}/privacy`;
    const title = "Privacy Policy | Signature Turkey Tours";
    const description =
      "How Signature Turkey Tours collects, safeguards, and processes traveler booking data under KVKK and GDPR standards.";
    const bodyHtml = `${nav}<main><h1>Privacy Policy</h1><p>Signature Turkey Tours respects your privacy and handles traveler personal data in accordance with Turkish Data Protection Law (KVKK) and GDPR principles.</p><h2>Information We Collect</h2><p>We collect contact details (name, email, phone/WhatsApp), travel preferences, and passport details strictly when required for domestic Turkish airline tickets and hotel check-in registration.</p><h2>How We Use Your Information</h2><p>Your information is used exclusively to prepare bespoke itineraries, confirm hotel/flight reservations, and provide 24/7 concierge support. We never sell or rent client data to third parties.</p><h2>Your Rights &amp; Data Requests</h2><p>You may request access, correction, or deletion of your personal records at any time by emailing <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a> or calling <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a>.</p></main>${footer}`;
    const markdown = `# Privacy Policy — Signature Turkey Tours

Signature Turkey Tours handles personal data in accordance with KVKK and GDPR standards.

## Data Collected
- Contact information (name, email, phone/WhatsApp) and itinerary preferences.
- Passport details only when required by Turkish domestic airlines or hotel registration.

## Use & Protection
- Used exclusively to prepare proposals, book confirmed travel services, and deliver 24/7 concierge support.
- Never sold or rented to third parties.

## Data Rights
Request access, updates, or deletion via ${BUSINESS_INFO.email} or ${BUSINESS_INFO.telephoneDisplay}.
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- INDIVIDUAL TOUR PAGE (/tours/:id) ----
  const tourMatch = normalized.match(/^\/tours\/([^/]+)$/);
  if (tourMatch) {
    const requestedId = decodeURIComponent(tourMatch[1]);
    const tour = tours.find((t) => t.id === requestedId);
    if (tour) {
      const canonical = `${SITE_URL}/tours/${encodeURIComponent(tour.id)}`;
      const title = `${tour.title} | Signature Turkey Tours`;
      const description = `${tour.durationDays}-day private Turkey tour covering ${tour.destinations.slice(0, 4).join(", ")}. Classic from $${tour.pricePerPersonUSD.classic}, Luxury from $${tour.pricePerPersonUSD.luxury} USD.`;
      const daysHtml = tour.itinerary
        .map(
          (d) =>
            `<li><strong>Day ${d.day} — ${escapeHtml(d.title)} (${escapeHtml(d.location)}):</strong> ${escapeHtml(d.description)}</li>`
        )
        .join("");
      const bodyHtml = `${nav}<main><h1>${escapeHtml(tour.title)}</h1><p>${escapeHtml(tour.tagline)}</p><p><strong>Duration:</strong> ${tour.durationDays} Days / ${tour.durationNights} Nights | <strong>Destinations:</strong> ${escapeHtml(tour.destinations.join(", "))}</p><h2>Private Tier Pricing (Per Person USD)</h2><ul><li>Classic Boutique: $${tour.pricePerPersonUSD.classic}</li><li>Comfort Superior: $${tour.pricePerPersonUSD.comfort}</li><li>Luxury Sultan: $${tour.pricePerPersonUSD.luxury}</li></ul><h2>Highlights</h2><ul>${tour.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}</ul><h2>Day-by-Day Itinerary</h2><ol>${daysHtml}</ol><h2>Book or Customize This Itinerary</h2><p>Contact our specialists: <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a> | <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a></p></main>${footer}`;
      const markdown = `# ${tour.title}

${tour.tagline}

- **Duration**: ${tour.durationDays} Days / ${tour.durationNights} Nights
- **Destinations**: ${tour.destinations.join(", ")}
- **Classic Tier**: $${tour.pricePerPersonUSD.classic} USD / person
- **Comfort Tier**: $${tour.pricePerPersonUSD.comfort} USD / person
- **Luxury Tier**: $${tour.pricePerPersonUSD.luxury} USD / person

## Highlights
${tour.highlights.map((h) => `- ${h}`).join("\n")}

## Day-by-Day Itinerary
${tour.itinerary.map((d) => `- **Day ${d.day} — ${d.title} (${d.location})**: ${d.description}`).join("\n")}

## Inclusions
${tour.included.map((i) => `- ${i}`).join("\n")}

Contact: ${BUSINESS_INFO.email} | ${BUSINESS_INFO.telephoneDisplay}
`;
      return {
        title,
        description,
        canonical,
        jsonLd: {
          "@context": "https://schema.org",
          "@type": "TouristTrip",
          name: tour.title,
          description: tour.tagline,
          url: canonical,
          provider: {
            "@type": "TravelAgency",
            name: BUSINESS_INFO.name,
            url: SITE_URL,
            telephone: BUSINESS_INFO.telephone,
            email: BUSINESS_INFO.email,
          },
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: "USD",
            lowPrice: tour.pricePerPersonUSD.classic,
            highPrice: tour.pricePerPersonUSD.luxury,
            offerCount: 3,
          },
        },
        bodyHtml,
        markdown,
      };
    }
  }

  // ---- TOURS INDEX PAGE (/tours) ----
  if (normalized === "/tours") {
    const canonical = `${SITE_URL}/tours`;
    const title = "Signature Private Turkey Tours & Itineraries";
    const description =
      "Browse all 100% private Turkey tour itineraries covering Istanbul, Cappadocia, Ephesus, Pamukkale, and the Turquoise Coast with transparent tier pricing.";
    const toursHtml = tours
      .map(
        (t) =>
          `<article><h2><a href="/tours/${encodeURIComponent(t.id)}">${escapeHtml(t.title)}</a></h2><p>${escapeHtml(t.tagline)}</p><p><strong>Duration:</strong> ${t.durationDays} Days / ${t.durationNights} Nights | <strong>Destinations:</strong> ${escapeHtml(t.destinations.join(", "))}</p><p><strong>Pricing (USD/person):</strong> Classic $${t.pricePerPersonUSD.classic} | Comfort $${t.pricePerPersonUSD.comfort} | Luxury $${t.pricePerPersonUSD.luxury}</p></article>`
      )
      .join("");
    const bodyHtml = `${nav}<main><h1>Signature Private Turkey Tours</h1><p>Every journey is 100% private with Ministry-licensed scholar historian guides, VIP Mercedes-Benz transport, handpicked boutique hotels, and domestic flights. Want a bespoke schedule? Try our <a href="/custom-planner">AI Custom Trip Planner</a>.</p>${toursHtml}</main>${footer}`;
    const markdown = `# Signature Private Turkey Tours

Every itinerary is 100% private with Ministry-licensed historian guides, chauffeured VIP Mercedes-Benz vehicles, boutique cave suites & palaces, and domestic flights.

${tours
  .map(
    (t) =>
      `## [${t.title}](${SITE_URL}/tours/${encodeURIComponent(t.id)})\n- **Duration**: ${t.durationDays} Days / ${t.durationNights} Nights\n- **Destinations**: ${t.destinations.join(", ")}\n- **Pricing (USD/person)**: Classic $${t.pricePerPersonUSD.classic} | Comfort $${t.pricePerPersonUSD.comfort} | Luxury $${t.pricePerPersonUSD.luxury}\n- ${t.tagline}`
  )
  .join("\n\n")}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        url: canonical,
        description,
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: tours.length,
          itemListElement: tours.map((tour, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${SITE_URL}/tours/${encodeURIComponent(tour.id)}`,
            name: tour.title,
          })),
        },
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- DESTINATIONS PAGE (/destinations) ----
  if (normalized === "/destinations") {
    const canonical = `${SITE_URL}/destinations`;
    const title = "Featured Turkey Destinations | Signature Turkey Tours";
    const description =
      "Explore Turkey's iconic regions—Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Turquoise Coast & Göbeklitepe—with recommended stay lengths and highlights.";
    const destItemsHtml = DESTINATIONS_SUMMARY.map(
      (d) =>
        `<article><h2>${escapeHtml(d.name)} (${escapeHtml(d.recommendedStay)})</h2><p><strong>${escapeHtml(d.tagline)}</strong></p><p>${escapeHtml(d.highlights)}</p></article>`
    ).join("");
    const bodyHtml = `${nav}<main><h1>Featured Turkey Destinations</h1><p>Explore the historic crossroads, lunar valleys, and turquoise bays featured in our <a href="/tours">private Turkey tours</a>.</p>${destItemsHtml}</main>${footer}`;
    const markdown = `# Featured Turkey Destinations

${DESTINATIONS_SUMMARY.map(
  (d) =>
    `## ${d.name} (${d.recommendedStay})\n**${d.tagline}**\n\n${d.highlights}`
).join("\n\n")}

Browse all matching private itineraries at ${SITE_URL}/tours.
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- INTERACTIVE MAP PAGE (/map) ----
  if (normalized === "/map" || normalized === "/routes-map") {
    const canonical = `${SITE_URL}/map`;
    const title = "Interactive Turkey Route Map | Signature Turkey Tours";
    const description =
      "Explore private Turkey travel routes, domestic flight corridors, and coastal Gulet cruising paths linking Istanbul, Cappadocia, Ephesus, and Antalya.";
    const bodyHtml = `${nav}<main><h1>Interactive Turkey Route Map</h1><p>Plan how Turkey's major heritage hubs connect via 1-hour direct domestic flights and chauffeured VIP transfers.</p><ul>${DESTINATIONS_SUMMARY.map(
      (d) =>
        `<li><strong>${escapeHtml(d.name)}</strong> (${escapeHtml(d.recommendedStay)}): ${escapeHtml(d.tagline)}</li>`
    ).join("")}</ul><p>Continue to <a href="/tours">Signature Private Tours</a> or design a bespoke route in the <a href="/custom-planner">Custom Trip Planner</a>.</p></main>${footer}`;
    const markdown = `# Interactive Turkey Route Map

Explore how our private circuits connect Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Bodrum & Göbeklitepe via seamless domestic flights and VIP Mercedes transfers.

${DESTINATIONS_SUMMARY.map((d) => `- **${d.name}** (${d.recommendedStay}): ${d.tagline}`).join("\n")}

View all itineraries at ${SITE_URL}/tours.
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- CAPPADOCIA HOT AIR BALLOONS PAGE (/balloons) ----
  if (normalized === "/balloons") {
    const canonical = `${SITE_URL}/balloons`;
    const title = "Cappadocia Sunrise Hot Air Balloon Guide";
    const description =
      "Compare Deluxe small-basket and Private charter Cappadocia sunrise balloon flights with SHGM-certified chief pilots and our 100% weather refund guarantee.";
    const bodyHtml = `${nav}<main><h1>Cappadocia Sunrise Hot Air Balloons</h1><p>Experience dawn over Göreme, Love Valley, and Uchisar Castle with Cappadocia's top-rated SHGM-regulated balloon operators. Every flight includes VIP cave hotel transfers, pre-flight refreshments, champagne landing toast, and a 100% weather cancellation refund guarantee.</p><h2>Flight Options</h2><ul><li><strong>Deluxe Small Basket (12–16 Guests):</strong> 60–75 minute extended dawn flight with panoramic rail view and priority launch site.</li><li><strong>Private Exclusive Charter (2–8 Guests):</strong> Dedicated basket, pilot, and private celebration setup tailored for proposals, honeymoons, and families.</li></ul><h2>Weather Refund Guarantee</h2><p>All Cappadocia launches are approved daily by the Turkish Civil Aviation Authority (SHGM). If wind or weather grounds your flight, we automatically rebook you for the next morning or refund 100% of the balloon fee.</p><p>Book with any <a href="/tours">private Turkey itinerary</a> or contact <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a>.</p></main>${footer}`;
    const markdown = `# Cappadocia Sunrise Hot Air Balloons

Drift above Göreme's fairy chimneys at sunrise with SHGM-licensed chief pilots, VIP hotel transfers, champagne toast, and our 100% weather safety refund guarantee.

## Flight Categories
- **Deluxe Small Basket (12–16 Guests)**: 60–75 min flight, panoramic basket layout, priority take-off.
- **Private Exclusive Charter (2–8 Guests)**: Dedicated basket and pilot for honeymoons, proposals, and families.

## 100% Weather Guarantee
Flights are regulated by Turkish Civil Aviation (SHGM). If weather cancels your morning flight, we prioritize rescheduling the next dawn or issue a 100% refund.

Contact: ${BUSINESS_INFO.email} | ${BUSINESS_INFO.telephoneDisplay}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- ACCOMMODATION TIERS PAGE (/tiers) ----
  if (normalized === "/tiers") {
    const canonical = `${SITE_URL}/tiers`;
    const title = "Classic, Comfort & Luxury Hotel Tiers in Turkey";
    const description =
      "Compare Signature Turkey Tours' Classic 4-star heritage boutiques, Comfort luxury cave suites, and Luxury Sultan 5-star Bosphorus palace accommodations.";
    const bodyHtml = `${nav}<main><h1>Classic, Comfort &amp; Luxury Hotel Tiers</h1><p>Every Signature Turkey Tours itinerary is available across three curated hospitality levels while maintaining the exact same 100% private scholar guide and VIP Mercedes-Benz standard.</p><ul><li><strong>Classic Tier ($280–$380/day/person):</strong> Handpicked 4-star Ottoman heritage boutique hotels and authentic Cappadocia stone rooms.</li><li><strong>Comfort Tier ($420–$560/day/person):</strong> Superior 5-star boutique hotels, restored luxury Cappadocia cave suites, and Aegean sea-view stays.</li><li><strong>Luxury Sultan Tier ($680–$1,100+/day/person):</strong> Iconic properties including Çırağan Palace Kempinski, Four Seasons Bosphorus, Museum Hotel Relais &amp; Châteaux, and Argos in Cappadocia.</li></ul><p>Compare exact tier prices on our <a href="/tours">Signature Private Tours</a> page.</p></main>${footer}`;
    const markdown = `# Classic, Comfort & Luxury Hotel Tiers

All three tiers include the same 100% private scholar historian guide and VIP Mercedes-Benz chauffeur service.

- **Classic Tier ($280–$380/day/person)**: Handpicked 4-star heritage boutique hotels and authentic stone stays.
- **Comfort Tier ($420–$560/day/person)**: Superior boutique properties, luxury Cappadocia cave suites, and 5-star sea-view rooms.
- **Luxury Sultan Tier ($680–$1,100+/day/person)**: Çırağan Palace Kempinski, Four Seasons Hotel Istanbul at the Bosphorus, and Museum Hotel Relais & Châteaux.

See exact package pricing at ${SITE_URL}/tours.
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- SIGNATURE EXPERIENCES PAGE (/experiences) ----
  if (normalized === "/experiences") {
    const canonical = `${SITE_URL}/experiences`;
    const title = "Curated Private Turkey Experiences & VIP Add-Ons";
    const description =
      "Elevate your private Turkey journey with Bosphorus sunset yacht charters, Turkish culinary masterclasses, historic hammams, and private helicopter transfers.";
    const expHtml = experiences
      .map(
        (e) =>
          `<article><h2>${escapeHtml(e.title)}</h2><p><strong>${escapeHtml(e.location)}</strong> | ${escapeHtml(e.duration)} | From $${e.priceUSD} USD</p><p>${escapeHtml(e.description)}</p></article>`
      )
      .join("");
    const bodyHtml = `${nav}<main><h1>Signature Private Turkey Experiences</h1><p>Add exclusive insider access to any <a href="/tours">private itinerary</a> or <a href="/custom-planner">custom trip plan</a>.</p>${expHtml}</main>${footer}`;
    const markdown = `# Signature Private Turkey Experiences

${experiences
  .map(
    (e) =>
      `## ${e.title}\n- **Location**: ${e.location} | **Duration**: ${e.duration} | **From**: $${e.priceUSD} USD\n- ${e.description}`
  )
  .join("\n\n")}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: title,
        url: canonical,
        description,
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- REVIEWS PAGE (/reviews) ----
  if (normalized === "/reviews") {
    const canonical = `${SITE_URL}/reviews`;
    const title = "Verified Traveler Reviews (5.0/5.0) | Signature Turkey";
    const description =
      "Read verified 5-star reviews from 450+ private travelers from the US, UK, Canada, and Australia who explored Turkey with Signature Turkey Tours.";
    const reviewsHtml = REVIEWS_DATA.map(
      (r) =>
        `<article><blockquote>"${escapeHtml(r.reviewText)}"</blockquote><p><strong>${escapeHtml(r.author)}</strong> — ${escapeHtml(r.location)} (${r.rating}/5)</p></article>`
    ).join("");
    const bodyHtml = `${nav}<main><h1>Verified Traveler Reviews</h1><p>Rated ${BUSINESS_INFO.ratingValue}/5.0 across ${BUSINESS_INFO.reviewCount}+ verified private journeys operated under TÜRSAB Class A License #${BUSINESS_INFO.tursabLicense}.</p>${reviewsHtml}</main>${footer}`;
    const markdown = `# Verified Traveler Reviews (5.0 / 5.0)

Rated ${BUSINESS_INFO.ratingValue}/5.0 from ${BUSINESS_INFO.reviewCount}+ verified private travelers.

${REVIEWS_DATA.map(
  (r) => `> "${r.reviewText}"\n> — **${r.author}**, ${r.location} (${r.rating}/5)`
).join("\n\n")}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        url: canonical,
        description,
        mainEntity: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: BUSINESS_INFO.name,
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: BUSINESS_INFO.ratingValue,
            reviewCount: BUSINESS_INFO.reviewCount,
            bestRating: "5",
            worstRating: "1",
          },
        },
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- TRAVEL GUIDE & FAQS PAGE (/guide) ----
  if (normalized === "/guide" || normalized === "/faq") {
    const canonical = `${SITE_URL}/guide`;
    const title = "Turkey Private Travel Guide & FAQs";
    const description =
      "Essential Turkey private travel advice covering best seasons, visa entry, Cappadocia balloon safety, tipping etiquette, packing lists, and domestic flights.";
    const allFaqsHtml = FAQS_DATA.map(
      (f) =>
        `<dt><strong>${escapeHtml(f.question)}</strong></dt><dd>${escapeHtml(f.answer.replace(/\n/g, " "))}</dd>`
    ).join("");
    const bodyHtml = `${nav}<main><h1>Turkey Private Travel Guide &amp; FAQs</h1><p>Practical preparation guidance curated by our Istanbul and Cappadocia specialists.</p><dl>${allFaqsHtml}</dl><p>Still have questions? Reach our 24/7 concierge at <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a> or <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a>.</p></main>${footer}`;
    const markdown = `# Turkey Private Travel Guide & FAQs

${FAQS_DATA.map((f) => `## ${f.question}\n${f.answer}`).join("\n\n")}
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        name: title,
        url: canonical,
        mainEntity: FAQS_DATA.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer.replace(/\s+/g, " ").trim(),
          },
        })),
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- AI CUSTOM TRIP PLANNER PAGE (/custom-planner) ----
  if (normalized === "/custom-planner" || normalized === "/planner") {
    const canonical = `${SITE_URL}/custom-planner`;
    const title = "AI Custom Turkey Itinerary Builder | Bespoke Planner";
    const description =
      "Build a tailored day-by-day private Turkey itinerary in seconds with instant pricing across Classic, Comfort, and Luxury Sultan accommodation tiers.";
    const bodyHtml = `${nav}<main><h1>AI Custom Turkey Itinerary Builder</h1><p>Select your desired destinations (Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Bodrum, or Göbeklitepe), trip length, group size, and hotel tier to generate a bespoke private itinerary and request a formal proposal from our specialists within 2 hours.</p><p>Prefer a ready-made route? Explore our <a href="/tours">Signature Private Turkey Tours</a> or <a href="/contact">contact our 24/7 concierge</a>.</p></main>${footer}`;
    const markdown = `# AI Custom Turkey Itinerary Builder

Design a 100% private Turkey itinerary tailored to your preferred regions, pace, travelers count, and accommodation tier (Classic, Comfort, or Luxury Sultan).

- Instant multi-currency pricing (USD, EUR, GBP, AUD, CAD)
- Direct handoff to our Istanbul & Cappadocia specialists for formal confirmation within 2 hours
- Direct API/MCP pricing tool available via \`${SITE_URL}/api/mcp\` (\`estimate_trip_price\`)
`;
    return {
      title,
      description,
      canonical,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: title,
        url: canonical,
        description,
        applicationCategory: "TravelApplication",
      },
      bodyHtml,
      markdown,
    };
  }

  // ---- NOT FOUND (anything that is not the homepage) ----
  if (normalized !== "/" && normalized !== "/index.html") {
    return buildNotFoundPage();
  }

  // ---- HOMEPAGE ----
  const canonical = `${SITE_URL}/`;
  const title = "Signature Turkey Tours | Luxury Private Tours of Turkey";
  const description = BUSINESS_INFO.description;

  const toursListHtml = tours
    .map(
      (t) =>
        `<article><h3><a href="/tours/${encodeURIComponent(t.id)}">${escapeHtml(t.title)}</a> (${t.durationDays} Days)</h3><p>${escapeHtml(t.tagline)} Destinations: ${escapeHtml(t.destinations.join(", "))}. Classic from $${t.pricePerPersonUSD.classic}, Comfort from $${t.pricePerPersonUSD.comfort}, Luxury from $${t.pricePerPersonUSD.luxury} USD per person.</p></article>`
    )
    .join("");

  const destinationsHtml = DESTINATIONS_SUMMARY.map(
    (d) =>
      `<li><strong>${escapeHtml(d.name)}</strong> (${escapeHtml(d.recommendedStay)}): ${escapeHtml(d.tagline)} — ${escapeHtml(d.highlights)}</li>`
  ).join("");

  const experiencesHtml = experiences
    .slice(0, 6)
    .map(
      (e) =>
        `<li><strong>${escapeHtml(e.title)}</strong> (${escapeHtml(e.location)}, ${escapeHtml(e.duration)}, $${e.priceUSD} USD): ${escapeHtml(e.description)}</li>`
    )
    .join("");

  const faqsHtml = FAQS_DATA.slice(0, 5)
    .map(
      (f) =>
        `<dt>${escapeHtml(f.question)}</dt><dd>${escapeHtml(f.answer.replace(/\n/g, " "))}</dd>`
    )
    .join("");

  const topReview = REVIEWS_DATA[0];

  const bodyHtml = `${nav}<main><h1>Signature Turkey Tours — Luxury &amp; Bespoke Private Tours of Turkey</h1><p>${escapeHtml(BUSINESS_INFO.description)} Rated ${BUSINESS_INFO.ratingValue}/5.0 from ${BUSINESS_INFO.reviewCount}+ verified travelers. Every itinerary includes dedicated Ministry-licensed scholar historian guides, private chauffeured Mercedes-Benz VIP vehicles, skip-the-line admissions, domestic flights, and 24/7 concierge support.</p><section id="tours"><h2>Signature Private Turkey Itineraries</h2>${toursListHtml}</section><section id="destinations"><h2>Featured Turkey Destinations</h2><ul>${destinationsHtml}</ul></section><section id="experiences"><h2>Curated Private Experiences</h2><ul>${experiencesHtml}</ul></section><section id="tiers"><h2>Accommodation Tiers</h2><ul><li><strong>Classic Tier ($280–$380/day/person):</strong> Handpicked 4-star heritage boutique hotels.</li><li><strong>Comfort Tier ($420–$560/day/person):</strong> Superior boutique stays, luxury Cappadocia cave suites, and 5-star coastal rooms.</li><li><strong>Luxury Sultan Tier ($680–$1,100+/day/person):</strong> Iconic properties including Çırağan Palace Kempinski, Four Seasons Bosphorus, and Museum Hotel Relais &amp; Châteaux.</li></ul></section><section id="reviews"><h2>Verified Traveler Reviews</h2><blockquote>"${escapeHtml(topReview.reviewText)}" — ${escapeHtml(topReview.author)}, ${escapeHtml(topReview.location)} (5/5)</blockquote></section><section id="guide"><h2>Frequently Asked Questions</h2><dl>${faqsHtml}</dl></section><section id="contact-summary"><h2>Plan Your Private Turkey Journey</h2><p>Reach our Istanbul HQ (${escapeHtml(BUSINESS_INFO.headquarters.streetAddress)}, ${escapeHtml(BUSINESS_INFO.headquarters.addressLocality)}) or Cappadocia office (${escapeHtml(BUSINESS_INFO.cappadociaOffice)}) 24/7 via phone/WhatsApp <a href="${BUSINESS_INFO.telephoneHref}">${BUSINESS_INFO.telephoneDisplay}</a> or email <a href="mailto:${BUSINESS_INFO.email}">${BUSINESS_INFO.email}</a>.</p><form action="/api/inquiries" method="post" toolname="request_private_tour_quote" tooldescription="Request a bespoke private Turkey tour quotation from Signature Turkey Tours"><input name="fullName" type="text" placeholder="Full Name" required /><input name="email" type="email" placeholder="Email Address" required /><input name="tourName" type="text" value="10-Day Classic Signature Turkey Tour" /><button type="submit">Request Tailored Quote</button></form></section></main>${footer}`;

  const markdown = `# Signature Turkey Tours — Luxury & Bespoke Private Tours of Turkey

> ${BUSINESS_INFO.description}

**TÜRSAB Class A License**: #${BUSINESS_INFO.tursabLicense} | **Rating**: ${BUSINESS_INFO.ratingValue}/5.0 (${BUSINESS_INFO.reviewCount}+ verified travelers) | **Service**: 100% Private Tours

## Signature Private Itineraries
${tours
  .map(
    (t) =>
      `- **[${t.title}](${SITE_URL}/tours/${encodeURIComponent(t.id)})** (${t.durationDays} Days / ${t.durationNights} Nights) — ${t.destinations.join(", ")}. Classic: $${t.pricePerPersonUSD.classic} | Comfort: $${t.pricePerPersonUSD.comfort} | Luxury: $${t.pricePerPersonUSD.luxury} USD/person. ${t.tagline}`
  )
  .join("\n")}

## Key Destinations
${DESTINATIONS_SUMMARY.map((d) => `- **${d.name}** (${d.recommendedStay}): ${d.highlights}`).join("\n")}

## Signature Private Experiences
${experiences
  .slice(0, 6)
  .map((e) => `- **${e.title}** (${e.location}, ${e.duration}, $${e.priceUSD} USD): ${e.description}`)
  .join("\n")}

## Frequently Asked Questions
${FAQS_DATA.slice(0, 5)
  .map((f) => `### ${f.question}\n${f.answer}`)
  .join("\n\n")}

## Company, Legal & Contact
- **About Us**: ${SITE_URL}/about
- **Contact & Quote Request**: ${SITE_URL}/contact
- **Terms of Service**: ${SITE_URL}/terms
- **Privacy Policy**: ${SITE_URL}/privacy
- **Email**: ${BUSINESS_INFO.email}
- **Phone / 24/7 WhatsApp**: ${BUSINESS_INFO.telephoneDisplay}
- **Istanbul HQ**: ${BUSINESS_INFO.headquarters.streetAddress}, ${BUSINESS_INFO.headquarters.addressLocality}, ${BUSINESS_INFO.headquarters.postalCode}, Turkey
- **Cappadocia Office**: ${BUSINESS_INFO.cappadociaOffice}
- **Agent Discovery**: [llms.txt](${SITE_URL}/llms.txt) | [Sitemap](${SITE_URL}/sitemap.xml) | [MCP Server Card](${SITE_URL}/.well-known/mcp/server-card.json)
`;

  return {
    title,
    description,
    canonical,
    jsonLd: buildHomeJsonLd(tours),
    bodyHtml,
    markdown,
  };
}

/**
 * Inject route-specific head tags, JSON-LD, and server-rendered body into index.html
 */
/**
 * 404 page for any path that is not a real page. Served with HTTP 404 by
 * server.ts and, on static hosting, as dist/404.html via ErrorDocument.
 */
export function buildNotFoundPage(): RenderedPage {
  const { nav, footer } = buildNavFooterHtml();
  const title = "Page Not Found (404) | Signature Turkey Tours";
  const description =
    "The page you requested does not exist on Signature Turkey Tours. Browse our private Turkey tours or contact our concierge.";
  const bodyHtml = `${nav}<main><h1>Page Not Found</h1><p>Sorry, this page does not exist (HTTP 404). It may have been moved or the address may be mistyped.</p><ul><li><a href="/">Homepage</a></li><li><a href="/tours">Signature Private Tours</a></li><li><a href="/destinations">Destinations</a></li><li><a href="/contact">Contact our concierge</a></li><li><a href="/sitemap.xml">Sitemap</a></li></ul></main>${footer}`;
  const markdown = `# Page Not Found

This page does not exist on Signature Turkey Tours (HTTP 404).

- [Homepage](${SITE_URL}/)
- [Signature Private Tours](${SITE_URL}/tours)
- [Destinations](${SITE_URL}/destinations)
- [Contact](${SITE_URL}/contact)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;
  return {
    title,
    description,
    canonical: `${SITE_URL}/404`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description,
    },
    bodyHtml,
    markdown,
    statusCode: 404,
  };
}

export function injectPageIntoHtml(
  templateHtml: string,
  page: RenderedPage
): string {
  const safeTitle = escapeHtml(page.title);
  const safeDesc = escapeHtml(page.description);
  const safeCanonical = escapeHtml(page.canonical);
  const pageJsonLd = safeJsonLd(page.jsonLd);
  let jsonLdScript = `<script type="application/ld+json">${pageJsonLd}</script>`;
  // Add the full Organization unless the page already carries it (with its logo)
  if (!pageJsonLd.includes(`"contentUrl":"${LOGO_URL}"`)) {
    jsonLdScript += `\n    <script type="application/ld+json">${safeJsonLd({
      "@context": "https://schema.org",
      ...buildOrganizationJsonLd(),
    })}</script>`;
  }

  let html = templateHtml;

  // Replace <title>
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}" />`
  );

  // Replace canonical link
  if (/<link\s+rel="canonical"[^>]*>/i.test(html)) {
    html = html.replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    );
  } else {
    html = html.replace(
      "</head>",
      `    <link rel="canonical" href="${safeCanonical}" />\n  </head>`
    );
  }

  // Replace og:url / og:title / og:description
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}" />`
  );
  if (/<meta\s+property="og:url"[^>]*>/i.test(html)) {
    html = html.replace(
      /<meta\s+property="og:url"[^>]*>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    );
  }

  // A 404 page must not be indexed or claim a canonical URL
  if (page.statusCode === 404) {
    html = html.replace(
      /<link\s+rel="canonical"[^>]*>/i,
      `<meta name="robots" content="noindex" />`
    );
    html = html.replace(/\s*<meta\s+property="og:url"[^>]*>/i, "");
  }

  // Replace or inject JSON-LD
  if (html.includes("<!--JSON_LD_SLOT-->")) {
    html = html.replace("<!--JSON_LD_SLOT-->", jsonLdScript);
  } else {
    html = html.replace("</head>", `    ${jsonLdScript}\n  </head>`);
  }

  // Inject server-rendered semantic HTML inside #root
  if (html.includes('<div id="root"></div>')) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${page.bodyHtml}</div>`
    );
  } else if (html.includes("<!--SSR_OUTLET-->")) {
    html = html.replace("<!--SSR_OUTLET-->", page.bodyHtml);
  }

  return html;
}

/**
 * 19: SEP-1649 MCP Server Card (/.well-known/mcp/server-card.json)
 */
export const MCP_TOOLS = [
  {
    name: "search_tours",
    description:
      "Search Signature Turkey Tours private itineraries by destination, maximum duration in days, or accommodation tier.",
    inputSchema: {
      type: "object",
      properties: {
        destination: {
          type: "string",
          description:
            "Optional destination name to filter by (e.g. Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Bodrum, Göbeklitepe).",
        },
        maxDays: {
          type: "number",
          description: "Optional maximum tour duration in days.",
        },
        tier: {
          type: "string",
          enum: ["classic", "comfort", "luxury"],
          description: "Optional accommodation tier to highlight pricing for.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_tour_details",
    description:
      "Get the full day-by-day itinerary, inclusions, destinations, and tier pricing for a specific private Turkey tour.",
    inputSchema: {
      type: "object",
      properties: {
        tourId: {
          type: "string",
          description:
            "Tour slug/ID (e.g. 'classic-turkey-10-days') or partial tour title.",
        },
      },
      required: ["tourId"],
      additionalProperties: false,
    },
  },
  {
    name: "list_destinations",
    description:
      "List featured destinations in Turkey covered by Signature Turkey Tours with recommended stay durations and top sights.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "list_experiences",
    description:
      "List curated private Turkey experiences such as Cappadocia hot air balloon flights, Bosphorus yachts, and Ottoman hammams.",
    inputSchema: {
      type: "object",
      properties: {
        location: {
          type: "string",
          description: "Optional city/region filter (e.g. Istanbul, Cappadocia).",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "estimate_trip_price",
    description:
      "Calculate an instant USD price estimate for a bespoke private Turkey trip based on duration, group size, accommodation tier, and optional VIP add-ons.",
    inputSchema: {
      type: "object",
      properties: {
        durationDays: {
          type: "number",
          minimum: 2,
          maximum: 30,
          description: "Number of days in Turkey (2–30).",
        },
        travelersCount: {
          type: "number",
          minimum: 1,
          maximum: 20,
          description: "Total number of travelers (1–20).",
        },
        tier: {
          type: "string",
          enum: ["classic", "comfort", "luxury"],
          description: "Accommodation tier: classic, comfort, or luxury.",
        },
        balloonFlight: {
          type: "boolean",
          description: "Include Cappadocia sunrise deluxe hot air balloon flight.",
        },
        bosphorusYacht: {
          type: "boolean",
          description: "Include private sunset Bosphorus motor yacht charter.",
        },
      },
      required: ["durationDays", "travelersCount", "tier"],
      additionalProperties: false,
    },
  },
  {
    name: "get_travel_faqs",
    description:
      "Retrieve official Signature Turkey Tours FAQs covering visas, hotel tiers, Cappadocia balloon weather guarantees, guides, and logistics.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "Optional keyword or category filter.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "submit_booking_inquiry",
    description:
      "Submit a bespoke private Turkey tour inquiry to Signature Turkey Tours specialists for a formal quotation within 2 hours.",
    inputSchema: {
      type: "object",
      properties: {
        fullName: { type: "string", description: "Guest full name." },
        email: { type: "string", description: "Guest email address." },
        phoneOrWhatsApp: {
          type: "string",
          description: "Optional phone or WhatsApp number.",
        },
        tourName: {
          type: "string",
          description: "Preferred tour title or 'Custom Bespoke Itinerary'.",
        },
        travelDate: {
          type: "string",
          description: "Preferred arrival date (YYYY-MM-DD or month/year).",
        },
        travelersCount: {
          type: "number",
          minimum: 1,
          maximum: 30,
          description: "Number of travelers.",
        },
        accommodationTier: {
          type: "string",
          enum: ["classic", "comfort", "luxury"],
          description: "Preferred hotel tier.",
        },
        specialRequests: {
          type: "string",
          description: "Optional special requests, dietary needs, or notes.",
        },
      },
      required: ["fullName", "email"],
      additionalProperties: false,
    },
  },
];

export const MCP_RESOURCES = [
  {
    uri: "stt://llms.txt",
    name: "Signature Turkey Tours Overview (llms.txt)",
    description: "Structured overview of all tours, tiers, offices, and endpoints.",
    mimeType: "text/plain",
  },
  {
    uri: "stt://catalog/tours",
    name: "Private Turkey Tours Catalog",
    description: "JSON list of all Signature Turkey Tours packages.",
    mimeType: "application/json",
  },
  {
    uri: "stt://catalog/destinations",
    name: "Turkey Destinations Guide",
    description: "JSON overview of featured destinations across Turkey.",
    mimeType: "application/json",
  },
  {
    uri: "stt://company/info",
    name: "Company Licensing & Contact Information",
    description: "TÜRSAB #15764-A licensing, Istanbul HQ, Cappadocia office, and 24/7 contact channels.",
    mimeType: "application/json",
  },
];

export function buildMcpServerCard() {
  // On static hosting /api/mcp is not served; point MCP_ENDPOINT_URL at the
  // running Node server (e.g. a Cloud Run URL) when building for that host.
  const endpoint = (
    process.env.MCP_ENDPOINT_URL || `${SITE_URL}/api/mcp`
  ).replace(/\/+$/, "");
  return {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/v1.json",
    version: "1.0",
    protocolVersion: "2025-03-26",
    name: "signature-turkey-tours",
    description:
      "Official MCP server for Signature Turkey Tours (TÜRSAB #15764-A). Search private Turkey itineraries, destinations, experiences, FAQs, pricing estimates, and submit bespoke booking inquiries.",
    endpoint,
    serverInfo: {
      name: "signature-turkey-tours",
      title: "Signature Turkey Tours MCP Server",
      version: "1.0.0",
      description:
        "Official MCP server for Signature Turkey Tours (TÜRSAB #15764-A).",
      websiteUrl: SITE_URL,
    },
    transport: {
      type: "streamable-http",
      endpoint,
    },
    authentication: {
      required: false,
      schemes: [],
    },
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false },
      prompts: { listChanged: false },
    },
    tools: MCP_TOOLS,
    resources: MCP_RESOURCES,
    contact: {
      email: BUSINESS_INFO.email,
      telephone: BUSINESS_INFO.telephoneDisplay,
      url: `${SITE_URL}/contact`,
    },
  };
}

/**
 * Live JSON-RPC 2.0 MCP endpoint handler (/api/mcp)
 */
export async function handleMcpJsonRpc(
  body: unknown,
  ctx: {
    tours: TourPackage[];
    experiences: SignatureExperience[];
    createInquiry: (payload: Record<string, unknown>) => Promise<{ id: string }>;
  }
) {
  if (!body || typeof body !== "object") {
    return {
      jsonrpc: "2.0",
      id: null,
      error: { code: -32600, message: "Invalid JSON-RPC request" },
    };
  }

  const rpc = body as {
    jsonrpc?: string;
    id?: string | number | null;
    method?: string;
    params?: Record<string, unknown>;
  };

  const id = rpc.id ?? null;
  const method = typeof rpc.method === "string" ? rpc.method : "";
  const params =
    rpc.params && typeof rpc.params === "object" ? rpc.params : {};

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
        },
        serverInfo: {
          name: "signature-turkey-tours",
          version: "1.0.0",
        },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "resources/list") {
    return { jsonrpc: "2.0", id, result: { resources: MCP_RESOURCES } };
  }

  if (method === "resources/read") {
    const uri = typeof params.uri === "string" ? params.uri : "";
    if (uri === "stt://llms.txt") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: "text/plain",
              text: buildLlmsTxt(ctx.tours, ctx.experiences),
            },
          ],
        },
      };
    }
    if (uri === "stt://catalog/tours") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: "application/json",
              text: JSON.stringify(
                ctx.tours.map((t) => ({
                  id: t.id,
                  title: t.title,
                  durationDays: t.durationDays,
                  destinations: t.destinations,
                  tiers: {
                    classicUSD: t.pricePerPersonUSD.classic,
                    comfortUSD: t.pricePerPersonUSD.comfort,
                    luxuryUSD: t.pricePerPersonUSD.luxury,
                  },
                  url: `${SITE_URL}/tours/${encodeURIComponent(t.id)}`,
                }))
              ),
            },
          ],
        },
      };
    }
    if (uri === "stt://catalog/destinations") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: "application/json",
              text: JSON.stringify(DESTINATIONS_SUMMARY),
            },
          ],
        },
      };
    }
    if (uri === "stt://company/info") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          contents: [
            {
              uri,
              mimeType: "application/json",
              text: JSON.stringify(BUSINESS_INFO),
            },
          ],
        },
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32602, message: "Unknown resource URI" },
    };
  }

  if (method === "tools/call") {
    const toolName = typeof params.name === "string" ? params.name : "";
    const args =
      params.arguments && typeof params.arguments === "object"
        ? (params.arguments as Record<string, unknown>)
        : {};

    if (toolName === "search_tours") {
      const dest =
        typeof args.destination === "string"
          ? args.destination.trim().toLowerCase()
          : "";
      const maxDays =
        typeof args.maxDays === "number" && Number.isFinite(args.maxDays)
          ? args.maxDays
          : null;
      const tier =
        args.tier === "classic" ||
        args.tier === "comfort" ||
        args.tier === "luxury"
          ? args.tier
          : null;

      const filtered = ctx.tours.filter((t) => {
        const matchDest =
          !dest ||
          t.destinations.some((d) => d.toLowerCase().includes(dest)) ||
          t.title.toLowerCase().includes(dest);
        const matchDays = maxDays === null || t.durationDays <= maxDays;
        return matchDest && matchDays;
      });

      const payload = filtered.map((t) => ({
        id: t.id,
        title: t.title,
        tagline: t.tagline,
        durationDays: t.durationDays,
        destinations: t.destinations,
        priceUSD: tier
          ? t.pricePerPersonUSD[tier]
          : {
              classic: t.pricePerPersonUSD.classic,
              comfort: t.pricePerPersonUSD.comfort,
              luxury: t.pricePerPersonUSD.luxury,
            },
        url: `${SITE_URL}/tours/${encodeURIComponent(t.id)}`,
      }));

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
        },
      };
    }

    if (toolName === "get_tour_details") {
      const tourId =
        typeof args.tourId === "string" ? args.tourId.trim().toLowerCase() : "";
      const tour = ctx.tours.find(
        (t) =>
          t.id.toLowerCase() === tourId ||
          t.title.toLowerCase().includes(tourId)
      );
      if (!tour) {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [
              {
                type: "text",
                text: `No tour found matching '${tourId}'. Call search_tours to list available tour IDs.`,
              },
            ],
          },
        };
      }
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  id: tour.id,
                  title: tour.title,
                  tagline: tour.tagline,
                  durationDays: tour.durationDays,
                  durationNights: tour.durationNights,
                  destinations: tour.destinations,
                  highlights: tour.highlights,
                  included: tour.included,
                  pricePerPersonUSD: {
                    classic: tour.pricePerPersonUSD.classic,
                    comfort: tour.pricePerPersonUSD.comfort,
                    luxury: tour.pricePerPersonUSD.luxury,
                  },
                  itinerary: tour.itinerary.map((d) => ({
                    day: d.day,
                    location: d.location,
                    title: d.title,
                    description: d.description,
                  })),
                  url: `${SITE_URL}/tours/${encodeURIComponent(tour.id)}`,
                },
                null,
                2
              ),
            },
          ],
        },
      };
    }

    if (toolName === "list_destinations") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(DESTINATIONS_SUMMARY, null, 2),
            },
          ],
        },
      };
    }

    if (toolName === "list_experiences") {
      const loc =
        typeof args.location === "string"
          ? args.location.trim().toLowerCase()
          : "";
      const items = ctx.experiences
        .filter((e) => !loc || e.location.toLowerCase().includes(loc))
        .map((e) => ({
          id: e.id,
          title: e.title,
          location: e.location,
          duration: e.duration,
          priceUSD: e.priceUSD,
          description: e.description,
        }));
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
        },
      };
    }

    if (toolName === "estimate_trip_price") {
      const days = Math.min(
        30,
        Math.max(2, Number(args.durationDays) || 10)
      );
      const pax = Math.min(
        20,
        Math.max(1, Number(args.travelersCount) || 2)
      );
      const tier =
        args.tier === "classic" ||
        args.tier === "comfort" ||
        args.tier === "luxury"
          ? args.tier
          : "comfort";
      const rate = tier === "luxury" ? 680 : tier === "comfort" ? 450 : 320;
      const balloonAddon = args.balloonFlight ? 290 * pax : 0;
      const yachtAddon = args.bosphorusYacht ? 850 : 0;
      const totalUSD = days * pax * rate + balloonAddon + yachtAddon;
      const perPersonUSD = Math.round(totalUSD / pax);

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  durationDays: days,
                  travelersCount: pax,
                  tier,
                  perPersonUSD,
                  totalUSD,
                  depositRequired30PercentUSD: Math.round(totalUSD * 0.3),
                  currency: "USD",
                  notes:
                    "Includes private licensed historian guide, chauffeured Mercedes VIP vehicle, handpicked hotels, and skip-the-line museum entries.",
                },
                null,
                2
              ),
            },
          ],
        },
      };
    }

    if (toolName === "get_travel_faqs") {
      const topic =
        typeof args.topic === "string" ? args.topic.trim().toLowerCase() : "";
      const matches = FAQS_DATA.filter(
        (f) =>
          !topic ||
          f.category.toLowerCase().includes(topic) ||
          f.question.toLowerCase().includes(topic) ||
          f.answer.toLowerCase().includes(topic)
      );
      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(matches, null, 2) }],
        },
      };
    }

    if (toolName === "submit_booking_inquiry") {
      const fullName =
        typeof args.fullName === "string" ? args.fullName.trim().slice(0, 120) : "";
      const email =
        typeof args.email === "string" ? args.email.trim().slice(0, 160) : "";
      if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            isError: true,
            content: [
              {
                type: "text",
                text: "Both fullName and a valid email address are required.",
              },
            ],
          },
        };
      }
      const created = await ctx.createInquiry({
        fullName,
        email,
        phoneOrWhatsApp:
          typeof args.phoneOrWhatsApp === "string"
            ? args.phoneOrWhatsApp.trim().slice(0, 40)
            : "",
        tourName:
          typeof args.tourName === "string"
            ? args.tourName.trim().slice(0, 160)
            : "Custom Bespoke Itinerary",
        travelDate:
          typeof args.travelDate === "string"
            ? args.travelDate.trim().slice(0, 40)
            : "Flexible",
        travelersCount: Math.min(30, Math.max(1, Number(args.travelersCount) || 2)),
        accommodationTier:
          args.accommodationTier === "classic" ||
          args.accommodationTier === "comfort" ||
          args.accommodationTier === "luxury"
            ? args.accommodationTier
            : "comfort",
        specialRequests:
          typeof args.specialRequests === "string"
            ? args.specialRequests.trim().slice(0, 1000)
            : "",
      });

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [
            {
              type: "text",
              text: JSON.stringify(
                {
                  success: true,
                  referenceId: created.id,
                  message: `Inquiry #${created.id} received. A Signature Turkey Tours specialist will respond to ${email} within 2 hours.`,
                },
                null,
                2
              ),
            },
          ],
        },
      };
    }

    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32601, message: `Unknown tool: ${toolName}` },
    };
  }

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}
