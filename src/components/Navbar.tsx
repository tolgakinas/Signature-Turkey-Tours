import React, { useState, useEffect } from 'react';
import {
  Phone,
  Menu,
  X,
  ChevronDown,
  User,
  MessageSquare,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCIES } from '../utils/currency';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  activeCurrency: CurrencyCode;
  onSelectCurrency: (currency: CurrencyCode) => void;
  onOpenCustomPlanner: () => void;
  onOpenInquiryModal: (tourTitle?: string) => void;
  onOpenConcierge: () => void;
  onOpenAdmin?: () => void;
  onOpenDashboard?: () => void;
  activeSection: string;
  onNavigate?: (path: string) => void;
}

const PHONE_DISPLAY = '+90 544 836 28 45';
const PHONE_HREF = 'tel:+905448362845';

const PRIMARY_LINKS: { label: string; href: string; pageKey: string }[] = [
  { label: 'Tours', href: '/tours', pageKey: 'tours' },
  { label: 'Destinations', href: '/destinations', pageKey: 'destinations' },
  { label: 'Experiences', href: '/experiences', pageKey: 'experiences' },
  { label: 'Hot Air Balloons', href: '/balloons', pageKey: 'balloons' },
  { label: 'Where to Stay', href: '/tiers', pageKey: 'tiers' },
  { label: 'Route Map', href: '/map', pageKey: 'map' },
  { label: 'Reviews', href: '/reviews', pageKey: 'reviews' },
  { label: 'Travel Guide', href: '/guide', pageKey: 'guide' },
];

const MOBILE_EXTRA_LINKS = [
  { label: 'About Us', href: '/about', pageKey: 'about' },
  { label: 'Contact Us', href: '/contact', pageKey: 'contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeCurrency,
  onSelectCurrency,
  onOpenCustomPlanner,
  onOpenInquiryModal,
  onOpenConcierge,
  onOpenDashboard,
  activeSection,
  onNavigate,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const { user, signInWithGoogle, logout } = useAuth();

  useEffect(() => {
    // The site uses a single light editorial theme.
    document.documentElement.classList.remove('dark');
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      setMobileMenuOpen(false);
      onNavigate(href);
    }
  };

  const CurrencySelect = (
    <div className="relative">
      <button
        type="button"
        id="currency-selector-btn"
        onClick={() => setCurrencyOpen((o) => !o)}
        className="flex items-center gap-1 text-[13px] text-stone-700 hover:text-stone-950 cursor-pointer"
        aria-haspopup="listbox"
        aria-expanded={currencyOpen}
      >
        <span className="font-semibold">{CURRENCIES[activeCurrency].symbol}</span>
        <span>{activeCurrency}</span>
        <ChevronDown className="w-3.5 h-3.5" />
      </button>
      {currencyOpen && (
        <div
          role="listbox"
          className="absolute right-0 mt-2 w-40 bg-white border border-stone-200 shadow-lg py-1 z-50"
        >
          {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
            <button
              key={code}
              role="option"
              aria-selected={activeCurrency === code}
              onClick={() => {
                onSelectCurrency(code);
                setCurrencyOpen(false);
              }}
              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-stone-50 cursor-pointer ${
                activeCurrency === code ? 'text-sage font-semibold' : 'text-stone-700'
              }`}
            >
              <span>{CURRENCIES[code].label}</span>
              <span className="text-stone-400">{CURRENCIES[code].symbol}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-shadow duration-300 ${
        isScrolled ? 'shadow-[0_2px_12px_rgba(0,0,0,0.08)]' : ''
      }`}
    >
      {/* Row 1: brand + contact */}
      <div className="border-b border-stone-200/70">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[68px] lg:h-[84px] flex items-center justify-between gap-6">
          <a
            href="/"
            onClick={(e) => go(e, '/')}
            className="flex items-center shrink-0"
            aria-label="Signature Turkey Tours Home"
          >
            <img
              src="/assets/aistudio/signature-logo-tight.png"
              alt="Signature Turkey Tours"
              width={900}
              height={435}
              className="h-11 lg:h-[62px] w-auto object-contain"
            />
          </a>

          <div className="hidden lg:flex items-center gap-7">
            {CurrencySelect}

            {user ? (
              <div className="flex items-center gap-3 text-[13px]">
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="flex items-center gap-1.5 text-stone-700 hover:text-stone-950 cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>My Trip</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="text-stone-500 hover:text-stone-800 cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="flex items-center gap-1.5 text-[13px] text-stone-700 hover:text-stone-950 cursor-pointer"
                title="Sign in to your traveller account"
              >
                <User className="w-4 h-4" />
                <span>Sign in</span>
              </button>
            )}

            <div className="flex items-center gap-2.5 text-[13px] text-stone-600">
              <span>Speak to a specialist</span>
              <a
                href={PHONE_HREF}
                className="flex items-center gap-1.5 text-stone-800 font-semibold text-[17px] tracking-[0.01em] whitespace-nowrap hover:text-sage"
              >
                <Phone className="w-[18px] h-[18px] fill-current stroke-none" />
                {PHONE_DISPLAY}
              </a>
              <span className="text-stone-400">or</span>
            </div>

            <button
              type="button"
              id="tailor-trip-nav-btn"
              onClick={() => onOpenInquiryModal('Tailor-made Turkey journey')}
              className="btn-azure !px-5 !py-2.5 whitespace-nowrap"
            >
              Request a Quote
            </button>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-1 lg:hidden">
            <a
              href={PHONE_HREF}
              className="p-2.5 text-stone-800"
              aria-label={`Call ${PHONE_DISPLAY}`}
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              type="button"
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className="p-2.5 text-stone-900 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: primary navigation strip */}
      <div className="hidden lg:block bg-mist">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[50px] flex items-center justify-between">
          <nav aria-label="Main navigation" className="flex items-center gap-[18px] xl:gap-7">
            {PRIMARY_LINKS.map((link) => {
              const isActive = activeSection === link.pageKey;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => go(e, link.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative text-[12px] xl:text-[13px] uppercase tracking-[0.11em] whitespace-nowrap py-[15px] transition-colors ${
                    isActive ? 'text-stone-950 font-semibold' : 'text-stone-800 hover:text-stone-950'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-[2px] bg-khaki" />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0 pl-4">
            <button
              type="button"
              onClick={onOpenCustomPlanner}
              title="Trip Planner"
              aria-label="Open the trip planner"
              className="group relative flex items-center justify-center h-9 w-9 bg-white text-stone-800 hover:text-sage cursor-pointer"
            >
              <Sparkles className="w-[18px] h-[18px]" />
              <span className="pointer-events-none absolute top-full right-0 mt-2 whitespace-nowrap bg-charcoal text-white text-[11px] tracking-[0.08em] uppercase px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                Trip Planner
              </span>
            </button>
            <button
              type="button"
              id="concierge-nav-btn"
              onClick={onOpenConcierge}
              title="Ask Aylin"
              aria-label="Ask Aylin, our AI travel concierge"
              className="group relative flex items-center justify-center h-9 w-9 bg-white text-stone-800 hover:text-sage cursor-pointer"
            >
              <MessageSquare className="w-[18px] h-[18px]" />
              <span className="pointer-events-none absolute top-full right-0 mt-2 whitespace-nowrap bg-charcoal text-white text-[11px] tracking-[0.08em] uppercase px-2.5 py-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-50">
                Ask Aylin
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[68px] bottom-0 bg-white overflow-y-auto border-t border-stone-200">
          <nav aria-label="Mobile navigation" className="px-5 py-4">
            {[...PRIMARY_LINKS, ...MOBILE_EXTRA_LINKS].map((link) => {
              const isActive = activeSection === link.pageKey;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => go(e, link.href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center justify-between py-3.5 border-b border-stone-100 text-[13px] uppercase tracking-[0.14em] ${
                    isActive ? 'text-sage font-semibold' : 'text-stone-800'
                  }`}
                >
                  {link.label}
                  <ChevronDown className="w-4 h-4 -rotate-90 text-stone-400" />
                </a>
              );
            })}
          </nav>

          <div className="px-5 pb-8 space-y-3">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenInquiryModal('Tailor-made Turkey journey');
              }}
              className="btn-azure w-full"
            >
              Request a Quote
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCustomPlanner();
              }}
              className="btn-outline w-full"
            >
              <Sparkles className="w-4 h-4" /> Plan my trip online
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConcierge();
              }}
              className="btn-outline w-full"
            >
              <MessageSquare className="w-4 h-4" /> Ask Aylin, our AI concierge
            </button>

            <div className="flex items-center justify-between pt-4 text-[13px] text-stone-700">
              {CurrencySelect}
              {user ? (
                <button type="button" onClick={onOpenDashboard} className="flex items-center gap-1.5 cursor-pointer">
                  <User className="w-4 h-4" /> My Trip
                </button>
              ) : (
                <button type="button" onClick={signInWithGoogle} className="flex items-center gap-1.5 cursor-pointer">
                  <User className="w-4 h-4" /> Sign in
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 pt-3 text-xs text-stone-500">
              <ShieldCheck className="w-4 h-4 text-sage" />
              TÜRSAB licensed tour operator #15764-A
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
