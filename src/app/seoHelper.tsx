import React from 'react';
import { Metadata } from 'next';
import { getClinics } from '../data';

interface SeoData {
  meta_title?: string | null;
  meta_description?: string | null;
  schema_image?: {
    url?: string | null;
    alt?: string | null;
  } | null;
  og_image?: {
    url?: string | null;
    alt?: string | null;
  } | null;
}

interface StructuredDataProps {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  url?: string;
}

export interface RouteInfo {
  type: 'home' | 'about' | 'services' | 'service-detail' | 'doctors' | 'doctor-detail' | 'blogs' | 'blog-detail' | 'prices' | 'contacts' | 'testimonials' | 'custom-page';
  id?: string;
  alternateUid?: string;
}

interface DentistStructuredDataProps {
  locale: string;
  prismicClinics?: any[] | null;
  settingsData?: any;
}

/**
 * Renders structured data (JSON-LD WebPage schema) using Next.js Script component.
 * It filters out empty or invalid properties like schema_image to avoid Google Rich Results validation issues.
 */
export function SEOStructuredData({
  id,
  title,
  description,
  imageUrl,
  url,
}: StructuredDataProps) {
  // Construct schema dynamically to prevent any null or empty keys
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": title,
    "description": description,
  };

  if (imageUrl && imageUrl.trim() !== '') {
    schema["image"] = imageUrl;
  }
  if (url && url.trim() !== '') {
    schema["url"] = url;
  }

  return (
    <script
      id={`jsonld-seo-${id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function parseDateSafe(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const timestamp = Date.parse(dateStr);
  if (!isNaN(timestamp)) {
    return new Date(timestamp).toISOString();
  }
  
  try {
    const cleanStr = dateStr.replace(',', '').trim();
    const parts = cleanStr.split(/\s+/);
    if (parts.length === 3) {
      const day = parseInt(parts[0].replace('.', ''));
      const monthStr = parts[1].toLowerCase();
      const year = parseInt(parts[2]);
      
      const months: Record<string, number> = {
        janvāris: 0, janvaris: 0, jan: 0,
        februāris: 1, februaris: 1, feb: 1,
        marts: 2, mar: 2,
        aprīlis: 3, aprilis: 3, apr: 3,
        maijs: 4, mai: 4, may: 4,
        jūnijs: 5, junijs: 5, jun: 5,
        jūlijs: 6, julijs: 6, jul: 6,
        augusts: 7, aug: 7,
        septembris: 8, sep: 8,
        oktobris: 9, okt: 9, oct: 9,
        novembris: 10, nov: 10,
        decembris: 11, dec: 11,
      };
      
      let month = 4;
      for (const key in months) {
        if (monthStr.startsWith(key)) {
          month = months[key];
          break;
        }
      }
      
      if (!isNaN(day) && !isNaN(year)) {
        return new Date(year, month, day).toISOString();
      }
    }
  } catch (e) {
    // Ignore
  }
  return null;
}

interface BlogPostStructuredDataProps {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  url?: string;
  datePublished?: string | null;
  dateModified?: string | null;
  authorName?: string | null;
}

/**
 * Renders structured data (JSON-LD BlogPosting schema) using Next.js Script component.
 */
export function SEOBlogPostStructuredData({
  id,
  title,
  description,
  imageUrl,
  url,
  datePublished,
  dateModified,
  authorName,
}: BlogPostStructuredDataProps) {
  const publishedIso = parseDateSafe(datePublished);
  const modifiedIso = parseDateSafe(dateModified);

  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": title,
    "description": description,
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": url || "https://dentamix.lv",
    },
    "publisher": {
      "@type": "Dentist",
      "name": "Dentamix",
      "logo": {
        "@type": "ImageObject",
        "url": "https://dentamix.lv/favicon.ico",
      },
    },
  };

  if (imageUrl && imageUrl.trim() !== '') {
    schema["image"] = imageUrl;
  }
  if (publishedIso) {
    schema["datePublished"] = publishedIso;
  }
  if (modifiedIso) {
    schema["dateModified"] = modifiedIso;
  }
  if (authorName && authorName.trim() !== '') {
    schema["author"] = {
      "@type": "Person",
      "name": authorName,
    };
  }

  return (
    <script
      id={`jsonld-blog-seo-${id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface MedicalProcedureStructuredDataProps {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  url?: string;
}

/**
 * Renders structured data (JSON-LD MedicalProcedure schema) using Next.js Script component.
 */
export function SEOMedicalProcedureStructuredData({
  id,
  title,
  description,
  imageUrl,
  url,
}: MedicalProcedureStructuredDataProps) {
  const schema: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    "name": title,
    "description": description,
    "bodyLocation": "Mouth",
  };

  if (imageUrl && imageUrl.trim() !== '') {
    schema["image"] = imageUrl;
  }
  if (url && url.trim() !== '') {
    schema["url"] = url;
  }

  return (
    <script
      id={`jsonld-procedure-seo-${id}`}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Renders structured data (JSON-LD Dentist schema) using Next.js Script component.
 * Supports dynamic clinics fetched from Prismic (the footer doc) with a static fallback.
 */
export function SEODentistStructuredData({ locale, prismicClinics, settingsData }: DentistStructuredDataProps) {
  const isEn = locale === 'en-us';
  
  let rawClinics: any[] = [];
  if (prismicClinics && prismicClinics.length > 0) {
    rawClinics = prismicClinics;
  } else {
    rawClinics = getClinics(locale);
  }

  // Extract dynamic rating data from Prismic settings doc
  const ratingValue = settingsData?.schema_dentist_rating_value || null;
  const reviewCount = settingsData?.schema_dentist_review_count || null;
  const priceRange = settingsData?.schema_dentist_price_range || "$$";

  const schemas = rawClinics.map((clinic) => {
    const isAdazi = clinic.id === 'adazi' || (clinic.name && (clinic.name.toLowerCase().includes('ādaži') || clinic.name.toLowerCase().includes('adazi')));
    const siteUrl = isEn ? "https://dentamix.lv/en" : "https://dentamix.lv";
    
    // Try to extract street address, city, postal code from clinic.address if it exists
    let streetAddress = clinic.address || '';
    let addressLocality = isAdazi ? (isEn ? 'Adazi' : 'Ādaži') : (isEn ? 'Riga' : 'Rīga');
    let postalCode = isAdazi ? 'LV-2164' : 'LV-1001';
    
    if (clinic.address && clinic.address.includes(',')) {
      const parts = clinic.address.split(',');
      if (parts.length >= 3) {
        streetAddress = parts[0].trim();
        addressLocality = parts[1].trim();
        postalCode = parts[2].trim();
      }
    }

    // Build OpeningHoursSpecification dynamically
    const openingHours: any[] = [];
    
    const wd = clinic.work_hours_weekdays || clinic.workHoursWeekdays || clinic.workHours?.weekdays || '';
    if (wd) {
      const match = wd.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
      if (match) {
        openingHours.push({
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": match[1],
          "closes": match[2]
        });
      }
    } else {
      openingHours.push({
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "09:00",
        "closes": isAdazi ? "18:00" : "19:00"
      });
    }

    const sat = clinic.work_hours_saturday || clinic.workHoursSaturday || clinic.workHours?.saturday || '';
    if (sat && !sat.toLowerCase().includes('slēgts') && !sat.toLowerCase().includes('closed')) {
      const match = sat.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
      if (match) {
        openingHours.push({
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Saturday"],
          "opens": match[1],
          "closes": match[2]
        });
      }
    } else if (!isAdazi && !sat) {
      openingHours.push({
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Saturday"],
        "opens": "10:00",
        "closes": "15:00"
      });
    }

    const sun = clinic.work_hours_sunday || clinic.workHoursSunday || clinic.workHours?.sunday || '';
    if (sun && !sun.toLowerCase().includes('slēgts') && !sun.toLowerCase().includes('closed')) {
      const match = sun.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
      if (match) {
        openingHours.push({
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Sunday"],
          "opens": match[1],
          "closes": match[2]
        });
      }
    }

    const clinicPhone = clinic.phone || "+371 29419999";
    const clinicEmail = clinic.email || "info@dentamix.lv";
    const clinicSchema: Record<string, any> = {
      "@context": "https://schema.org",
      "@type": ["Dentist", "MedicalOrganization"],
      "@id": `${siteUrl}/#clinic-${isAdazi ? 'adazi' : 'riga'}`,
      "name": clinic.name || (isAdazi ? "Dentamix Ādaži" : "Dentamix Rīga"),
      "description": isEn
        ? "Premium dental clinic in Riga and Adazi offering aesthetic dentistry, dental implants, orthodontics, endodontics, and oral hygiene."
        : "Premium zobārstniecības klīnika Rīgā un Ādažos — estētiskā zobārstniecība, zobu implanti, ortodontija, endodontija un mutes higiēna.",
      "telephone": clinicPhone,
      "email": clinicEmail,
      "url": siteUrl,
      "logo": "https://dentamix.lv/favicon.ico",
      "image": "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800",
      "priceRange": priceRange,
      "knowsAbout": isEn
        ? ["Dentistry", "Dental Implants", "Aesthetic Dentistry", "Orthodontics", "Oral Hygiene"]
        : ["Zobārstniecība", "Zobu implanti", "Estētiskā zobārstniecība", "Ortodontija", "Zobu higiēna"],
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": clinicPhone,
        "email": clinicEmail,
        "contactType": "customer service",
        "availableLanguage": ["Latvian", "English"]
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": streetAddress,
        "addressLocality": addressLocality,
        "postalCode": postalCode,
        "addressCountry": "LV"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": isAdazi ? 57.0725451 : 56.9585641,
        "longitude": isAdazi ? 24.3257538 : 24.1313913
      },
      "openingHoursSpecification": openingHours
    };

    // Safe aggregate rating injection: hide if rating/reviews are 0, null, or invalid
    const numRating = ratingValue ? Number(ratingValue) : 0;
    const numReviews = reviewCount ? Number(reviewCount) : 0;
    
    if (
      ratingValue && 
      reviewCount && 
      !isNaN(numRating) && 
      !isNaN(numReviews) && 
      numRating > 0 && 
      numReviews > 0
    ) {
      clinicSchema["aggregateRating"] = {
        "@type": "AggregateRating",
        "ratingValue": numRating.toString(),
        "reviewCount": numReviews.toString(),
        "bestRating": "5",
        "worstRating": "1"
      };
    }

    return clinicSchema;
  });

  return (
    <script
      id="jsonld-dentist-seo"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
    />
  );
}

/**
 * Resolves standard routes paths for canonical/hreflang tags
 */
function getRoutePaths(locale: string, routeInfo?: RouteInfo): { currentPath: string; alternatePath: string } | null {
  if (!routeInfo) return null;
  
  const isEn = locale === 'en-us';
  const id = routeInfo.id || '';
  const altUid = routeInfo.alternateUid || '';
  
  let currentPath = '';
  let alternatePath = '';
  
  switch (routeInfo.type) {
    case 'home':
      currentPath = isEn ? '/en' : '/';
      alternatePath = isEn ? '/' : '/en';
      break;
    case 'about':
      currentPath = isEn ? '/en/about' : '/par-mums';
      alternatePath = isEn ? '/par-mums' : '/en/about';
      break;
    case 'services':
      currentPath = isEn ? '/en/services' : '/pakalpojumi';
      alternatePath = isEn ? '/pakalpojumi' : '/en/services';
      break;
    case 'service-detail':
      currentPath = isEn ? `/en/services/${id}` : `/pakalpojumi/${id}`;
      alternatePath = isEn ? `/pakalpojumi/${id}` : `/en/services/${id}`;
      break;
    case 'doctors':
      currentPath = isEn ? '/en/doctors' : '/zobarsti';
      alternatePath = isEn ? '/zobarsti' : '/en/doctors';
      break;
    case 'doctor-detail':
      currentPath = isEn ? `/en/doctors/${id}` : `/zobarsti/${id}`;
      alternatePath = isEn ? `/zobarsti/${id}` : `/en/doctors/${id}`;
      break;
    case 'blogs':
      currentPath = isEn ? '/en/blogs' : '/blogs';
      alternatePath = isEn ? '/blogs' : '/en/blogs';
      break;
    case 'blog-detail':
      currentPath = isEn ? `/en/blogs/${id}` : `/blogs/${id}`;
      alternatePath = isEn ? `/blogs/${id}` : `/en/blogs/${id}`;
      break;
    case 'prices':
      currentPath = isEn ? '/en/prices' : '/cenas';
      alternatePath = isEn ? '/cenas' : '/en/prices';
      break;
    case 'contacts':
      currentPath = isEn ? '/en/contacts' : '/kontakti';
      alternatePath = isEn ? '/kontakti' : '/en/contacts';
      break;
    case 'testimonials':
      currentPath = isEn ? '/en/testimonials' : '/atsauksmes';
      alternatePath = isEn ? '/atsauksmes' : '/en/testimonials';
      break;
    case 'custom-page':
      if (isEn) {
        currentPath = `/en/${id}`;
        alternatePath = altUid ? `/${altUid}` : `/${id}`;
      } else {
        currentPath = `/${id}`;
        alternatePath = altUid ? `/en/${altUid}` : `/en/${id}`;
      }
      break;
    default:
      return null;
  }
  
  return { currentPath, alternatePath };
}

/**
 * Helper to append optimization URL parameters for Imgix/Prismic and Unsplash OpenGraph images.
 */
function optimizeOgImageUrl(url: string): string {
  if (!url) return '';
  const isImgix = url.includes('prismic.io') || url.includes('unsplash.com') || url.includes('imgix');
  if (isImgix) {
    try {
      const urlObj = new URL(url);
      urlObj.searchParams.set('w', '1200');
      urlObj.searchParams.set('h', '630');
      urlObj.searchParams.set('fit', 'crop');
      urlObj.searchParams.set('auto', 'format,compress');
      return urlObj.toString();
    } catch (e) {
      const separator = url.includes('?') ? '&' : '?';
      return `${url}${separator}w=1200&h=630&fit=crop`;
    }
  }
  return url;
}

/**
 * Utility to generate Next.js Metadata for SEO/OpenGraph/Twitter
 */
export function constructMetadata(
  data: SeoData | undefined | null,
  locale: string,
  fallback: { title: string; description: string },
  routeInfo?: RouteInfo
): Metadata {
  const title = data?.meta_title || fallback.title;
  const description = data?.meta_description || fallback.description;
  const ogImageUrl = optimizeOgImageUrl(data?.og_image?.url || '');
  const ogImageAlt = data?.og_image?.alt || title;

  const localeCode = locale === 'en-us' ? 'en_US' : 'lv_LV';
  const baseUrl = 'https://dentamix.lv';
  
  const routePaths = getRoutePaths(locale, routeInfo);
  const alternates: Metadata['alternates'] = {};
  
  if (routePaths) {
    const getCleanUrl = (path: string) => {
      let fullUrl = `${baseUrl}${path}`;
      // Clean duplicate slashes
      fullUrl = fullUrl.replace(/([^:]\/)\/+/g, "$1");
      // Remove trailing slash for non-root paths
      if (fullUrl.endsWith('/') && fullUrl !== 'https://dentamix.lv/') {
        fullUrl = fullUrl.slice(0, -1);
      }
      return fullUrl;
    };

    const lvUrl = getCleanUrl(locale === 'en-us' ? routePaths.alternatePath : routePaths.currentPath);
    const enUrl = getCleanUrl(locale === 'en-us' ? routePaths.currentPath : routePaths.alternatePath);
    const defaultUrl = getCleanUrl(locale === 'en-us' ? routePaths.alternatePath : routePaths.currentPath);

    alternates.canonical = getCleanUrl(routePaths.currentPath);
    alternates.languages = {
      'lv-LV': lvUrl,
      'en-US': enUrl,
      'x-default': defaultUrl,
    };
  }

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    openGraph: {
      title,
      description,
      locale: localeCode,
      type: 'website',
      ...(ogImageUrl ? {
        images: [
          {
            url: ogImageUrl,
            alt: ogImageAlt,
          }
        ]
      } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(ogImageUrl ? {
        images: [ogImageUrl],
      } : {}),
    },
    ...(routePaths ? { alternates } : {}),
  };
}

/**
 * Resolves the correct alternative language URL for a missing document.
 * Queries the document in the alternative locale, reads its alternate_languages reference,
 * and builds the correct path segment.
 */
export async function getAlternativeLanguageRedirect({
  client,
  id,
  currentLocale,
  pageType = 'page',
  routeType,
}: {
  client: any;
  id: string;
  currentLocale: string;
  pageType?: string;
  routeType: 'services' | 'page' | 'doctors' | 'blogs';
}): Promise<string | null> {
  try {
    const otherLocale = currentLocale === 'en-us' ? 'lv' : 'en-us';
    const otherDoc = await client.getByUID(pageType, id, { lang: otherLocale });
    if (otherDoc && Array.isArray(otherDoc.alternate_languages)) {
      const alt = otherDoc.alternate_languages.find((a: any) => a.lang === currentLocale);
      if (alt && alt.uid) {
        if (currentLocale === 'en-us') {
          if (routeType === 'page') return `/en/${alt.uid}`;
          return `/en/${routeType}/${alt.uid}`;
        } else {
          if (routeType === 'services') return `/pakalpojumi/${alt.uid}`;
          if (routeType === 'doctors') return `/zobarsti/${alt.uid}`;
          if (routeType === 'blogs') return `/blogs/${alt.uid}`;
          return `/${alt.uid}`;
        }
      }
    }
  } catch (e) {
    // Ignore and return null
  }
  return null;
}

