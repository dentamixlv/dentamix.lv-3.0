import React from 'react';
import dynamic from 'next/dynamic';
import Header from '../../components/Header';
import { createClient } from '../../prismicio';
import { getPrismicLocale } from './page';
import { LanguageProvider } from '../../components/LanguageContext';
import ConvexClientProvider from '../../components/ConvexClientProvider';
import ClientChatAssistant from '../../components/ClientChatAssistant';

const Footer = dynamic(() => import('../../components/Footer'), {
  ssr: true,
});

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{
    lang?: string | string[];
  }>;
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { lang } = await params;
  const locale = getPrismicLocale(lang);
  const client = createClient();
  const htmlLang = locale === 'en-us' ? 'en' : 'lv';

  const [menuDoc, footerDoc] = await Promise.all([
    client.getSingle('menu', { lang: locale }).catch(() => {
      console.warn(`Prismic Menu document not found for locale "${locale}", using local fallback translations.`);
      return null;
    }),
    client.getSingle('footer', { lang: locale }).catch(() => {
      console.warn(`Prismic Footer document not found for locale "${locale}", using local fallback translations.`);
      return null;
    }),
  ]);

  let menuData = null;
  if (menuDoc) {
    menuData = {
      logoText: menuDoc.data.logo_text || undefined,
      logoImage: menuDoc.data.logo_image || undefined,
      phoneNumber: menuDoc.data.phone_number || undefined,
      bookingButtonText: menuDoc.data.booking_button_text || undefined,
      whatsappCtaText: menuDoc.data.whatsapp_cta_text || undefined,
      whatsappLinkUrl: menuDoc.data.whatsapp_link_url || undefined,
      bookingText: menuDoc.data.booking_text || undefined,
      bookingUrl: menuDoc.data.booking_url || undefined,
      menuLinks: Array.isArray(menuDoc.data.menu_links)
        ? menuDoc.data.menu_links
            .filter((link: any) => link.label || link.path)
            .map((link: any) => ({
              label: link.label || '',
              path: link.path || '',
            }))
        : undefined,
    };
  }

  let footerData = null;
  if (footerDoc) {
    footerData = {
      logoText: footerDoc.data.logo_text || undefined,
      logoImage: footerDoc.data.logo_image || undefined,
      description: footerDoc.data.description || undefined,
      clinicsTitle: footerDoc.data.clinics_column_title || undefined,
      workingHoursTitle: footerDoc.data.working_hours_column_title || undefined,
      clinics: Array.isArray(footerDoc.data.clinics)
        ? footerDoc.data.clinics
            .filter((c: any) => c.name || c.address)
            .map((c: any) => ({
              name: c.name || '',
              address: c.address || '',
              phone: c.phone || '',
              whatsappText: c.whatsapp_text || undefined,
              whatsappUrl: c.whatsapp_url || undefined,
              email: c.email || '',
              workHoursWeekdays: c.work_hours_weekdays || '',
              workHoursSaturday: c.work_hours_saturday || '',
              workHoursSunday: c.work_hours_sunday || '',
              labelWeekdays: c.label_weekdays || undefined,
              labelSaturday: c.label_saturday || undefined,
              labelSunday: c.label_sunday || undefined,
              accessibilityAlert: c.accessibility_alert || undefined,
              accessibilityAlertSecond: c.accessibility_alert_second || undefined,
              mapTitle: c.map_title || undefined,
              mapUrl: c.map_url || undefined,
              wazeTitle: c.waze_title || undefined,
              wazeUrl: c.waze_url || undefined,
              reviewTitle: c.review_title || undefined,
              reviewUrl: c.review_url || undefined,
            }))
        : undefined,
      copyrightText: footerDoc.data.copyright_text || undefined,
      privacyPolicyLabel: footerDoc.data.privacy_policy_label || undefined,
      privacyPolicyLink: footerDoc.data.privacy_policy_link || undefined,
      cookiePolicyLabel: footerDoc.data.cookie_policy_label || undefined,
      cookiePolicyLink: footerDoc.data.cookie_policy_link || undefined,
    };
  }

  return (
    <LanguageProvider>
      <ConvexClientProvider>
        <Header 
          logoText={menuData?.logoText}
          logoImage={menuData?.logoImage}
          phoneNumber={menuData?.phoneNumber}
          bookingButtonText={menuData?.bookingButtonText}
          menuLinks={menuData?.menuLinks}
          whatsappCtaText={menuData?.whatsappCtaText}
          whatsappLinkUrl={menuData?.whatsappLinkUrl}
          bookingText={menuData?.bookingText}
          bookingUrl={menuData?.bookingUrl}
        />
        <main className="flex-grow">
          {children}
        </main>
        <Footer 
          logoText={footerData?.logoText}
          logoImage={footerData?.logoImage}
          description={footerData?.description}
          clinicsTitle={footerData?.clinicsTitle}
          workingHoursTitle={footerData?.workingHoursTitle}
          clinics={footerData?.clinics}
          copyrightText={footerData?.copyrightText}
          privacyPolicyLabel={footerData?.privacyPolicyLabel}
          privacyPolicyLink={footerData?.privacyPolicyLink}
          cookiePolicyLabel={footerData?.cookiePolicyLabel}
          cookiePolicyLink={footerData?.cookiePolicyLink}
        />
        <ClientChatAssistant />
      </ConvexClientProvider>
    </LanguageProvider>
  );
}
