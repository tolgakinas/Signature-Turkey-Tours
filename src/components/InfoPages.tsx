import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  Clock,
  Send,
  FileText,
  Lock,
} from 'lucide-react';

export type InfoPageType = 'about' | 'contact' | 'terms' | 'privacy';

interface InfoPageViewProps {
  page: InfoPageType;
  onNavigateHome: () => void;
  onNavigatePage: (page: InfoPageType) => void;
}

export const InfoPageView: React.FC<InfoPageViewProps> = ({
  page,
  onNavigateHome,
  onNavigatePage,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [tourName, setTourName] = useState('10-Day Classic Signature Turkey Tour');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phoneOrWhatsApp: phone,
          tourName,
          specialRequests: message,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmittedRef(data.referenceId || 'STT-VIP');
      } else {
        setError(data.error || 'Could not submit inquiry. Please email us directly.');
      }
    } catch {
      setError('Connection error. Please reach us directly by email or WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-[70vh] bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-stone-200 py-12 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Signature Turkey Tours</span>
          </a>

          <nav aria-label="Information pages" className="flex items-center gap-4 text-xs font-medium">
            {(['about', 'contact', 'terms', 'privacy'] as InfoPageType[]).map((item) => (
              <a
                key={item}
                href={`/${item}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(item);
                }}
                className={
                  page === item
                    ? 'text-amber-700 dark:text-amber-400 font-bold underline'
                    : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-white'
                }
              >
                {item === 'about'
                  ? 'About Us'
                  : item === 'contact'
                  ? 'Contact'
                  : item === 'terms'
                  ? 'Terms of Service'
                  : 'Privacy Policy'}
              </a>
            ))}
          </nav>
        </div>

        {page === 'about' && (
          <article className="space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              <Award className="w-4 h-4" />
              <span>TÜRSAB Class A Licensed Tour Operator #15764-A</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
              About Signature Turkey Tours
            </h1>
            <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
              Founded in 2014 and headquartered in historic Sultanahmet, Istanbul with an operations office in Göreme, Cappadocia, Signature Turkey Tours crafts 100% private, tailor-made journeys across Turkey. Rated 5.0/5.0 across 450+ verified travelers, we pair academic-level licensed historian guides with private chauffeured Mercedes-Benz VIP vehicles and handpicked boutique heritage hotels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                <h2 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span>Licensed &amp; Insured</span>
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  Registered with the Turkish Ministry of Culture and Tourism and Association of Turkish Travel Agencies (TÜRSAB Class A #15764-A).
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2">
                <h2 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span>24/7 On-Ground Concierge</span>
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                  Dedicated Istanbul and Cappadocia operations specialists monitor domestic flights, hot air balloon weather windows, and private transfers around the clock.
                </p>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-2 text-xs">
              <h2 className="text-base font-bold text-stone-900 dark:text-white">Offices &amp; Direct Contact</h2>
              <p><strong>Istanbul HQ:</strong> Divanyolu Cad. No: 48, Sultanahmet, Fatih, 34122 Istanbul, Turkey</p>
              <p><strong>Cappadocia Office:</strong> Bilal Köyü Yolu, Göreme, Nevşehir, Turkey</p>
              <p>
                <strong>Phone / WhatsApp:</strong>{' '}
                <a href="tel:+905448362845" className="text-amber-700 dark:text-amber-400 font-semibold hover:underline">
                  +90 544 836 28 45
                </a>
                {' · '}
                <strong>Email:</strong>{' '}
                <a href="mailto:concierge@signatureturkeytours.com" className="text-amber-700 dark:text-amber-400 font-semibold hover:underline">
                  concierge@signatureturkeytours.com
                </a>
              </p>
            </div>
          </article>
        )}

        {page === 'contact' && (
          <article className="space-y-6">
            <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
              Contact Signature Turkey Tours
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-300">
              Speak directly with our senior private travel specialists in Istanbul and Cappadocia. We respond to all inquiries with a tailored itinerary and transparent pricing within 2 hours.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4 p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs">
                <h2 className="text-base font-bold text-stone-900 dark:text-white">Direct Concierge Channels</h2>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <a href="mailto:concierge@signatureturkeytours.com" className="font-semibold text-stone-900 dark:text-white hover:underline">
                    concierge@signatureturkeytours.com
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <a href="tel:+905448362845" className="font-semibold text-stone-900 dark:text-white hover:underline">
                    +90 544 836 28 45 (24/7 Phone &amp; WhatsApp)
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-stone-900 dark:text-white">Istanbul Headquarters</div>
                    <div className="text-stone-500 dark:text-stone-400">Divanyolu Cad. No: 48, Sultanahmet, Fatih, 34122 Istanbul, Turkey</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-stone-900 dark:text-white">Cappadocia Regional Office</div>
                    <div className="text-stone-500 dark:text-stone-400">Bilal Köyü Yolu, Göreme, Nevşehir, Turkey</div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <h2 className="text-base font-bold text-stone-900 dark:text-white mb-4">Send a Private Inquiry</h2>
                {submittedRef ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Inquiry Received (#{submittedRef})</span>
                    </div>
                    <p className="text-stone-600 dark:text-stone-300">
                      Thank you, {fullName}. A formal itinerary proposal will be sent to {email} within 2 hours.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleContactSubmit}
                    toolname="request_private_tour_quote"
                    tooldescription="Submit a bespoke private Turkey tour booking inquiry to Signature Turkey Tours"
                    className="space-y-3 text-xs"
                  >
                    {error && (
                      <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                        {error}
                      </div>
                    )}
                    <div>
                      <label className="block font-semibold mb-1">Full Name</label>
                      <input
                        name="fullName"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Jane Doe"
                        toolparamdescription="Guest full name"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Email Address</label>
                      <input
                        name="email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="jane@example.com"
                        toolparamdescription="Guest email address for receiving the tour quotation"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Phone / WhatsApp</label>
                      <input
                        name="phoneOrWhatsApp"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 555 000 0000"
                        toolparamdescription="Optional phone or WhatsApp contact number"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Tour Interest</label>
                      <input
                        name="tourName"
                        type="text"
                        value={tourName}
                        onChange={(e) => setTourName(e.target.value)}
                        toolparamdescription="Preferred Turkey tour package or custom itinerary"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold mb-1">Travel Dates &amp; Notes</label>
                      <textarea
                        name="specialRequests"
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Preferred dates, number of travelers, hotel tier, and interests..."
                        toolparamdescription="Travel dates, traveler count, and special requests"
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Sending...' : 'Request Tailored Quote'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </article>
        )}

        {page === 'terms' && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              <FileText className="w-4 h-4" />
              <span>Legal &amp; Booking Policy</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
              Terms of Service &amp; Booking Conditions
            </h1>
            <p>
              All private tours, transfers, accommodations, and curated experiences are operated by <strong>Signature Turkey Tours</strong>, an official TÜRSAB Class A Licensed Tour Operator (#15764-A) registered with the Turkish Ministry of Culture and Tourism.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">1. Deposits &amp; Final Payment</h2>
            <p>
              A 30% deposit secures private scholar guides, boutique accommodations, domestic airfare, and VIP Mercedes-Benz vehicles. The remaining 70% balance is due 30 days prior to arrival in Turkey.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">2. Cancellation &amp; Rescheduling</h2>
            <p>
              Cancellations made 45 or more days before arrival receive a 100% refund minus any issued non-refundable domestic flight tickets. Date adjustments are accommodated without administrative fees subject to hotel availability.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">3. Cappadocia Hot Air Balloon Weather Guarantee</h2>
            <p>
              Balloon launches are governed by the Turkish Directorate General of Civil Aviation (SHGM). If weather grounds your flight, we immediately prioritize rebooking on the next morning of your stay; if flights cannot operate during your stay, 100% of the balloon fee is refunded.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">4. Questions &amp; Support</h2>
            <p>
              Contact <a href="mailto:concierge@signatureturkeytours.com" className="text-amber-700 dark:text-amber-400 underline">concierge@signatureturkeytours.com</a> or <a href="tel:+905448362845" className="text-amber-700 dark:text-amber-400 underline">+90 544 836 28 45</a>.
            </p>
          </article>
        )}

        {page === 'privacy' && (
          <article className="space-y-5 text-sm leading-relaxed">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
              <Lock className="w-4 h-4" />
              <span>KVKK &amp; GDPR Privacy Notice</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif-luxury text-stone-900 dark:text-white">
              Privacy Policy
            </h1>
            <p>
              Signature Turkey Tours safeguards personal traveler data in compliance with Turkish Personal Data Protection Law (KVKK) and European GDPR standards.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">Data We Collect</h2>
            <p>
              We collect only the contact details and travel preferences you submit when requesting a proposal or booking a tour. Passport numbers are requested only after confirmation when legally required for domestic flights and hotel check-in.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">Use &amp; Retention</h2>
            <p>
              Personal information is used solely to prepare itineraries, execute confirmed travel bookings, and provide 24/7 concierge support. We never sell or share traveler data for third-party advertising.
            </p>
            <h2 className="text-lg font-bold text-stone-900 dark:text-white">Data Access &amp; Deletion Requests</h2>
            <p>
              To request a copy, correction, or deletion of your data, email <a href="mailto:concierge@signatureturkeytours.com" className="text-amber-700 dark:text-amber-400 underline">concierge@signatureturkeytours.com</a> or call <a href="tel:+905448362845" className="text-amber-700 dark:text-amber-400 underline">+90 544 836 28 45</a>.
            </p>
          </article>
        )}
      </div>
    </main>
  );
};
