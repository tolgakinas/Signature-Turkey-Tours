export type AppRoute =
  | { page: 'home' }
  | { page: 'tours'; tourId?: string }
  | { page: 'destinations' }
  | { page: 'map' }
  | { page: 'balloons' }
  | { page: 'tiers' }
  | { page: 'experiences' }
  | { page: 'reviews' }
  | { page: 'guide' }
  | { page: 'custom-planner' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'terms' }
  | { page: 'privacy' }
  | { page: 'not-found' };

export const PAGE_METADATA: Record<
  AppRoute['page'],
  { title: string; breadcrumb: string; path: string }
> = {
  home: {
    title: 'Signature Turkey Tours | Luxury Private Tours of Turkey',
    breadcrumb: 'Home',
    path: '/',
  },
  tours: {
    title: 'Signature Private Turkey Tours & Itineraries | Signature Turkey Tours',
    breadcrumb: 'Signature Tours',
    path: '/tours',
  },
  destinations: {
    title: 'Featured Turkey Destinations | Signature Turkey Tours',
    breadcrumb: 'Destinations',
    path: '/destinations',
  },
  map: {
    title: 'Interactive Turkey Route Map | Signature Turkey Tours',
    breadcrumb: 'Interactive Map',
    path: '/map',
  },
  balloons: {
    title: 'Cappadocia Sunrise Hot Air Balloon Guide | Signature Turkey Tours',
    breadcrumb: 'Hot Air Balloons',
    path: '/balloons',
  },
  tiers: {
    title: 'Classic, Comfort & Luxury Hotel Tiers | Signature Turkey Tours',
    breadcrumb: 'Hotel Tiers',
    path: '/tiers',
  },
  experiences: {
    title: 'Curated Private Turkey Experiences | Signature Turkey Tours',
    breadcrumb: 'Experiences',
    path: '/experiences',
  },
  reviews: {
    title: 'Verified Traveler Reviews (5.0/5.0) | Signature Turkey Tours',
    breadcrumb: 'Reviews',
    path: '/reviews',
  },
  guide: {
    title: 'Turkey Private Travel Guide & FAQs | Signature Turkey Tours',
    breadcrumb: 'Travel Guide',
    path: '/guide',
  },
  'custom-planner': {
    title: 'AI Custom Turkey Itinerary Builder | Signature Turkey Tours',
    breadcrumb: 'Custom Trip Planner',
    path: '/custom-planner',
  },
  about: {
    title: 'About Us | Signature Turkey Tours — TÜRSAB #15764-A',
    breadcrumb: 'About Us',
    path: '/about',
  },
  contact: {
    title: 'Contact & 24/7 Concierge | Signature Turkey Tours',
    breadcrumb: 'Contact',
    path: '/contact',
  },
  terms: {
    title: 'Terms of Service & Booking Policy | Signature Turkey Tours',
    breadcrumb: 'Terms of Service',
    path: '/terms',
  },
  privacy: {
    title: 'Privacy Policy | Signature Turkey Tours',
    breadcrumb: 'Privacy Policy',
    path: '/privacy',
  },
  'not-found': {
    title: 'Page Not Found (404) | Signature Turkey Tours',
    breadcrumb: 'Page Not Found',
    path: '/404',
  },
};

export function parsePathname(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase() || '/';

  if (clean === '/' || clean === '/index.html') return { page: 'home' };
  if (clean === '/tours') return { page: 'tours' };

  const tourMatch = pathname.replace(/\/+$/, '').match(/^\/tours\/([^/]+)$/i);
  if (tourMatch) {
    return { page: 'tours', tourId: decodeURIComponent(tourMatch[1]) };
  }

  if (clean === '/destinations') return { page: 'destinations' };
  if (clean === '/map' || clean === '/routes-map') return { page: 'map' };
  if (clean === '/balloons') return { page: 'balloons' };
  if (clean === '/tiers') return { page: 'tiers' };
  if (clean === '/experiences') return { page: 'experiences' };
  if (clean === '/reviews') return { page: 'reviews' };
  if (clean === '/guide' || clean === '/faq') return { page: 'guide' };
  if (clean === '/custom-planner' || clean === '/planner') {
    return { page: 'custom-planner' };
  }
  if (clean === '/about') return { page: 'about' };
  if (clean === '/contact') return { page: 'contact' };
  if (clean === '/terms') return { page: 'terms' };
  if (clean === '/privacy') return { page: 'privacy' };
  if (clean === '/404' || clean === '/404.html') return { page: 'not-found' };

  return { page: 'not-found' };
}
