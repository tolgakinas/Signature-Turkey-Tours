import React from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';

interface PageHeaderProps {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumb: string;
  onNavigate: (path: string) => void;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badge,
  title,
  subtitle,
  breadcrumb,
  onNavigate,
}) => {
  return (
    <div className="bg-stone-100 dark:bg-stone-900/90 border-b border-stone-200 dark:border-stone-800 py-10 sm:py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto space-y-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
          <span className="text-stone-800 dark:text-stone-200 font-semibold">{breadcrumb}</span>
        </nav>

        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif-luxury text-stone-900 dark:text-white tracking-tight">
          {title}
        </h1>

        <p className="text-sm sm:text-base text-stone-600 dark:text-stone-300 max-w-3xl font-light leading-relaxed">
          {subtitle}
        </p>
      </div>
    </div>
  );
};
