import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, MessageCircle } from 'lucide-react';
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
import { HomePage } from './components/HomePage';
import { TourCard } from './components/TourCard';
import { TourDetailModal } from './components/TourDetailModal';
import { CustomItineraryBuilder } from './components/CustomItineraryBuilder';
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

            <section className="py-12 md:py-16 bg-white text-stone-900">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
                {/* Filter Bar */}
                <div className="border-y border-stone-200 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="eyebrow mr-1">Region</span>
                    {[
                      { label: `All (${tours.length})`, value: 'All' },
                      { label: 'Istanbul', value: 'Istanbul' },
                      { label: 'Cappadocia', value: 'Cappadocia' },
                      { label: 'Ephesus', value: 'Ephesus' },
                      { label: 'Pamukkale', value: 'Pamukkale' },
                      { label: 'Antalya', value: 'Antalya' },
                      { label: 'Bodrum', value: 'Bodrum' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={selectedDestFilter === opt.value}
                        onClick={() => {
                          setSelectedDestFilter(opt.value);
                          if (opt.value === 'All') setSelectedDurationFilter('All');
                        }}
                        className={`pb-1 border-b-2 text-sm transition-colors cursor-pointer ${
                          selectedDestFilter === opt.value
                            ? 'border-khaki text-stone-950 font-semibold'
                            : 'border-transparent text-stone-600 hover:text-stone-950'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="eyebrow mr-1">Length</span>
                    {[
                      { label: 'Any', value: 'All' },
                      { label: '3–5 days', value: '3-5' },
                      { label: '7–10 days', value: '7-10' },
                      { label: '12+ days', value: '12-21' },
                    ].map((dur) => (
                      <button
                        key={dur.value}
                        type="button"
                        aria-pressed={selectedDurationFilter === dur.value}
                        onClick={() => setSelectedDurationFilter(dur.value)}
                        className={`pb-1 border-b-2 text-sm transition-colors cursor-pointer ${
                          selectedDurationFilter === dur.value
                            ? 'border-khaki text-stone-950 font-semibold'
                            : 'border-transparent text-stone-600 hover:text-stone-950'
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
                  <div className="bg-parchment p-10 text-center">
                    <h2 className="font-serif text-[1.8rem] text-stone-900">
                      None of our sample journeys match that exactly
                    </h2>
                    <p className="mt-3 text-sm leading-6 text-stone-600 max-w-md mx-auto">
                      That is no problem: every route we run is made to measure. Reset the filters or sketch your own.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDestFilter('All');
                          setSelectedDurationFilter('All');
                        }}
                        className="btn-outline"
                      >
                        Show all {tours.length} tours
                      </button>
                      <button type="button" onClick={() => navigate('/custom-planner')} className="btn-sage">
                        Plan my own route
                      </button>
                    </div>
                  </div>
                )}

                {/* Bespoke Flexibility CTA */}
                <div className="bg-khaki px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
                  <div>
                    <h2 className="font-serif text-[1.8rem] leading-tight text-stone-900">
                      Possibilities, not packages
                    </h2>
                    <p className="mt-2 text-[15px] leading-6 text-stone-800 max-w-xl">
                      Add days, swap regions, slow the pace or plan around a celebration. Every journey is reshaped around you.
                    </p>
                  </div>
                  <button type="button" onClick={() => navigate('/custom-planner')} className="btn-sage shrink-0">
                    <Sparkles className="w-4 h-4" /> Tailor this for me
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
            <section className="py-12 px-4 sm:px-6 bg-khaki">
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
                    className="btn-sage"
                  >
                    Browse Signature Tours
                  </a>
                  <a
                    href="/custom-planner"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('/custom-planner');
                    }}
                    className="btn-outline"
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
                className="btn-sage"
              >
                Back to Homepage
              </button>
              <button
                onClick={() => navigate('/tours')}
                className="btn-outline"
              >
                Browse Private Tours
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="btn-outline"
              >
                Contact Our Concierge
              </button>
            </section>
          </main>
        );

      case 'home':
      default:
        return (
          <HomePage
            tours={tours}
            experiences={experiences}
            activeCurrency={activeCurrency}
            onNavigate={navigate}
            onSelectTour={handleSelectTour}
            onOpenInquiry={(title) => {
              setInquiryTourTitle(title);
              setInquiryModalOpen(true);
            }}
            onFilterDestination={(dest) => {
              setSelectedDestFilter(dest);
              setSelectedDurationFilter('All');
              navigate('/tours');
            }}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white text-stone-900 font-sans flex flex-col">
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

      {/* Floating quick actions */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <a
          href="https://wa.me/905448362845?text=Hello%2C%20I%20am%20interested%20in%20a%20private%20tour%20with%20Signature%20Turkey%20Tours"
          target="_blank"
          rel="noopener noreferrer"
          className="w-12 h-12 bg-[#25D366] hover:bg-[#1fb757] text-white rounded-full shadow-lg flex items-center justify-center transition-colors"
          title="WhatsApp us: +90 544 836 28 45"
          aria-label="Chat with us on WhatsApp"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.95-3.48-.22-.36A9.4 9.4 0 0 1 2.6 12.05C2.6 6.84 6.84 2.6 12.06 2.6c2.52 0 4.9.99 6.68 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.45-9.45 9.45m8.04-17.49A11.3 11.3 0 0 0 12.05.7C5.79.7.7 5.79.7 12.05c0 2 .52 3.95 1.52 5.67L.6 23.3l5.72-1.5a11.3 11.3 0 0 0 5.73 1.46c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.32-8.02"/></svg>
        </a>

        <button
          type="button"
          id="floating-ai-concierge-btn"
          onClick={() => setConciergeModalOpen(true)}
          aria-label="Ask Aylin, our AI travel concierge"
          className="px-3.5 sm:px-4 h-11 bg-sage hover:bg-sage-dark text-white rounded-full shadow-lg flex items-center gap-2 text-[12px] font-semibold tracking-wide cursor-pointer transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="hidden sm:inline">Ask Aylin</span>
        </button>
      </div>
    </div>
  );
}

export default App;
