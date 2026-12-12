import React, { useState } from 'react';
import { Check, Star } from 'lucide-react';
import { TourPackage, CurrencyCode, AccommodationTierType } from '../types';
import { formatPrice } from '../utils/currency';

interface TourCardProps {
  tour: TourPackage;
  activeCurrency: CurrencyCode;
  onSelectTour: (tour: TourPackage) => void;
  onQuickInquiry: (tour: TourPackage) => void;
}

const TIERS: { key: AccommodationTierType; label: string }[] = [
  { key: 'classic', label: 'Classic' },
  { key: 'comfort', label: 'Comfort' },
  { key: 'luxury', label: 'Luxury' },
];

export const TourCard: React.FC<TourCardProps> = ({
  tour,
  activeCurrency,
  onSelectTour,
  onQuickInquiry,
}) => {
  const [selectedTier, setSelectedTier] = useState<AccommodationTierType>('comfort');
  const currentPrice = tour.pricePerPersonUSD[selectedTier];

  return (
    <article className="group bg-white border border-stone-200 flex flex-col text-stone-900 transition-shadow duration-300 hover:shadow-[0_14px_36px_-16px_rgba(0,0,0,0.25)]">
      <button
        type="button"
        onClick={() => onSelectTour(tour)}
        className="relative block aspect-[16/10] overflow-hidden bg-stone-200 cursor-pointer"
        aria-label={`View itinerary: ${tour.title}`}
      >
        <img
          src={tour.heroImage}
          alt={tour.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
        {tour.badge && (
          <span className="absolute top-4 left-4 bg-white/95 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-stone-900">
            {tour.badge}
          </span>
        )}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
          <span className="text-[13px]">
            {tour.durationDays} days &middot; private journey
          </span>
          <span className="flex items-center gap-1 text-[13px]">
            <Star className="w-3.5 h-3.5 fill-white" />
            {tour.ratings.score} ({tour.ratings.reviewCount})
          </span>
        </div>
      </button>

      <div className="p-6 flex-1 flex flex-col">
        <div className="text-[12.5px] text-stone-500 line-clamp-1">{tour.destinations.join(', ')}</div>
        <h3 className="mt-1.5 font-serif text-[1.55rem] leading-tight text-stone-900">
          <button
            type="button"
            onClick={() => onSelectTour(tour)}
            className="text-left hover:text-sage transition-colors cursor-pointer"
          >
            {tour.title}
          </button>
        </h3>
        <p className="mt-2.5 text-sm leading-6 text-stone-600 line-clamp-2">{tour.tagline}</p>

        <ul className="mt-4 space-y-1.5">
          {tour.highlights.slice(0, 3).map((hl, i) => (
            <li key={i} className="flex items-start gap-2 text-[13px] text-stone-700">
              <Check className="w-3.5 h-3.5 text-sage shrink-0 mt-[3px]" />
              <span className="line-clamp-1">{hl}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          <div className="border-t border-stone-200 pt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.12em]" role="group" aria-label="Hotel style">
                {TIERS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSelectedTier(t.key)}
                    aria-pressed={selectedTier === t.key}
                    className={`pb-1 border-b-2 transition-colors cursor-pointer ${
                      selectedTier === t.key
                        ? 'border-khaki text-stone-900 font-semibold'
                        : 'border-transparent text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="mt-2 text-sm text-stone-600">
                from{' '}
                <span className="font-serif text-[1.6rem] text-stone-900">
                  {formatPrice(currentPrice, activeCurrency)}
                </span>{' '}
                pp
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                id={`view-itinerary-${tour.id}`}
                onClick={() => onSelectTour(tour)}
                className="btn-outline !px-4 !py-2.5 !text-[11px]"
              >
                Itinerary
              </button>
              <button
                type="button"
                id={`inquire-tour-${tour.id}`}
                onClick={() => onQuickInquiry(tour)}
                className="btn-sage !px-4 !py-2.5 !text-[11px]"
              >
                Enquire
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
