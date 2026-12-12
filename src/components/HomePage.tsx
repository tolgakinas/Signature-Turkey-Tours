import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Star,
  GraduationCap,
  KeyRound,
  BedDouble,
  Headset,
  Phone,
  Sparkles,
} from 'lucide-react';
import { CurrencyCode, SignatureExperience, TourPackage } from '../types';
import { DESTINATIONS_DATA } from '../data/destinationsData';
import { REVIEWS_DATA } from '../data/reviewsData';
import { formatPrice } from '../utils/currency';

interface HomePageProps {
  tours: TourPackage[];
  experiences: SignatureExperience[];
  activeCurrency: CurrencyCode;
  onNavigate: (path: string) => void;
  onSelectTour: (tour: TourPackage) => void;
  onOpenInquiry: (title?: string) => void;
  onFilterDestination: (destination: string) => void;
}

const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const HERO_SLIDES = [
  {
    image: img('photo-1666856097914-a5375130c0a7', 2400),
    alt: 'Hot air balloons rising over the valleys of Cappadocia at sunrise',
    title: 'Rise with the sun over Cappadocia',
    cta: 'Discover our balloon flights',
    path: '/balloons',
  },
  {
    image: img('photo-1589561454226-796a8aa89b05', 2400),
    alt: 'A ferry crossing the Bosphorus below the Eminönü skyline in Istanbul',
    title: 'Istanbul, at your own pace',
    cta: 'Explore private tours',
    path: '/tours',
  },
  {
    image: img('photo-1570799088236-903069fde316', 2400),
    alt: 'Kabak Cove on the Turquoise Coast of Turkey',
    title: 'Sail the Turquoise Coast',
    cta: 'Find your journey',
    path: '/destinations',
  },
];

const THEMES = [
  { title: 'Honeymoons', image: img('photo-1666856097914-a5375130c0a7', 800), path: '/tours' },
  { title: 'History & archaeology', image: img('photo-1582380625189-423697e32b92', 800), path: '/tours' },
  { title: 'Family journeys', image: img('photo-1728603980950-ab5ec764aa1d', 800), path: '/custom-planner' },
  { title: 'Food & wine', image: img('photo-1580069491658-8220b0e8722d', 800), path: '/experiences' },
  { title: 'Coast & sailing', image: img('photo-1570799088236-903069fde316', 800), path: '/tours' },
  { title: 'Istanbul city breaks', image: img('photo-1524231757912-21f4fe3a7200', 800), path: '/tours' },
  { title: 'Balloon flights', image: img('photo-1666856097914-a5375130c0a7', 800), path: '/balloons' },
  { title: 'Where to stay', image: img('photo-1566790035366-5b18d1cffd0c', 800), path: '/tiers' },
];

const shortName = (name: string) => name.split(/\s+&\s+|\s+/)[0];

/* ---------- Small building blocks ---------- */

const PortraitCard: React.FC<{
  title: string;
  image: string;
  cta?: string;
  onClick: () => void;
}> = ({ title, image, cta = 'I want to explore', onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group relative block w-full aspect-[3/4] overflow-hidden bg-stone-300 text-left cursor-pointer"
  >
    <img
      src={image}
      alt={title}
      loading="lazy"
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/0 to-black/25" />
    <h3 className="absolute top-5 inset-x-4 text-center font-serif text-[1.65rem] leading-tight text-white drop-shadow-sm">
      {title}
    </h3>
    <span className="absolute bottom-5 left-1/2 -translate-x-1/2 btn-white whitespace-nowrap !py-2.5 !px-4 !text-[11px] group-hover:bg-sage group-hover:text-white">
      {cta}
    </span>
  </button>
);

const Dashes: React.FC<{ count: number; active: number; onSelect?: (i: number) => void; light?: boolean }> = ({
  count,
  active,
  onSelect,
  light,
}) => (
  <div className="flex items-center gap-2">
    {Array.from({ length: count }).map((_, i) => (
      <button
        key={i}
        type="button"
        aria-label={`Go to slide ${i + 1}`}
        onClick={() => onSelect?.(i)}
        className={`h-[2px] transition-all duration-300 cursor-pointer ${
          i === active
            ? `w-10 ${light ? 'bg-white' : 'bg-stone-800'}`
            : `w-6 ${light ? 'bg-white/45' : 'bg-stone-300'}`
        }`}
      />
    ))}
  </div>
);

/* Horizontal scroller with arrows + page dashes */
function useScroller(itemCount: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const p = Math.max(1, Math.ceil(el.scrollWidth / el.clientWidth - 0.05));
      setPages(p);
      const max = el.scrollWidth - el.clientWidth;
      setPage(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (p - 1)));
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      el.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [itemCount]);

  const scrollTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: pages > 1 ? (max * i) / (pages - 1) : 0, behavior: 'smooth' });
  };
  return { ref, page, pages, scrollTo };
}

/* ---------- Page ---------- */

export const HomePage: React.FC<HomePageProps> = ({
  tours,
  experiences,
  activeCurrency,
  onNavigate,
  onSelectTour,
  onOpenInquiry,
  onFilterDestination,
}) => {
  /* Hero slider */
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = window.setTimeout(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 7000);
    return () => window.clearTimeout(t);
  }, [slide, paused]);
  const prevSlide = () => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const nextSlide = () => setSlide((s) => (s + 1) % HERO_SLIDES.length);

  /* Discover tabs */
  const [tab, setTab] = useState<'destinations' | 'themes' | 'experiences'>('destinations');

  /* Tour ideas carousel */
  const ideas = useScroller(tours.length);

  /* Testimonials */
  const quotes = useMemo(
    () =>
      REVIEWS_DATA.filter((r) => r.status !== 'rejected').map((r) => {
        const firstSentences = r.reviewText.match(/[^.!?]+[.!?]+/g) || [r.reviewText];
        let text = firstSentences[0].trim();
        if (text.length < 90 && firstSentences[1]) text += ' ' + firstSentences[1].trim();
        return { id: r.id, text, author: r.author, meta: r.location };
      }),
    []
  );
  const [quote, setQuote] = useState(0);
  const prevQuote = () => setQuote((q) => (q - 1 + quotes.length) % quotes.length);
  const nextQuote = () => setQuote((q) => (q + 1) % quotes.length);

  const goTo = (path: string) => onNavigate(path);

  return (
    <main className="flex-1">
      {/* ================= HERO ================= */}
      <section
        className="relative h-[72vh] min-h-[460px] max-h-[720px] overflow-hidden bg-stone-800"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-roledescription="carousel"
        aria-label="Featured journeys"
      >
        {HERO_SLIDES.map((s, i) => (
          <div
            key={s.title}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ${
              i === slide ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={i !== slide}
          >
            <img
              src={s.image}
              alt={s.alt}
              className={`w-full h-full object-cover ${i === slide ? 'animate-kenburns' : ''}`}
              fetchPriority={i === 0 ? 'high' : 'low'}
            />
            <div className="absolute inset-0 bg-black/25" />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              {i === 0 ? (
                <h1 className="font-serif text-white text-4xl sm:text-5xl md:text-[3.4rem] leading-tight font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  {s.title}
                </h1>
              ) : (
                <p className="font-serif text-white text-4xl sm:text-5xl md:text-[3.4rem] leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  {s.title}
                </p>
              )}
              <p className="sr-only">Signature Turkey Tours: tailor-made private tours of Turkey</p>
              <button type="button" onClick={() => goTo(s.path)} className="btn-white mt-7" tabIndex={i === slide ? 0 : -1}>
                {s.cta}
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 p-2 text-white/90 hover:text-white cursor-pointer"
        >
          <ChevronLeft className="w-10 h-10 sm:w-14 sm:h-14" strokeWidth={1} />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 p-2 text-white/90 hover:text-white cursor-pointer"
        >
          <ChevronRight className="w-10 h-10 sm:w-14 sm:h-14" strokeWidth={1} />
        </button>

        <div className="absolute bottom-0 inset-x-0 h-12 bg-black/25 flex items-center justify-center">
          <Dashes count={HERO_SLIDES.length} active={slide} onSelect={setSlide} light />
        </div>
      </section>

      {/* ================= INTRO BAND ================= */}
      <section className="bg-khaki">
        <div className="max-w-3xl mx-auto px-6 py-14 sm:py-16 text-center">
          <h2 className="section-title">We create journeys through Turkey that feel entirely yours</h2>
          <p className="mt-5 text-[15px] leading-7 text-stone-800">
            The best trips are not booked, they are discovered. Your own scholar-historian guide, a
            private driver, hand-picked cave suites and Bosphorus palaces, and a team on the ground
            around the clock. Every route is drawn up around you.
          </p>
          <button type="button" onClick={() => onOpenInquiry('Tailor-made Turkey journey')} className="btn-sage mt-8">
            Start your journey
          </button>
        </div>
      </section>

      {/* ================= DISCOVER (TABS + PORTRAIT CARDS) ================= */}
      <section className="bg-parchment">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14">
          <h2 className="section-title text-center">Where in Turkey are you waiting to discover?</h2>

          <div role="tablist" aria-label="Browse by" className="mt-9 flex justify-center gap-3 sm:gap-20 border-b border-stone-300">
            {(
              [
                ['destinations', 'Destinations'],
                ['themes', 'Ways to travel'],
                ['experiences', 'Experiences'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`relative pb-4 px-2 text-[14px] sm:text-[15px] whitespace-nowrap cursor-pointer transition-colors ${
                  tab === key ? 'text-stone-950' : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {label}
                {tab === key && <span className="absolute -bottom-px left-0 right-0 h-[3px] bg-khaki" />}
              </button>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {tab === 'destinations' && (
              <>
                {DESTINATIONS_DATA.map((d) => (
                  <PortraitCard
                    key={d.id}
                    title={d.name.replace(/ & .*/, '')}
                    image={typeof d.image === 'string' ? d.image : String(d.image)}
                    onClick={() => onFilterDestination(shortName(d.name))}
                  />
                ))}
                <PortraitCard
                  title="Combine them your way"
                  image={img('photo-1570799088236-903069fde316', 800)}
                  cta="Plan my route"
                  onClick={() => goTo('/custom-planner')}
                />
              </>
            )}
            {tab === 'themes' &&
              THEMES.map((t) => (
                <PortraitCard key={t.title} title={t.title} image={t.image} onClick={() => goTo(t.path)} />
              ))}
            {tab === 'experiences' &&
              experiences.slice(0, 8).map((e) => (
                <PortraitCard
                  key={e.id}
                  title={e.title.replace(/\s+(with|&)\s+.*$/i, '')}
                  image={e.image}
                  cta="Discover more"
                  onClick={() => goTo('/experiences')}
                />
              ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => goTo(tab === 'experiences' ? '/experiences' : tab === 'themes' ? '/tours' : '/destinations')}
              className="btn-sage"
            >
              {tab === 'experiences' ? 'View all experiences' : tab === 'themes' ? 'View all tours' : 'View all destinations'}
            </button>
          </div>

          {/* ---------- Journey wave ---------- */}
          <div className="mt-16 pt-14 border-t border-stone-300">
            <h2 className="section-title text-center">Journeys that feel like they were waiting for you</h2>
            <p className="mt-5 max-w-3xl mx-auto text-center text-[15px] leading-7 text-stone-700">
              You are not meant to see Turkey like everyone else. We take time to understand what draws you
              here, then our specialists, born and raised in Anatolia, shape a private route that unlocks
              the country in a way that feels entirely personal.
            </p>

            <div className="relative mt-10 hidden md:block">
              <svg viewBox="0 0 1000 90" className="w-full h-[90px]" preserveAspectRatio="none" aria-hidden="true">
                <path
                  d="M0,10 C90,40 120,75 167,62 C260,38 330,20 500,30 C640,38 700,78 833,62 C900,54 950,40 1000,38"
                  fill="none"
                  stroke="#a29e94"
                  strokeWidth="1.2"
                />
              </svg>
              {[16.7, 50, 83.3].map((x, i) => (
                <span
                  key={x}
                  className="absolute w-3.5 h-3.5 rounded-full bg-khaki ring-4 ring-parchment"
                  style={{ left: `calc(${x}% - 7px)`, top: [55, 23, 55][i] }}
                />
              ))}
            </div>
            <div className="mt-6 md:mt-0 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              {[
                ['We take time to', 'understand you'],
                ['We design your', 'private route'],
                ["We're with you", 'every step, 24/7'],
              ].map(([a, b]) => (
                <p key={b} className="font-serif text-[1.45rem] leading-snug text-stone-900">
                  {a}
                  <br />
                  {b}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= TOUR IDEAS CAROUSEL ================= */}
      <section className="bg-white py-16 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8 lg:gap-10">
          <div className="lg:pt-2">
            <h2 className="section-title !text-[2rem]">Ideas, not packages</h2>
            <p className="mt-4 text-sm leading-6 text-stone-700">
              Only you decide where your journey goes. These private itineraries are simply starting points,
              each one reshaped around your dates, pace and interests.
            </p>
            <a
              href="/tours"
              onClick={(e) => {
                e.preventDefault();
                goTo('/tours');
              }}
              className="inline-block mt-5 text-sm font-semibold text-stone-900 underline underline-offset-4 hover:text-sage"
            >
              View all private tours
            </a>
          </div>

          <div className="min-w-0 lg:-mr-[max(0px,calc((100vw-72rem)/2+1.5rem))]">
            <div ref={ideas.ref} className="flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar pr-6">
              {tours.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTour(t)}
                  className="group relative shrink-0 snap-start w-[78%] sm:w-[300px] aspect-[4/5] overflow-hidden bg-stone-300 text-left cursor-pointer"
                >
                  <img
                    src={t.heroImage}
                    alt={t.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/20 to-black/30" />
                  <div className="absolute inset-x-0 top-0 p-5 text-white">
                    <div className="text-[13px] opacity-90">{t.destinations.slice(0, 3).join(', ')}</div>
                    <h3 className="mt-1.5 font-serif text-[1.45rem] leading-tight">{t.title.replace(/^\d+-Day\s+/, '')}</h3>
                    <p className="mt-2 text-[14px] leading-snug">
                      A {t.durationDays}-day private journey
                      <br />
                      from <strong className="font-semibold">{formatPrice(t.pricePerPersonUSD.classic, activeCurrency)}pp</strong>
                    </p>
                  </div>
                  <span className="absolute bottom-6 left-5 btn-white !py-2.5 !px-4 !text-[11px] group-hover:bg-sage group-hover:text-white">
                    View this idea
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => ideas.scrollTo(Math.max(0, ideas.page - 1))}
            aria-label="Previous tours"
            className="text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer"
            disabled={ideas.page === 0}
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.25} />
          </button>
          <Dashes count={ideas.pages} active={ideas.page} onSelect={ideas.scrollTo} />
          <button
            type="button"
            onClick={() => ideas.scrollTo(Math.min(ideas.pages - 1, ideas.page + 1))}
            aria-label="Next tours"
            className="text-stone-500 hover:text-stone-900 disabled:opacity-30 cursor-pointer"
            disabled={ideas.page >= ideas.pages - 1}
          >
            <ChevronRight className="w-6 h-6" strokeWidth={1.25} />
          </button>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section className="bg-parchment py-16 overflow-hidden">
        <h2 className="section-title text-center">Moments we&rsquo;ve created</h2>
        <div className="relative mt-10 max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            {[-1, 0, 1].map((offset) => {
              const q = quotes[(quote + offset + quotes.length) % quotes.length];
              if (!q) return null;
              const center = offset === 0;
              return (
                <figure
                  key={`${q.id}-${offset}`}
                  className={`bg-stone-100/70 px-8 py-9 text-center transition-all ${
                    center ? 'bg-white shadow-[0_1px_0_rgba(0,0,0,0.03)]' : 'hidden md:block opacity-70'
                  }`}
                >
                  <blockquote className={`font-serif leading-snug text-stone-900 ${center ? 'text-[1.3rem]' : 'text-[1.15rem] text-stone-700'}`}>
                    &ldquo;{q.text}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 text-sm text-stone-600">
                    &ndash; {q.author}
                    <span className="block text-xs text-stone-400 mt-1">{q.meta}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <div className="mt-8 flex items-center justify-center gap-6">
            <button type="button" onClick={prevQuote} aria-label="Previous review" className="text-stone-500 hover:text-stone-900 cursor-pointer">
              <ChevronLeft className="w-6 h-6" strokeWidth={1.25} />
            </button>
            <Dashes count={Math.min(quotes.length, 6)} active={quote % Math.min(quotes.length, 6)} onSelect={setQuote} />
            <button type="button" onClick={nextQuote} aria-label="Next review" className="text-stone-500 hover:text-stone-900 cursor-pointer">
              <ChevronRight className="w-6 h-6" strokeWidth={1.25} />
            </button>
          </div>
        </div>
      </section>

      {/* ================= FEATURE BANNER ================= */}
      <section className="relative overflow-hidden">
        <img
          src={img('photo-1582380625189-423697e32b92', 2400)}
          alt="The Library of Celsus at Ephesus"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />
        <div className="relative max-w-6xl mx-auto px-6 py-14 sm:py-16 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-md text-white">
            <h2 className="font-serif text-[1.9rem] leading-tight">Walk Ephesus with a scholar</h2>
            <p className="mt-3 text-[15px] leading-6 text-white/90">
              Our guides hold degrees in archaeology and Ottoman history. Arrive before the crowds, step into
              the Terrace Houses, and hear the stories most visitors never do.
            </p>
          </div>
          <button type="button" onClick={() => goTo('/experiences')} className="btn-ghost-light self-start md:self-auto">
            Find out more
          </button>
        </div>
      </section>

      {/* ================= TRUST BAR ================= */}
      <section className="bg-parchment border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-[15px] text-stone-800">
          <span className="font-semibold">Excellent</span>
          <span className="flex gap-[3px]" aria-label="5 out of 5 stars">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className="w-6 h-6 bg-sage flex items-center justify-center">
                <Star className="w-4 h-4 text-white fill-white" />
              </span>
            ))}
          </span>
          <span>
            Rated <strong>5.0</strong> by <strong>450+</strong> private travellers
          </span>
          <span className="hidden sm:inline text-stone-300">|</span>
          <span className="text-stone-600">TÜRSAB licensed tour operator #15764-A</span>
        </div>
      </section>

      {/* ================= CALL CTA ================= */}
      <section className="relative overflow-hidden">
        <img
          src={img('photo-1524231757912-21f4fe3a7200', 2400)}
          alt=""
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative max-w-3xl mx-auto px-6 py-16 sm:py-20 text-center text-white">
          <h2 className="font-serif text-[2rem] leading-tight">Find out where you&rsquo;re meant to be in Turkey</h2>
          <div className="mx-auto my-7 w-32 h-px bg-white/60" />
          <p className="font-serif text-[1.6rem]">Speak to a specialist today</p>
          <a href="tel:+905448362845" className="mt-2 inline-flex items-center gap-2 font-serif text-[1.9rem] text-white hover:text-khaki-light">
            <Phone className="w-6 h-6" strokeWidth={1.5} />
            +90 544 836 28 45
          </a>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => onOpenInquiry('Tailor-made Turkey journey')} className="btn-azure">
              Start your journey
            </button>
            <a
              href="https://wa.me/905448362845?text=Hello%2C%20I%20am%20interested%20in%20a%20private%20tour%20with%20Signature%20Turkey%20Tours"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost-light"
            >
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ================= PLANNER PROMO ================= */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-[1fr_240px] gap-10 items-center">
          <div className="text-center md:px-10">
            <h2 className="section-title">Sketch your trip in two minutes</h2>
            <p className="mt-5 text-[15px] leading-7 text-stone-700">
              Choose the places that call to you, how long you have and the style of stay you love. Our{' '}
              <em>trip planner</em> drafts a day-by-day private route with transparent pricing, which a
              specialist then refines with you, by email, phone or WhatsApp.
            </p>
            <button type="button" onClick={() => goTo('/custom-planner')} className="btn-sage mt-7">
              <Sparkles className="w-4 h-4" /> Try the trip planner
            </button>
          </div>
          <div className="relative mx-auto w-[200px] md:w-full aspect-[3/4] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.35)] overflow-hidden">
            <img src={img('photo-1666856097914-a5375130c0a7', 600)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-sage-dark/80 via-sage-dark/30 to-black/50" />
            <div className="absolute inset-x-0 top-7 text-center text-white">
              <div className="text-[10px] uppercase tracking-[0.3em] opacity-85">Your Turkey</div>
              <div className="font-serif text-[2rem] leading-none mt-2 italic">Your Way</div>
            </div>
            <div className="absolute bottom-5 inset-x-0 text-center text-[10px] uppercase tracking-[0.25em] text-white/85">
              Signature Turkey Tours
            </div>
          </div>
        </div>
      </section>

      {/* ================= WHY US ================= */}
      <section className="bg-sage text-white">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="font-serif text-[2rem] text-center leading-tight">Why travel with us?</h2>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">
            {[
              {
                icon: GraduationCap,
                title: 'Guides who are scholars',
                text: 'Licensed historians and archaeologists who bring every mosaic, mosque and ruin to life.',
              },
              {
                icon: KeyRound,
                title: 'Entirely private',
                text: 'Your own guide, driver and vehicle. No groups, no fixed departures, no compromises.',
              },
              {
                icon: BedDouble,
                title: 'Stays we know well',
                text: 'Cave suites, Ottoman mansions and Bosphorus palaces, each one personally inspected.',
              },
              {
                icon: Headset,
                title: 'With you around the clock',
                text: 'A local team on call 24/7 while you travel, plus TÜRSAB licensing and protection.',
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <span className="mx-auto w-14 h-14 rounded-full border border-white/80 flex items-center justify-center">
                  <Icon className="w-6 h-6" strokeWidth={1.25} />
                </span>
                <h3 className="mt-5 font-serif text-[1.4rem] leading-tight">{title}</h3>
                <p className="mt-4 text-sm leading-6 text-white/90">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
};
