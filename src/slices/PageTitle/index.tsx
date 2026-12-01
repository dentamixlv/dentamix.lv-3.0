'use client';

import React from 'react';
import { SliceComponentProps } from '@prismicio/react';
import { Content } from '@prismicio/client';
import { useParams } from 'next/navigation';

type PageTitleProps = SliceComponentProps<Content.PageTitleSlice>;

export default function PageTitle({ slice }: PageTitleProps) {
  const { primary } = slice;
  const params = useParams();
  const langList = params?.lang;
  const isEn = langList === 'en' || (Array.isArray(langList) && langList.length > 0 && langList[0] === 'en');

  const badgeText = primary.badge_text || (isEn ? 'DENTAMIC ADVANTAGES' : 'DENTAMIC PRIEKŠROCĪBAS');
  const title = primary.title || (isEn ? 'Page Title' : 'Lapas virsraksts');
  const subtitle = primary.subtitle || '';

  return (
    <div className="pt-8 pb-4 md:pt-12 md:pb-6 max-w-7xl mx-auto px-6">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-[0.625rem] font-extrabold uppercase tracking-widest text-[#de7c8a] mb-3 block">
          {badgeText}
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#511B29] tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base text-[#6a5b5e] mt-2 font-medium">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
