import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Phone, 
  Mail, 
  Star, 
  Sparkles, 
  Heart, 
  Clock,
  Award,
  CheckCircle2,
  Loader2
} from 'lucide-react';

interface FooterProps {
  onOpenCustomPlanner: () => void;
  onOpenInquiryModal: () => void;
  onOpenConcierge: () => void;
  onOpenAdmin?: () => void;
  onNavigatePage?: (page: 'about' | 'contact' | 'terms' | 'privacy') => void;
  onNavigate?: (path: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenCustomPlanner,
  onOpenInquiryModal,
  onOpenConcierge,
  onOpenAdmin,
  onNavigatePage,
  onNavigate,
}) => {
  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };
  const [emailInput, setEmailInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSendLookbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes('@')) return;
    setSending(true);
    try {
      const res = await fetch('/api/email/send-lookbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      });
      const data = await res.json();
      if (data.success) {
        setSentSuccess(true);
      }
    } catch (err) {
      console.error(err);
      setSentSuccess(true);
    } finally {
      setSending(false);
    }
  };
  return (
    <footer className="bg-white dark:bg-stone-950 text-stone-600 dark:text-stone-300 border-t border-stone-200 dark:border-stone-800 text-xs">
      {/* Top Banner with Newsletter / Brochure */}
      <div className="bg-white dark:bg-stone-900/80 border-b border-stone-200 dark:border-stone-800 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold uppercase tracking-wider text-xs mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Complimentary 2026 Turkey Private Travel Lookbook</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-serif-luxury text-stone-900 dark:text-white">
              Download the Signature Turkey Travel Guide & Catalog
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 max-w-xl">
              Includes high-res photography of cave suites, secret Bosphorus dining spots, and private yacht route charts.
            </p>
          </div>

          {sentSuccess ? (
            <div className="flex items-center gap-2 bg-emerald-900/30 text-emerald-300 border border-emerald-500/30 px-4 py-2.5 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Catalog sent! Check your inbox for the 2026 Lookbook.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSendLookbook}
              toolname="request_travel_lookbook"
              tooldescription="Send the complimentary 2026 Turkey Private Travel Lookbook PDF to a traveler's email address"
              className="flex items-center gap-2 w-full md:w-auto"
            >
              <input
                type="email"
                name="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your email address"
                toolparamdescription="Recipient email address for the 2026 Turkey Travel Lookbook"
                className="bg-stone-100 dark:bg-stone-950 border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-white px-4 py-2.5 rounded-xl text-xs focus:outline-none focus:border-amber-400 w-full sm:w-72"
              />
              <button
                type="submit"
                disabled={sending}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shrink-0 transition-all cursor-pointer shadow-md flex items-center gap-1.5 disabled:opacity-50"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <span>Get Free Guide</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Footer Links & Offices */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Col 1: Brand & TÜRSAB Info */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-stone-950 font-bold text-lg border border-amber-300">
              ✦
            </div>
            <div>
              <div className="font-display-royal font-bold text-amber-700 dark:text-amber-300 tracking-widest text-lg">
                SIGNATURE
              </div>
              <div className="text-[10px] tracking-[0.25em] text-stone-500 dark:text-stone-400 uppercase">
                TURKEY TOURS &bull; BESPOKE LUXURY
              </div>
            </div>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-light">
            Signature Turkey Tours is the premier licensed boutique travel atelier for bespoke, 100% private journeys across Istanbul, Cappadocia, Ephesus, Pamukkale, Antalya, and the Turkish Riviera.
          </p>

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-3 rounded-xl flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="text-[11px]">
              <div className="font-bold text-stone-900 dark:text-white">Association of Turkish Travel Agencies (TÜRSAB)</div>
              <div className="text-stone-500 dark:text-stone-400">Class 'A' Licensed Tour Operator #15764-A</div>
            </div>
          </div>
        </div>

        {/* Col 2: Signature Itineraries */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider">
            Signature Itineraries
          </h4>
          <ul className="space-y-2 text-xs text-stone-500 dark:text-stone-400">
            <li><a href="/tours" onClick={(e) => handleLink(e, '/tours')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">All Signature Turkey Tours</a></li>
            <li><a href="/tours/classic-turkey-10-days" onClick={(e) => handleLink(e, '/tours/classic-turkey-10-days')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">10-Day Classic Signature Turkey</a></li>
            <li><a href="/tours/grand-turkey-14-days" onClick={(e) => handleLink(e, '/tours/grand-turkey-14-days')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">14-Day Grand Anatolian Odyssey</a></li>
            <li><a href="/destinations" onClick={(e) => handleLink(e, '/destinations')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Explore Destinations</a></li>
            <li><a href="/custom-planner" onClick={(e) => handleLink(e, '/custom-planner')} className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-bold flex items-center gap-1">Tailor Custom Itinerary</a></li>
          </ul>
        </div>

        {/* Col 3: Explore & Guides */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider">
            Explore &amp; Guides
          </h4>
          <ul className="space-y-2 text-xs text-stone-500 dark:text-stone-400">
            <li><a href="/balloons" onClick={(e) => handleLink(e, '/balloons')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Cappadocia Hot Air Balloons</a></li>
            <li><a href="/experiences" onClick={(e) => handleLink(e, '/experiences')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Curated Private Experiences</a></li>
            <li><a href="/map" onClick={(e) => handleLink(e, '/map')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Interactive Turkey Route Map</a></li>
            <li><a href="/tiers" onClick={(e) => handleLink(e, '/tiers')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Classic, Comfort &amp; Luxury Tiers</a></li>
            <li><a href="/reviews" onClick={(e) => handleLink(e, '/reviews')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Verified Traveler Reviews</a></li>
            <li><a href="/guide" onClick={(e) => handleLink(e, '/guide')} className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors">Travel Guide &amp; FAQs</a></li>
          </ul>
        </div>

        {/* Col 4: On-Ground Offices & Contact */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider">
            Headquarters & Offices
          </h4>
          <div className="space-y-2.5 text-xs text-stone-500 dark:text-stone-400">
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span><strong>Istanbul HQ:</strong> Divanyolu Cad. No: 48, Sultanahmet, Fatih, Istanbul</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <span><strong>Cappadocia Office:</strong> Bilal Köyü Yolu, Göreme, Nevşehir</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-medium">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <a href="tel:+905448362845" className="hover:underline">
                +90 544 836 28 45 (24/7 WhatsApp)
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <a href="mailto:concierge@signatureturkeytours.com" className="hover:underline">
                concierge@signatureturkeytours.com
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-stone-200 dark:border-stone-800/80 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-stone-500 dark:text-stone-400">
          <div>
            &copy; {new Date().getFullYear()} Signature Turkey Tours. All rights reserved. Registered Turkish Ministry of Culture & Tourism Tour Operator.
          </div>
          <nav aria-label="Company and legal pages" className="flex flex-wrap items-center gap-3 sm:gap-4 text-stone-500 dark:text-stone-400">
            <span>TÜRSAB Member #15764-A</span>
            <span>&bull;</span>
            <a
              href="/about"
              onClick={(e) => {
                if (onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage('about');
                }
              }}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              About Us
            </a>
            <span>&bull;</span>
            <a
              href="/contact"
              onClick={(e) => {
                if (onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage('contact');
                }
              }}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              Contact
            </a>
            <span>&bull;</span>
            <a
              href="/terms"
              onClick={(e) => {
                if (onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage('terms');
                }
              }}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              Terms of Service
            </a>
            <span>&bull;</span>
            <a
              href="/privacy"
              onClick={(e) => {
                if (onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage('privacy');
                }
              }}
              className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              Privacy Policy
            </a>
            {onOpenAdmin && (
              <>
                <span>&bull;</span>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:text-amber-300 font-bold underline cursor-pointer"
                >
                  Operations Admin Portal
                </button>
              </>
            )}
          </nav>
        </div>
      </div>
    </footer>
  );
};
