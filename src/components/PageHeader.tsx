import React from 'react';
import { ChevronRight } from 'lucide-react';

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
    <div className="bg-parchment border-b border-stone-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-12 sm:pb-14">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12px] text-stone-500">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="hover:text-stone-900 underline-offset-2 hover:underline"
          >
            Home
          </a>
          <ChevronRight className="w-3 h-3 text-stone-400" />
          <span className="text-stone-800">{breadcrumb}</span>
        </nav>

        <div className="mt-8 sm:mt-10 text-center max-w-3xl mx-auto">
          <div className="eyebrow">{badge}</div>
          <h1 className="mt-3 font-serif text-[2.2rem] sm:text-[2.8rem] leading-[1.1] text-stone-900 font-normal">
            {title}
          </h1>
          <div className="mx-auto mt-5 w-16 h-[2px] bg-khaki" />
          <p className="mt-5 text-[15px] leading-7 text-stone-700">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};
