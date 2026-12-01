import { Manrope, Playfair_Display } from 'next/font/google';
import { headers } from 'next/headers';
import './globals.css';
import { createClient } from '../prismicio';

const manrope = Manrope({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-manrope',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-playfair',
  display: 'swap',
});

export async function generateMetadata() {
  const client = createClient();
  let settings = null;
  try {
    settings = await client.getSingle('settings');
  } catch (e) {
    // Ignore and fallback
  }

  const faviconUrl = settings?.data?.favicon?.url || '/favicon.ico';

  return {
    title: 'Dentamix | Premium zobārstniecības klīnika',
    description: 'Premium zobārstniecības klīnikas mājaslapa ar interaktīvu vizīšu pieteikšanas un speciālistu vizītkaršu sistēmu.',
    icons: {
      icon: faviconUrl,
    },
  };
}

function isLightColor(colorHex?: string): boolean {
  if (!colorHex) return false;
  const hex = colorHex.replace('#', '');
  if (hex.length !== 3 && hex.length !== 6) return false;
  
  let r = 0, g = 0, b = 0;
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else {
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  }
  
  // Calculate relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang?: string | string[] }>;
}) {
  const { lang } = await params;
  const nonce = (await headers()).get('x-nonce') || undefined;
  const resolvedLang = Array.isArray(lang) ? lang[0] : lang;
  const htmlLang = resolvedLang === 'en' ? 'en' : 'lv';

  const client = createClient();
  let settings = null;
  try {
    settings = await client.getSingle('settings');
  } catch (e) {
    // Ignore and fallback
  }

  const mainColor = settings?.data?.main_color || '#511B29';
  const headerColor = settings?.data?.header_color || '#511B29';
  const isHeaderLight = isLightColor(headerColor);

  return (
    <html lang={htmlLang} className={`${manrope.variable} ${playfairDisplay.variable}`}>
      <head>
        <link rel="alternate" type="text/markdown" title="LLM-friendly version" href="/llms.txt" />
        {/* Google tag (gtag.js) */}
        <script
          async
          nonce={nonce}
          src="https://www.googletagmanager.com/gtag/js?id=G-H5G60JK2JS"
        />
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-H5G60JK2JS');
            `,
          }}
        />
        <style dangerouslySetInnerHTML={{ __html: `
          :root {
            --main-color: ${mainColor};
            --header-color: ${headerColor};
          }
          
          /* Override background colors containing #511B29 */
          .bg-\\[\\#511B29\\] {
            background-color: var(--main-color) !important;
          }
          .hover\\:bg-\\[\\#5d1726\\]:hover {
            background-color: color-mix(in srgb, var(--main-color) 85%, black) !important;
          }
          
          /* Override text colors containing #511B29 */
          .text-\\[\\#511B29\\] {
            color: var(--main-color) !important;
          }
          .hover\\:text-\\[\\#5d1726\\]:hover {
            color: color-mix(in srgb, var(--main-color) 85%, black) !important;
          }
          .group:hover .group-hover\\:text-\\[\\#5d1726\\] {
            color: color-mix(in srgb, var(--main-color) 85%, black) !important;
          }
          
          /* Override border colors containing #511B29 */
          .border-\\[\\#511B29\\] {
            border-color: var(--main-color) !important;
          }
          .border-\\[\\#511B29\\]\\/30 {
            border-color: color-mix(in srgb, var(--main-color) 30%, transparent) !important;
          }
          .hover\\:border-\\[\\#511B29\\]:hover {
            border-color: var(--main-color) !important;
          }

          /* Override background opacity colors */
          .hover\\:bg-\\[\\#511B29\\]\\/5:hover {
            background-color: color-mix(in srgb, var(--main-color) 5%, transparent) !important;
          }
          .bg-\\[\\#f2dde1\\]\\/50 {
            background-color: color-mix(in srgb, var(--main-color) 15%, transparent) !important;
          }
          .hover\\:bg-\\[\\#f2dde1\\]:hover {
            background-color: color-mix(in srgb, var(--main-color) 25%, transparent) !important;
          }
          
          /* Override shadows */
          .shadow-\\[\\#511B29\\]\\/20 {
            box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--main-color) 20%, transparent), 0 4px 6px -4px color-mix(in srgb, var(--main-color) 20%, transparent) !important;
          }
          .shadow-\\[\\#511B29\\]\\/30 {
            box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--main-color) 30%, transparent), 0 4px 6px -4px color-mix(in srgb, var(--main-color) 30%, transparent) !important;
          }

          /* Header background overrides */
          header.sticky {
            background-color: var(--header-color) !important;
            border-bottom-color: color-mix(in srgb, var(--header-color) 80%, black) !important;
          }
          header.sticky div.overflow-hidden {
            background-color: var(--header-color) !important;
          }

          ${isHeaderLight ? `
            /* Adjust header text and link contrast for light backgrounds */
            header.sticky span.text-white, 
            header.sticky a.text-white\\/75,
            header.sticky button,
            header.sticky a {
              color: var(--main-color) !important;
            }
            header.sticky a.text-white\\/75:hover,
            header.sticky button:hover {
              color: color-mix(in srgb, var(--main-color) 80%, black) !important;
            }
            header.sticky .text-\\[\\#de7c8a\\] {
              color: color-mix(in srgb, var(--main-color) 80%, black) !important;
            }
            header.sticky button svg {
              stroke: var(--main-color) !important;
            }
            header.sticky #header-booking-btn {
              background-color: var(--main-color) !important;
              color: white !important;
            }
          ` : ''}
        ` }} />
      </head>
      <body className="antialiased text-[#1a1718] bg-[#fbf9f8] flex flex-col min-h-screen">
        {children}
      </body>
    </html>
  );
}
