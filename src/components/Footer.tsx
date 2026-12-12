import React, { useState } from 'react';
import { ShieldCheck, MapPin, Phone, Mail, CheckCircle2, Loader2 } from 'lucide-react';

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
  const col = (title: string, links: [string, string][]) => (
    <div>
      <h4 className="font-serif text-[1.3rem] text-white/75 mb-4">{title}</h4>
      <ul className="space-y-2.5 text-[13.5px]">
        {links.map(([label, path]) => (
          <li key={path + label}>
            <a href={path} onClick={(e) => handleLink(e, path)} className="text-white/90 hover:text-khaki-light transition-colors">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="bg-charcoal text-white">
      {/* Newsletter / lookbook strip */}
      <div className="bg-[#3d3d3d]">
        <div className="max-w-6xl mx-auto px-6 py-9">
          <h3 className="font-serif text-[1.45rem]">A world of Turkey in your inbox</h3>
          <p className="mt-1.5 text-[13.5px] text-white/80">
            Receive our complimentary Turkey lookbook: cave suites, secret Bosphorus tables and private yacht routes.
          </p>
          {sentSuccess ? (
            <div className="mt-5 flex items-center gap-2 text-sm text-khaki-light">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Thank you. Your lookbook is on its way to your inbox.</span>
            </div>
          ) : (
            <form
              onSubmit={handleSendLookbook}
              toolname="request_travel_lookbook"
              tooldescription="Send the complimentary 2026 Turkey Private Travel Lookbook PDF to a traveler's email address"
              className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3"
            >
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input
                id="footer-email"
                type="email"
                name="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Email address"
                toolparamdescription="Recipient email address for the 2026 Turkey Travel Lookbook"
                className="bg-transparent border border-white/40 text-white placeholder:text-white/55 px-4 py-3 text-sm rounded-[4px] focus:outline-none focus:border-white"
              />
              <button
                type="submit"
                disabled={sending}
                className="btn-sage !px-8 disabled:opacity-60"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending
                  </>
                ) : (
                  'Subscribe'
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Link columns */}
      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_280px] gap-10">
        {col('Journeys', [
          ['All private tours', '/tours'],
          ['10-day Classic Turkey', '/tours/classic-turkey-10-days'],
          ['14-day Grand Anatolia', '/tours/grand-turkey-14-days'],
          ['Destinations', '/destinations'],
          ['Trip planner', '/custom-planner'],
        ])}
        {col('Inspiration', [
          ['Hot air balloons', '/balloons'],
          ['Private experiences', '/experiences'],
          ['Where to stay', '/tiers'],
          ['Route map', '/map'],
          ['Traveller reviews', '/reviews'],
          ['Travel guide & FAQs', '/guide'],
        ])}
        <div className="col-span-2 sm:col-span-1">
          {col('Company', [
            ['About us', '/about'],
            ['Contact us', '/contact'],
            ['Booking terms', '/terms'],
            ['Privacy policy', '/privacy'],
          ])}
          <div className="mt-6 space-y-2 text-[13px] text-white/80">
            <a href="tel:+905448362845" className="flex items-center gap-2 hover:text-white">
              <Phone className="w-3.5 h-3.5" /> +90 544 836 28 45
            </a>
            <a href="mailto:concierge@signatureturkeytours.com" className="flex items-start gap-2 hover:text-white text-[12.5px] [overflow-wrap:anywhere]">
              <Mail className="w-3.5 h-3.5 shrink-0 mt-[3px]" /> <span>concierge@<wbr />signatureturkeytours.com</span>
            </a>
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-[#2c2c2c] p-6 text-center self-start">
          <a href="/" onClick={(e) => handleLink(e, '/')} aria-label="Signature Turkey Tours Home" className="inline-block bg-white px-4 py-2 rounded-[4px]">
            <img
              src="/assets/aistudio/Signature_Turkey_Tours_logo_c030145f.png"
              alt="Signature Turkey Tours"
              className="h-16 w-auto object-contain"
            />
          </a>
          <div className="mt-4 flex items-center justify-center gap-2 text-[13px] font-semibold">
            <ShieldCheck className="w-4 h-4 text-khaki" /> TÜRSAB licensed #15764-A
          </div>
          <p className="mt-2 text-[12.5px] leading-5 text-white/75">
            Class A licensed tour operator, registered with the Turkish Ministry of Culture &amp; Tourism.
          </p>
          <button type="button" onClick={onOpenConcierge} className="mt-4 text-[13px] font-semibold underline underline-offset-4 text-white hover:text-khaki-light cursor-pointer">
            Ask Aylin, our AI concierge
          </button>
        </div>
      </div>

      {/* Offices + legal */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 py-7 text-center text-[12.5px] text-white/65 space-y-2">
          <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Istanbul: Divanyolu Cad. No: 48, Sultanahmet, Fatih</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Cappadocia: Bilal Köyü Yolu, Göreme, Nevşehir</span>
          </p>
          <p>
            &copy; {new Date().getFullYear()} Signature Turkey Tours. All rights reserved.
            {onOpenAdmin && (
              <>
                {' '}|{' '}
                <button type="button" onClick={onOpenAdmin} className="underline hover:text-white cursor-pointer">
                  Operations portal
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};
