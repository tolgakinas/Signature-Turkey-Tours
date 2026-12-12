import React, { useState, useEffect, useCallback } from 'react';
import {
  Compass,
  Sparkles,
  MapPin,
  Phone,
  Star,
  ArrowRight,
  Map,
  Wind,
  Building2,
  BookOpen,
  Award,
  SlidersHorizontal,
} from 'lucide-react';
import {
  TourPackage,
  CurrencyCode,
  AccommodationTierType,
  AICustomItineraryResult,
  SignatureExperience,
} from './types';
import {
  getInitialTours,
  getInitialExperiences,
  fetchToursFromApi,
  fetchExperiencesFromApi,
} from './utils/toursStorage';
import { AppRoute, PAGE_METADATA, parsePathname } from './utils/routes';

// Components
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustStatsBanner } from './components/TrustStatsBanner';
import { TourCard } from './components/TourCard';
import { TourDetailModal } from './components/TourDetailModal';
import { CustomItineraryBuilder } from './components/CustomItineraryBuilder';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { InteractiveTurkeyMap } from './components/InteractiveTurkeyMap';
import { BalloonGuideSection } from './components/BalloonGuideSection';
import { AccommodationTiersSection } from './components/AccommodationTiersSection';
import { DestinationsGrid } from './components/DestinationsGrid';
import { ExperiencesSection } from './components/ExperiencesSection';
import { ReviewsSection } from './components/ReviewsSection';
import { TravelGuideFaq } from './components/TravelGuideFaq';
import { BookingInquiryModal } from './components/BookingInquiryModal';
import { AIConciergeModal } from './components/AIConciergeModal';
import { Footer } from './components/Footer';
import { AdminLayout } from './components/admin/AdminLayout';
import { TravelerDashboard } from './components/TravelerDashboard';
import { InfoPageView } from './components/InfoPages';
import { PageHeader } from './components/PageHeader';

const DIRECTORY_CARDS = [
  {
    path: '/destinations',
    eyebrow: '7 Iconic Regions',
    title: 'Featured Destinations',
    description:
      'Explore Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, Turquoise Coast & Göbeklitepe.',
    icon: MapPin,
  },
  {
    path: '/map',
    eyebrow: 'Visual Planning',
    title: 'Interactive Turkey Map',
    description:
      'Trace flight corridors, coastal cruising routes, and cultural circuits across Anatolia.',
    icon: Map,
  },
  {
    path: '/balloons',
    eyebrow: 'Weather Guarantee',
    title: 'Cappadocia Hot Air Balloons',
    description:
      'Compare Deluxe vs. Private dawn flights, safety standards, and 100% weather refund terms.',
    icon: Wind,
  },
  {
    path: '/tiers',
    eyebrow: '3 Curated Levels',
    title: 'Hotel & Cave Suite Tiers',
    description:
      'Compare Classic 4★ Heritage, Comfort Cave Suites, and Luxury Sultan Bosphorus Palaces.',
    icon: Building2,
  },
  {
    path: '/experiences',
    eyebrow: 'VIP Add-Ons',
    title: 'Signature Experiences',
    description:
      'Private sunset Bosphorus yachts, culinary masterclasses, Ottoman hammams & helicopter flights.',
    icon: Compass,
  },
  {
    path: '/reviews',
    eyebrow: '5.0 / 5.0 Verified',
    title: 'Guest Stories & Reviews',
    description:
      'Read verified feedback from 450+ private travelers from the US, UK, Canada & Australia.',
    icon: Star,
  },
  {
    path: '/guide',
    eyebrow: 'Essential Logistics',
    title: 'Travel Guide & FAQs',
    description:
      'Visa requirements, best seasons, tipping etiquette, packing lists & domestic flight advice.',
    icon: BookOpen,
  },
  {
    path: '/custom-planner',
    eyebrow: 'Bespoke Design',
    title: 'AI Custom Trip Planner',
    description:
      'Generate a personalized day-by-day private Turkey itinerary with instant USD/EUR/GBP pricing.',
    icon: Sparkles,
  },
];

export function App() {
  // View Router State: 'public' | 'admin'
  const [currentView, setCurrentView] = useState<'public' | 'admin'>(() => {
    return window.location.hash === '#admin' ? 'admin' : 'public';
  });

  // Multi-page route state
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathname(window.location.pathname)
  );

  // Dynamic Tours & Experiences State (Synced with Admin + Server API)
  const [tours, setTours] = useState<TourPackage[]>(() => getInitialTours());
  const [experiences, setExperiences] = useState<SignatureExperience[]>(() =>
    getInitialExperiences()
  );

  // Currency State
  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>('USD');

  // Filter States for /tours
  const [selectedDestFilter, setSelectedDestFilter] = useState<string>('All');
  const [selectedDurationFilter, setSelectedDurationFilter] = useState<string>('All');

  // Modal States
  const [activeTourDetail, setActiveTourDetail] = useState<TourPackage | null>(null);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [conciergeModalOpen, setConciergeModalOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  // Inquiry pre-fill data
  const [inquiryTourTitle, setInquiryTourTitle] = useState<string | undefined>(undefined);
  const [inquiryTier, setInquiryTier] = useState<AccommodationTierType>('comfort');
  const [inquiryTravelers, setInquiryTravelers] = useState<number>(2);
  const [inquiryCustomDetails, setInquiryCustomDetails] = useState<string>('');

  // Client-side navigation helper
  const navigate = useCallback((path: string, options?: { skipScroll?: boolean }) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== cleanPath) {
      window.history.pushState({}, '', cleanPath);
    }
    const nextRoute = parsePathname(cleanPath);
    setRoute(nextRoute);
    if (nextRoute.page !== 'tours' || !nextRoute.tourId) {
      setActiveTourDetail(null);
    }
    if (!options?.skipScroll) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Hash-based Admin switch
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setCurrentView('admin');
      } else if (currentView === 'admin' && window.location.hash !== '#admin') {
        setCurrentView('public');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentView]);

  // Browser Back / Forward sync
  useEffect(() => {
    const handlePopState = () => {
      setRoute(parsePathname(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Sync document.title and deep-linked /tours/:id modal with route & tours
  useEffect(() => {
    if (route.page === 'tours' && route.tourId) {
      const found = tours.find((t) => t.id === route.tourId);
      if (found) {
        setActiveTourDetail(found);
        document.title = `${found.title} | Signature Turkey Tours`;
        return;
      }
    } else {
      setActiveTourDetail(null);
    }
    document.title = PAGE_METADATA[route.page].title;
  }, [route, tours]);

  // Initial fetch from backend API
  useEffect(() => {
    const loadServerData = async () => {
      try {
        const [apiTours, apiExperiences] = await Promise.all([
          fetchToursFromApi(),
          fetchExperiencesFromApi(),
        ]);
        if (apiTours && apiTours.length > 0) setTours(apiTours);
        if (apiExperiences && apiExperiences.length > 0) setExperiences(apiExperiences);
      } catch (err) {
        console.warn('Using cached local data:', err);
      }
    };
    loadServerData();
  }, []);

  const handleSwitchToAdmin = () => {
    window.location.hash = '#admin';
    setCurrentView('admin');
  };

  const handleSwitchToPublic = () => {
    window.location.hash = '';
    setCurrentView('public');
  };

  // If Admin View is active, render the dedicated bright Admin Portal & Dashboard
  if (currentView === 'admin') {
    return (
      <AdminLayout
        onBackToSite={handleSwitchToPublic}
        tours={tours}
        experiences={experiences}
        onToursUpdated={(newTours) => setTours(newTours)}
        onExperiencesUpdated={(newExps) => setExperiences(newExps)}
        onOpenPublicTour={(tourId) => {
          handleSwitchToPublic();
          navigate(`/tours/${encodeURIComponent(tourId)}`);
        }}
      />
    );
  }

  // Open Tour Detail & update URL to /tours/:id
  const handleSelectTour = (tour: TourPackage) => {
    setActiveTourDetail(tour);
    const targetPath = `/tours/${encodeURIComponent(tour.id)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute({ page: 'tours', tourId: tour.id });
  };

  // Close Tour Detail & restore /tours URL
  const handleCloseTourDetail = () => {
    setActiveTourDetail(null);
    if (route.page === 'tours' && route.tourId) {
      window.history.pushState({}, '', '/tours');
      setRoute({ page: 'tours' });
    }
  };

  // Handle Quick Filter from Hero -> navigate to /tours
  const handleQuickFilter = (dest: string, duration: string) => {
    setSelectedDestFilter(dest);
    setSelectedDurationFilter(duration);
    navigate('/tours');
  };

  // Filter Logic for /tours
  const filteredTours = tours.filter((tour) => {
    if (selectedDestFilter !== 'All') {
      const matchDest = tour.destinations.some((d) =>
        d.toLowerCase().includes(selectedDestFilter.toLowerCase())
      );
      if (!matchDest) return false;
    }

    if (selectedDurationFilter === '3-5') {
      if (tour.durationDays > 5) return false;
    } else if (selectedDurationFilter === '7-10') {
      if (tour.durationDays < 7 || tour.durationDays > 10) return false;
    } else if (selectedDurationFilter === '12-21') {
      if (tour.durationDays < 11) return false;
    }

    return true;
  });

  // Open Inquiry with specific tour
  const handleOpenInquiryForTour = (tour: TourPackage) => {
    setInquiryTourTitle(tour.title);
    setInquiryTier('comfort');
    setInquiryTravelers(2);
    setInquiryCustomDetails('');
    setInquiryModalOpen(true);
  };

  // Open Inquiry with specific custom AI plan
  const handleOpenInquiryWithCustomPlan = (
    customPlan: AICustomItineraryResult,
    tier: AccommodationTierType,
    travelers: number
  ) => {
    setInquiryTourTitle(`Custom AI Proposal: ${customPlan.tourTitle}`);
    setInquiryTier(tier);
    setInquiryTravelers(travelers);
    setInquiryCustomDetails(
      `AI Generated Route: ${customPlan.summary} (${customPlan.recommendedMonths})\nKey inclusions: ${customPlan.highlightExperiences.join(', ')}`
    );
    setInquiryModalOpen(true);
  };

  // Add experience to inquiry
  const handleAddExperienceToInquiry = (exp: SignatureExperience) => {
    setInquiryTourTitle(`Custom Request with Experience: ${exp.title}`);
    setInquiryTier('comfort');
    setInquiryTravelers(2);
    setInquiryCustomDetails(
      `Requested Signature Add-on: ${exp.title} (${exp.location}) - ${exp.duration}`
    );
    setInquiryModalOpen(true);
  };

  const renderPageContent = () => {
    switch (route.page) {
      case 'about':
      case 'contact':
      case 'terms':
      case 'privacy':
        return (
          <InfoPageView
            page={route.page}
            onNavigateHome={() => navigate('/')}
            onNavigatePage={(p) => navigate(`/${p}`)}
          />
        );

      case 'tours':
        return (
          <main className="flex-1">
            <PageHeader
              badge="100% Private Itineraries"
              title="Signature Private Turkey Tours"
              subtitle="Every itinerary is reserved exclusively for your party with a dedicated Ministry-licensed scholar historian guide, VIP Mercedes-Benz transport, handpicked boutique hotels, and domestic flights."
              breadcrumb="Signature Tours"
              onNavigate={navigate}
            />

            <section className="py-12 md:py-16 bg-stone-50 dark:bg-[#0A0E14] text-stone-900 dark:text-[#FDFCF8]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
                {/* Filter Bar */}
                <div className="bg-white dark:bg-[#161C24] border border-stone-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
                  {/* Destination Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mr-1 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600 dark:text-[#D4AF37]" />
                      Region:
                    </span>
                    {[
                      { label: `All (${tours.length})`, value: 'All' },
                      { label: 'Istanbul', value: 'Istanbul' },
                      { label: 'Cappadocia', value: 'Cappadocia' },
                      { label: 'Ephesus', value: 'Ephesus' },
                      { label: 'Turquoise Coast', value: 'Turquoise Coast' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setSelectedDestFilter(opt.value);
                          if (opt.value === 'All') setSelectedDurationFilter('All');
                        }}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          selectedDestFilter === opt.value
                            ? 'bg-amber-500 dark:bg-[#D4AF37] text-stone-900 dark:text-[#0A0E14] shadow-md'
                            : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-white/10 hover:border-amber-500/40'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Duration Filter Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mr-1">
                      Duration:
                    </span>
                    {[
                      { label: 'Any Length', value: 'All' },
                      { label: '3–5 Days', value: '3-5' },
                      { label: '7–10 Days', value: '7-10' },
                      { label: '12–21 Days', value: '12-21' },
                    ].map((dur) => (
                      <button
                        key={dur.value}
                        type="button"
                        onClick={() => setSelectedDurationFilter(dur.value)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          selectedDurationFilter === dur.value
                            ? 'bg-stone-900 dark:bg-white text-white dark:text-stone-950'
                            : 'bg-stone-100 dark:bg-stone-900 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-white/10 hover:border-amber-500/40'
                        }`}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tours Grid */}
                {filteredTours.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                    {filteredTours.map((tour) => (
                      <TourCard
                        key={tour.id}
                        tour={tour}
                        activeCurrency={activeCurrency}
                        onSelectTour={handleSelectTour}
                        onQuickInquiry={handleOpenInquiryForTour}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-[#161C24] border border-stone-200 dark:border-white/10 rounded-3xl p-10 text-center space-y-4">
                    <h2 className="text-xl font-bold font-serif-luxury text-stone-900 dark:text-white">
                      No pre-set itinerary matches this exact filter
                    </h2>
                    <p className="text-sm text-stone-500 dark:text-stone-400 max-w-md mx-auto">
                      Reset filters to view all signature itineraries or design a 100% custom route in our AI Trip Planner.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDestFilter('All');
                          setSelectedDurationFilter('All');
                        }}
                        className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-white text-white dark:text-stone-950 text-xs font-bold cursor-pointer"
                      >
                        Show All {tours.length} Tours
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/custom-planner')}
                        className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold cursor-pointer"
                      >
                        Build Custom Route
                      </button>
                    </div>
                  </div>
                )}

                {/* Bespoke Flexibility CTA */}
                <div className="bg-white dark:bg-[#161C24] text-stone-900 dark:text-white p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-white/10 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                  <div>
                    <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-600/30 text-amber-700 dark:text-[#D4AF37] text-xs font-extrabold uppercase tracking-wider">
                      Bespoke Flexibility
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold font-serif-luxury text-stone-900 dark:text-white mt-2">
                      Want to modify any route, add days, or swap destinations?
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 max-w-xl font-light">
                      Every tour can be customized 100% to your schedule, pace, family needs, dietary preferences, or honeymoon requests.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate('/custom-planner')}
                    className="px-6 py-3.5 rounded-xl bg-amber-500 dark:bg-[#D4AF37] hover:bg-[#c49f2e] text-stone-900 dark:text-[#0A0E14] font-bold text-xs sm:text-sm shadow-lg transition-all shrink-0 flex items-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Customize Itinerary with AI</span>
                  </button>
                </div>
              </div>
            </section>
          </main>
        );

      case 'destinations':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Across Anatolia & The Riviera"
              title="Featured Turkey Destinations"
              subtitle="Discover imperial Istanbul, lunar Cappadocia, Greco-Roman Ephesus, white Pamukkale travertines, the Turquoise Coast, and 12,000-year-old Göbeklitepe."
              breadcrumb="Destinations"
              onNavigate={navigate}
            />
            <DestinationsGrid
              onFilterByDestination={(destName) => {
                setSelectedDestFilter(destName);
                setSelectedDurationFilter('All');
                navigate('/tours');
              }}
            />
          </main>
        );

      case 'map':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Interactive Route Explorer"
              title="Interactive Turkey Route Map"
              subtitle="Click any region to explore flight connections, recommended stay durations, and tailored private tours linking Europe, Anatolia, and the Mediterranean."
              breadcrumb="Interactive Map"
              onNavigate={navigate}
            />
            <InteractiveTurkeyMap
              onSelectDestination={(destName) => {
                setSelectedDestFilter(destName);
                setSelectedDurationFilter('All');
                navigate('/tours');
              }}
              onOpenInquiryForTour={(tourTitle) => {
                setInquiryTourTitle(tourTitle);
                setInquiryModalOpen(true);
              }}
            />
          </main>
        );

      case 'balloons':
        return (
          <main className="flex-1">
            <PageHeader
              badge="SHGM Regulated • 100% Weather Guarantee"
              title="Cappadocia Sunrise Hot Air Balloons"
              subtitle="Drift above Göreme's fairy chimneys at dawn with Cappadocia's most experienced chief pilots, deluxe small baskets, champagne toast, and full weather refund protection."
              breadcrumb="Hot Air Balloons"
              onNavigate={navigate}
            />
            <BalloonGuideSection
              activeCurrency={activeCurrency}
              onOpenInquiry={(title) => {
                setInquiryTourTitle(title || 'Cappadocia Sunrise Balloon Flight');
                setInquiryModalOpen(true);
              }}
            />
          </main>
        );

      case 'tiers':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Handpicked Boutique & Palace Stays"
              title="Classic, Comfort & Luxury Hotel Tiers"
              subtitle="Select your preferred level of hospitality across Turkey—from authentic Ottoman mansions and luxury carved cave suites to iconic Bosphorus palaces."
              breadcrumb="Hotel Tiers"
              onNavigate={navigate}
            />
            <AccommodationTiersSection />
            <section className="py-12 px-4 sm:px-6 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800">
              <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold font-serif-luxury text-stone-900 dark:text-white">
                    Ready to pair your hotel tier with a private itinerary?
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
                    Compare instant per-person pricing across all three tiers on every signature tour.
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href="/tours"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/tours');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-md transition-all"
                  >
                    Browse Signature Tours
                  </a>
                  <a
                    href="/custom-planner"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/custom-planner');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-stone-900 dark:bg-stone-800 text-white font-bold text-xs hover:bg-stone-800 dark:hover:bg-stone-700 transition-all"
                  >
                    Custom Trip Planner
                  </a>
                </div>
              </div>
            </section>
          </main>
        );

      case 'experiences':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Curated Insider Access"
              title="Signature Private Turkey Experiences"
              subtitle="Elevate your itinerary with private Bosphorus sunset yachts, behind-the-scenes culinary ateliers, traditional royal hammams, and bespoke coastal charters."
              breadcrumb="Experiences"
              onNavigate={navigate}
            />
            <ExperiencesSection
              activeCurrency={activeCurrency}
              onAddExperienceToInquiry={handleAddExperienceToInquiry}
              experiences={experiences}
            />
          </main>
        );

      case 'reviews':
        return (
          <main className="flex-1">
            <PageHeader
              badge="5.0 / 5.0 Across 450+ Private Journeys"
              title="Verified Traveler Reviews"
              subtitle="Read unedited stories from couples, families, and solo connoisseurs who explored Turkey with our private historian guides and 24/7 concierge team."
              breadcrumb="Reviews"
              onNavigate={navigate}
            />
            <ReviewsSection />
          </main>
        );

      case 'guide':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Insider Preparation"
              title="Turkey Private Travel Guide & FAQs"
              subtitle="Everything you need to know before departure—seasons, e-Visas, domestic flights, dress codes, tipping etiquette, and safety standards."
              breadcrumb="Travel Guide"
              onNavigate={navigate}
            />
            <TravelGuideFaq />
          </main>
        );

      case 'custom-planner':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Tailor-Made In Seconds"
              title="AI Custom Turkey Itinerary Builder"
              subtitle="Choose your preferred destinations, duration, hotel tier, and pace to receive a personalized day-by-day private route and transparent quotation."
              breadcrumb="Custom Trip Planner"
              onNavigate={navigate}
            />
            <CustomItineraryBuilder
              activeCurrency={activeCurrency}
              onOpenInquiryWithCustomPlan={handleOpenInquiryWithCustomPlan}
            />
          </main>
        );

      case 'not-found':
        return (
          <main className="flex-1">
            <PageHeader
              badge="Error 404"
              title="Page Not Found"
              subtitle="Sorry, this page does not exist. It may have been moved or the address may be mistyped."
              breadcrumb="Page Not Found"
              onNavigate={navigate}
            />
            <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 flex flex-wrap gap-4">
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 rounded-full bg-amber-700 text-white font-bold hover:bg-amber-800 transition-colors"
              >
                Back to Homepage
              </button>
              <button
                onClick={() => navigate('/tours')}
                className="px-6 py-3 rounded-full border border-stone-300 dark:border-stone-700 font-bold hover:border-amber-700 transition-colors"
              >
                Browse Private Tours
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="px-6 py-3 rounded-full border border-stone-300 dark:border-stone-700 font-bold hover:border-amber-700 transition-colors"
              >
                Contact Our Concierge
              </button>
            </section>
          </main>
        );

      case 'home':
      default:
        return (
          <main className="flex-1">
            <HeroSection
              activeCurrency={activeCurrency}
              onOpenCustomPlanner={() => navigate('/custom-planner')}
              onOpenInquiryModal={(tourTitle) => {
                setInquiryTourTitle(tourTitle);
                setInquiryModalOpen(true);
              }}
              onQuickFilter={handleQuickFilter}
              onExploreTours={() => navigate('/tours')}
            />

            {/* TÜRSAB License & Trust Stats Bar */}
            <TrustStatsBanner />

            {/* WHY CHOOSE US - UNIQUE VALUE PROPOSITIONS & GUARANTEES */}
            <WhyChooseUsSection
              onOpenInquiry={() => {
                setInquiryTourTitle('Custom Bespoke Private Journey Proposal');
                setInquiryModalOpen(true);
              }}
              onOpenCustomPlanner={() => navigate('/custom-planner')}
            />

            {/* FEATURED SIGNATURE TOURS PREVIEW (Top 4 linking to /tours) */}
            <section className="py-16 md:py-24 bg-stone-50 dark:bg-[#0A0E14] text-stone-900 dark:text-[#FDFCF8]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-600/30 text-amber-700 dark:text-[#D4AF37] text-xs font-extrabold uppercase tracking-wider mb-3">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>100% Private Itineraries</span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
                      Featured Signature Turkey Tours
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-light mt-1 max-w-2xl">
                      Start with our most requested private circuits—each fully customizable with scholar historian guides, VIP Mercedes transfers, and boutique cave suites.
                    </p>
                  </div>

                  <a
                    href="/tours"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/tours');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 dark:bg-[#D4AF37] hover:bg-amber-400 text-stone-950 font-bold text-xs sm:text-sm shadow-md transition-all shrink-0"
                  >
                    <span>View All {tours.length} Signature Tours</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {tours.slice(0, 4).map((tour) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
                      activeCurrency={activeCurrency}
                      onSelectTour={handleSelectTour}
                      onQuickInquiry={handleOpenInquiryForTour}
                    />
                  ))}
                </div>
              </div>
            </section>

            {/* EXPLORE DEDICATED PAGES DIRECTORY */}
            <section className="py-16 md:py-24 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400 mb-2">
                      <Award className="w-4 h-4" />
                      <span>Plan Every Detail</span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
                      Explore Our Dedicated Turkey Guides
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-light mt-1 max-w-2xl">
                      Jump straight into our interactive map, Cappadocia balloon guide, hotel tiers, private experiences, verified reviews, or bespoke AI planner.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {DIRECTORY_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <a
                        key={card.path}
                        href={card.path}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                            e.preventDefault();
                            navigate(card.path);
                          }
                        }}
                        className="group bg-stone-50 dark:bg-stone-900/70 hover:bg-amber-50/60 dark:hover:bg-stone-900 border border-stone-200 dark:border-stone-800 hover:border-amber-500/50 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-all"
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                              {card.eyebrow}
                            </span>
                            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                              <Icon className="w-4 h-4" />
                            </div>
                          </div>
                          <h3 className="text-lg font-bold font-serif-luxury text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition-colors">
                            {card.title}
                          </h3>
                          <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                            {card.description}
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300">
                          <span>Explore Page</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </a>
                    );
                  })}
                </div>
              </div>
            </section>
          </main>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans selection:bg-amber-500 selection:text-stone-950 flex flex-col">
      {/* Traveler Account Dashboard Modal */}
      <TravelerDashboard
        isOpen={dashboardOpen}
        onClose={() => setDashboardOpen(false)}
        onOpenConcierge={() => setConciergeModalOpen(true)}
      />

      {/* Top Luxury Navigation */}
      <Navbar
        activeCurrency={activeCurrency}
        onOpenDashboard={() => setDashboardOpen(true)}
        onSelectCurrency={setActiveCurrency}
        onOpenCustomPlanner={() => navigate('/custom-planner')}
        onOpenInquiryModal={(tourTitle) => {
          setInquiryTourTitle(tourTitle);
          setInquiryModalOpen(true);
        }}
        onOpenConcierge={() => setConciergeModalOpen(true)}
        onOpenAdmin={handleSwitchToAdmin}
        activeSection={route.page}
        onNavigate={navigate}
      />

      {/* Dedicated Route View */}
      {renderPageContent()}

      {/* LUXURY FOOTER */}
      <Footer
        onOpenCustomPlanner={() => navigate('/custom-planner')}
        onOpenInquiryModal={() => setInquiryModalOpen(true)}
        onOpenConcierge={() => setConciergeModalOpen(true)}
        onOpenAdmin={handleSwitchToAdmin}
        onNavigatePage={(page) => navigate(`/${page}`)}
        onNavigate={navigate}
      />

      {/* MODAL 1: Day-by-Day Tour Detail Modal */}
      <TourDetailModal
        tour={activeTourDetail}
        activeCurrency={activeCurrency}
        onClose={handleCloseTourDetail}
        onOpenInquiry={(tourTitle, tier, travelers) => {
          setInquiryTourTitle(tourTitle);
          setInquiryTier(tier);
          setInquiryTravelers(travelers);
          setInquiryModalOpen(true);
        }}
      />

      {/* MODAL 2: Booking / Bespoke Quote Request Modal */}
      <BookingInquiryModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        initialTourTitle={inquiryTourTitle}
        initialTier={inquiryTier}
        initialTravelers={inquiryTravelers}
        initialCustomDetails={inquiryCustomDetails}
      />

      {/* MODAL 3: AI Concierge Assistant Modal ("Aylin") */}
      <AIConciergeModal
        isOpen={conciergeModalOpen}
        onClose={() => setConciergeModalOpen(false)}
      />

      {/* Floating Bottom-Right Quick Action Widget */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <a
          href="https://wa.me/905448362845?text=Hello%2C%20I%20am%20interested%20in%20a%20private%20tour%20with%20Signature%20Turkey%20Tours"
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-2xl hover:scale-105 transition-all flex items-center gap-2 group cursor-pointer border border-emerald-400/40"
          title="WhatsApp Concierge (+90 544 836 28 45)"
        >
          <Phone className="w-5 h-5" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 ease-in-out whitespace-nowrap text-xs font-bold pr-1">
            WhatsApp Live Concierge
          </span>
        </a>

        <button
          type="button"
          id="floating-ai-concierge-btn"
          onClick={() => setConciergeModalOpen(true)}
          className="px-4 py-3 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-bold rounded-full shadow-2xl hover:scale-105 transition-all flex items-center gap-2 text-xs cursor-pointer border border-amber-300"
        >
          <Sparkles className="w-4 h-4 text-stone-950" />
          <span>Ask AI Concierge</span>
        </button>
      </div>
    </div>
  );
}

export default App;
