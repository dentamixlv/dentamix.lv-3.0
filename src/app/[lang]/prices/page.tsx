import React from 'react';
import { SliceZone } from '@prismicio/react';
import { components } from '../../../slices';
import { createClient } from '../../../prismicio';
import PricesClient from './PricesClient';
import { getPrismicLocale } from '../page';
import { getPricesFromGoogleSheets } from '../../../data/prices';
import { constructMetadata, SEOStructuredData } from '../../seoHelper';

interface PageProps {
  params: Promise<{
    lang?: string | string[];
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  const locale = getPrismicLocale(lang);
  const client = createClient();

  const uid = locale === 'en-us' ? 'prices' : 'cenas';
  let document = null;
  try {
    try {
      document = await client.getByUID('page', uid, { lang: locale });
    } catch (e) {
      const fallbackUid = uid === 'cenas' ? 'prices' : 'cenas';
      document = await client.getByUID('page', fallbackUid, { lang: locale });
    }
  } catch (error) {
    // Ignore and fallback
  }

  const fallback = locale === 'en-us' ? {
    title: 'Prices & Quality | Dentamix Dental Clinic',
    description: 'Clear and simple pricing with zero hidden fees and full cost transparency at Dentamix.',
  } : {
    title: 'Cenas un kvalitāte | Dentamix zobārstniecība',
    description: 'Skaidrs un saprotams cenrādis bez slēptiem maksājumiem ar pilnīgu izmaksu pārredzamību.',
  };

  return constructMetadata(document?.data, locale, fallback, { type: 'prices' });
}

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  const locale = getPrismicLocale(lang);
  const client = createClient();

  const uid = locale === 'en-us' ? 'prices' : 'cenas';
  const fallbackUid = uid === 'cenas' ? 'prices' : 'cenas';

  const [document, initialPriceItems] = await Promise.all([
    client
      .getByUID('page', uid, { lang: locale })
      .catch(() => client.getByUID('page', fallbackUid, { lang: locale }))
      .catch(() => {
        console.warn("No Prismic page document for 'prices' / 'cenas' found, falling back to standalone prices list.");
        return null;
      }),
    getPricesFromGoogleSheets(locale).catch(() => {
      console.warn("Failed to fetch Google Sheets prices server-side, client-side fallback will be used.");
      return [];
    }),
  ]);

  const slices = document?.data?.slices || null;

  const title = document?.data?.meta_title || (locale === 'en-us' ? 'Prices & Quality | Dentamix Dental Clinic' : 'Cenas un kvalitāte | Dentamix zobārstniecība');
  const description = document?.data?.meta_description || '';
  const imageUrl = document?.data?.schema_image?.url || null;

  const content = slices && slices.length > 0 ? (
    (() => {
      const lastSlice = slices[slices.length - 1];
      if (lastSlice.slice_type === 'cta_block') {
        const mainSlices = slices.slice(0, -1);
        return (
          <>
            <SliceZone slices={mainSlices} components={components} context={{ initialPriceItems }} />
            <SliceZone slices={[lastSlice]} components={components} context={{ initialPriceItems, isBottom: true }} />
          </>
        );
      }
      return <SliceZone slices={slices} components={components} context={{ initialPriceItems }} />;
    })()
  ) : (
    <PricesClient langCode={locale} initialPriceItems={initialPriceItems} />
  );

  return (
    <>
      <SEOStructuredData
        id="prices"
        title={title}
        description={description}
        imageUrl={imageUrl}
      />
      {content}
    </>
  );
}


