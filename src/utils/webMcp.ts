import { TOURS_DATA } from '../data/toursData';
import { EXPERIENCES_DATA } from '../data/experiencesData';
import type { TourPackage } from '../types';

let registered = false;
let listenersAttached = false;

/**
 * Registers WebMCP tools with navigator.modelContext on page load so in-browser
 * AI agents can search private Turkey tours, inspect itineraries, estimate prices,
 * and submit booking inquiries directly.
 */
export function registerWebMcpTools(getTours?: () => TourPackage[]): void {
  if (registered) return;
  if (typeof navigator === 'undefined') return;

  const modelContext = navigator.modelContext;
  if (!modelContext || typeof modelContext.registerTool !== 'function') {
    if (!listenersAttached && typeof window !== 'undefined') {
      listenersAttached = true;
      const retry = () => registerWebMcpTools(getTours);
      window.addEventListener('DOMContentLoaded', retry, { once: true });
      window.addEventListener('load', retry, { once: true });
      // Agents and polyfills may install navigator.modelContext after load:
      // keep checking for a short while so the tools still get registered.
      let attempts = 0;
      const timer = window.setInterval(() => {
        attempts += 1;
        retry();
        if (registered || attempts >= 40) window.clearInterval(timer);
      }, 250);
    }
    return;
  }

  registered = true;

  const safeRegister = (
    tool: Parameters<NonNullable<typeof navigator.modelContext>['registerTool']>[0]
  ) => {
    try {
      modelContext.registerTool(tool);
    } catch {
      // Ignore duplicate or unsupported registration errors
    }
  };

  const resolveTours = (): TourPackage[] => {
    const dynamic = getTours?.();
    return dynamic && dynamic.length > 0 ? dynamic : TOURS_DATA;
  };

  safeRegister({
    name: 'search_turkey_tours',
    description:
      'Search Signature Turkey Tours 100% private itineraries by destination, maximum duration in days, or accommodation tier.',
    inputSchema: {
      type: 'object',
      properties: {
        destination: {
          type: 'string',
          description:
            'Optional destination filter (e.g. Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Bodrum, Göbeklitepe).',
        },
        maxDays: {
          type: 'number',
          description: 'Optional maximum trip duration in days.',
        },
        tier: {
          type: 'string',
          enum: ['classic', 'comfort', 'luxury'],
          description: 'Optional accommodation tier to highlight pricing for.',
        },
      },
      additionalProperties: false,
    },
    execute: async (args) => {
      const dest =
        typeof args.destination === 'string'
          ? args.destination.trim().toLowerCase()
          : '';
      const maxDays =
        typeof args.maxDays === 'number' && Number.isFinite(args.maxDays)
          ? args.maxDays
          : null;
      const tier =
        args.tier === 'classic' ||
        args.tier === 'comfort' ||
        args.tier === 'luxury'
          ? args.tier
          : null;

      const results = resolveTours()
        .filter((t) => {
          const matchDest =
            !dest ||
            t.destinations.some((d) => d.toLowerCase().includes(dest)) ||
            t.title.toLowerCase().includes(dest);
          const matchDays = maxDays === null || t.durationDays <= maxDays;
          return matchDest && matchDays;
        })
        .map((t) => ({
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
          url: `${window.location.origin}/tours/${encodeURIComponent(t.id)}`,
        }));

      return { count: results.length, tours: results };
    },
  });

  safeRegister({
    name: 'get_tour_details',
    description:
      'Get the full day-by-day itinerary, highlights, inclusions, and tier pricing for a specific private Turkey tour.',
    inputSchema: {
      type: 'object',
      properties: {
        tourId: {
          type: 'string',
          description: 'Tour ID/slug or partial title of the tour.',
        },
      },
      required: ['tourId'],
      additionalProperties: false,
    },
    execute: async (args) => {
      const query =
        typeof args.tourId === 'string' ? args.tourId.trim().toLowerCase() : '';
      const tour = resolveTours().find(
        (t) =>
          t.id.toLowerCase() === query ||
          t.title.toLowerCase().includes(query)
      );
      if (!tour) {
        return {
          found: false,
          message: `No tour matched '${query}'. Use search_turkey_tours to list valid tour IDs.`,
        };
      }
      return {
        found: true,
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
      };
    },
  });

  safeRegister({
    name: 'calculate_private_trip_estimate',
    description:
      'Calculate estimated USD pricing for a custom private Turkey itinerary based on duration, travelers, hotel tier, and optional VIP add-ons.',
    inputSchema: {
      type: 'object',
      properties: {
        durationDays: {
          type: 'number',
          minimum: 2,
          maximum: 30,
          description: 'Duration in days (2-30).',
        },
        travelersCount: {
          type: 'number',
          minimum: 1,
          maximum: 20,
          description: 'Number of travelers (1-20).',
        },
        tier: {
          type: 'string',
          enum: ['classic', 'comfort', 'luxury'],
          description: 'Accommodation tier.',
        },
        balloonFlight: {
          type: 'boolean',
          description: 'Include Cappadocia sunrise balloon flight.',
        },
        bosphorusYacht: {
          type: 'boolean',
          description: 'Include private sunset Bosphorus yacht cruise.',
        },
      },
      required: ['durationDays', 'travelersCount', 'tier'],
      additionalProperties: false,
    },
    execute: async (args) => {
      const days = Math.min(30, Math.max(2, Number(args.durationDays) || 10));
      const pax = Math.min(20, Math.max(1, Number(args.travelersCount) || 2));
      const tier =
        args.tier === 'classic' ||
        args.tier === 'comfort' ||
        args.tier === 'luxury'
          ? args.tier
          : 'comfort';
      const rate = tier === 'luxury' ? 680 : tier === 'comfort' ? 450 : 320;
      const totalUSD =
        days * pax * rate +
        (args.balloonFlight ? 290 * pax : 0) +
        (args.bosphorusYacht ? 850 : 0);

      return {
        durationDays: days,
        travelersCount: pax,
        tier,
        perPersonUSD: Math.round(totalUSD / pax),
        totalUSD,
        depositRequiredUSD: Math.round(totalUSD * 0.3),
        currency: 'USD',
        availableExperiences: EXPERIENCES_DATA.slice(0, 5).map((e) => ({
          title: e.title,
          location: e.location,
          priceUSD: e.priceUSD,
        })),
      };
    },
  });

  safeRegister({
    name: 'submit_booking_inquiry',
    description:
      'Submit a private Turkey tour booking inquiry to Signature Turkey Tours specialists for a tailored quotation within 2 hours.',
    inputSchema: {
      type: 'object',
      properties: {
        fullName: { type: 'string', description: 'Guest full name.' },
        email: { type: 'string', description: 'Guest email address.' },
        phoneOrWhatsApp: {
          type: 'string',
          description: 'Optional phone or WhatsApp number.',
        },
        tourName: {
          type: 'string',
          description: 'Tour name or Custom Bespoke Itinerary.',
        },
        travelDate: { type: 'string', description: 'Estimated arrival date.' },
        travelersCount: { type: 'number', description: 'Number of travelers.' },
        accommodationTier: {
          type: 'string',
          enum: ['classic', 'comfort', 'luxury'],
          description: 'Preferred accommodation tier.',
        },
        specialRequests: {
          type: 'string',
          description: 'Optional requests or preferences.',
        },
      },
      required: ['fullName', 'email'],
      additionalProperties: false,
    },
    execute: async (args) => {
      const fullName =
        typeof args.fullName === 'string' ? args.fullName.trim() : '';
      const email = typeof args.email === 'string' ? args.email.trim() : '';
      if (!fullName || !email || !email.includes('@')) {
        return {
          success: false,
          error: 'Valid fullName and email are required.',
        };
      }
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phoneOrWhatsApp: args.phoneOrWhatsApp || '',
          tourName: args.tourName || 'Custom Bespoke Itinerary',
          travelDate: args.travelDate || 'Flexible',
          travelersCount: Number(args.travelersCount) || 2,
          accommodationTier: args.accommodationTier || 'comfort',
          specialRequests: args.specialRequests || '',
        }),
      });
      return res.json();
    },
  });
}
