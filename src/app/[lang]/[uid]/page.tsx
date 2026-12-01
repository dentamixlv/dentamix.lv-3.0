import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { components } from '../../../slices';
import { createClient } from '../../../prismicio';
import { getPrismicLocale } from '../page';
import { renderPageLayout } from '../../layoutHelper';
import { constructMetadata, SEOStructuredData, getAlternativeLanguageRedirect } from '../../seoHelper';
import { LanguageUpdater } from '../../../components/LanguageContext';

interface PageProps {
  params: Promise<{
    lang?: string | string[];
    uid: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { uid, lang } = await params;
  const locale = getPrismicLocale(lang);
  const client = createClient();

  let document = null;
  try {
    document = await client.getByUID('page', uid, { lang: locale });
  } catch (error) {
    // Ignore and fallback
  }

  let alternateUid = undefined;
  if (document && Array.isArray(document.alternate_languages)) {
    const alt = document.alternate_languages.find((a: any) => a.lang === (locale === 'en-us' ? 'lv' : 'en-us'));
    if (alt && alt.uid) {
      alternateUid = alt.uid;
    }
  }

  return constructMetadata(document?.data, locale, {
    title: 'Dentamix',
    description: '',
  }, {
    type: 'custom-page',
    id: uid,
    alternateUid,
  });
}

export default async function Page({ params }: PageProps) {
  const { uid, lang } = await params;
  const locale = getPrismicLocale(lang);
  const client = createClient();

  let document = null;
  try {
    document = await client.getByUID('page', uid, { lang: locale });
  } catch (error) {
    console.warn(`Prismic document of type page with UID "${uid}" not found.`, error);
  }

  if (!document) {
    const redirectUrl = await getAlternativeLanguageRedirect({
      client,
      id: uid,
      currentLocale: locale,
      pageType: 'page',
      routeType: 'page',
    });
    if (redirectUrl) {
      redirect(redirectUrl);
    }
  }

  // Only pre-fetch collection data for slices actually present on this page
  const pageSlices = document?.data?.slices || [];
  const sliceTypes = new Set(pageSlices.map((s: any) => s.slice_type));
  const needsServices = sliceTypes.has('service_page');
  const needsBlogs = sliceTypes.has('blog_grid') || sliceTypes.has('blog_page');
  const needsTestimonials = sliceTypes.has('testimonial_grid') || sliceTypes.has('testimonial_block');

  let prismicServices = null;
  let prismicBlogPosts = null;
  let prismicTestimonials = null;
  if (needsServices || needsBlogs || needsTestimonials) {
    try {
      const [servicesRes, blogsRes, testimonialsRes] = await Promise.all([
        needsServices ? client.getAllByType('service', { lang: locale }).catch(() => []) : Promise.resolve(null),
        needsBlogs ? client.getAllByType('blog_post', { lang: locale }).catch(() => []) : Promise.resolve(null),
        needsTestimonials ? client.getAllByType('testimonial', { lang: locale }).catch(() => []) : Promise.resolve(null),
      ]);
      prismicServices = servicesRes;
      prismicBlogPosts = blogsRes;
      prismicTestimonials = testimonialsRes;
    } catch (err) {
      console.warn("Failed to pre-fetch static slice data on server", err);
    }
  }

  let alternateLanguageUrl = null;
  if (document && Array.isArray(document.alternate_languages)) {
    const alt = document.alternate_languages.find((a: any) => a.lang === (locale === 'en-us' ? 'lv' : 'en-us'));
    if (alt && alt.uid) {
      if (locale === 'en-us') {
        alternateLanguageUrl = `/${alt.uid}`;
      } else {
        alternateLanguageUrl = `/en/${alt.uid}`;
      }
    }
  }

  if (document && document.data?.slices && document.data.slices.length > 0) {
    const title = document.data.meta_title || 'Dentamix';
    const description = document.data.meta_description || '';
    const imageUrl = document.data.schema_image?.url || null;

    return (
      <>
        <LanguageUpdater url={alternateLanguageUrl} />
        <SEOStructuredData
          id={`page-${uid}`}
          title={title}
          description={description}
          imageUrl={imageUrl}
        />
        {renderPageLayout(document.data.slices, components, {}, { prismicServices, prismicBlogPosts, prismicTestimonials })}
      </>
    );
  }

  notFound();
}
