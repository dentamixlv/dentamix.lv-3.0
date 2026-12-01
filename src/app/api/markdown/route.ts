import { NextRequest } from 'next/server';
import { getBlogPosts, getClinics, getDoctors, getServices } from '../../../data';
import { getPricesFromGoogleSheets } from '../../../data/prices';

export const dynamic = 'force-dynamic';

function markdownResponse(body: string, status = 200) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Cache-Control': status === 200 ? 'public, max-age=300, s-maxage=300' : 'no-store',
    },
  });
}

function buildClinicBlock(locale: 'lv' | 'en-us') {
  const clinics = getClinics(locale);
  return clinics
    .map(
      (c) => `### ${c.name}
- **Address**: ${c.address}
- **Phone**: ${c.phone}
- **Email**: ${c.email}
- **Hours**: ${c.workHours.weekdays}; ${c.workHours.saturday}; ${c.workHours.sunday}`
    )
    .join('\n\n');
}

export async function GET(request: NextRequest) {
  const rawPath = request.nextUrl.searchParams.get('path') || '/';
  const normalized = rawPath === '/' ? '/' : rawPath.replace(/\/+$/, '');
  const isEn = normalized === '/en' || normalized.startsWith('/en/');
  const locale: 'lv' | 'en-us' = isEn ? 'en-us' : 'lv';
  const baseUrl = 'https://dentamix.lv';

  // Homepage
  if (normalized === '/' || normalized === '/lv' || normalized === '/en') {
    const services = getServices(locale);
    const doctors = getDoctors(locale).slice(0, 6);
    const md = isEn
      ? `# Dentamix | Premium Dental Clinic in Riga & Adazi

> Modern dentistry combining advanced technology with personalized care in Riga and Adazi, Latvia.

## When to Use Dentamix
- Booking dental appointments, hygiene visits, implants, orthodontics, or aesthetic restorations in Riga or Adazi.
- Checking transparent dental treatment prices (${baseUrl}/en/prices) or specialist profiles (${baseUrl}/en/doctors).

## Key Services
${services.map((s) => `- [${s.title}](${baseUrl}/en/services/${s.id}): ${s.description}`).join('\n')}

## Specialists
${doctors.map((d) => `- [${d.name}](${baseUrl}/en/doctors/${d.id}) — ${d.role}`).join('\n')}

## Clinics & Contacts
${buildClinicBlock('en-us')}

## Agent Resources
- [LLMs Directory](${baseUrl}/llms.txt)
- [Full Content](${baseUrl}/llms-full.txt)
- [Sitemap](${baseUrl}/sitemap.xml)
`
      : `# Dentamix | Premium zobārstniecības klīnika Rīgā un Ādažos

> Mūsdienīga zobārstniecība, kas apvieno jaunākās tehnoloģijas un individuālu pieeju Rīgā un Ādažos.

## Kad izmantot Dentamix
- Vizīšu pieteikšanai pie zobārsta, higiēnista, implantologa, ortodonta vai estētiskās zobārstniecības speciālista Rīgā un Ādažos.
- Pakalpojumu cenu (${baseUrl}/cenas) un speciālistu profilu (${baseUrl}/zobarsti) apskatei.

## Galvenie pakalpojumi
${services.map((s) => `- [${s.title}](${baseUrl}/pakalpojumi/${s.id}): ${s.description}`).join('\n')}

## Speciālisti
${doctors.map((d) => `- [${d.name}](${baseUrl}/zobarsti/${d.id}) — ${d.role}`).join('\n')}

## Klīnikas un kontakti
${buildClinicBlock('lv')}

## Resursi aģentiem
- [LLMs katalogs](${baseUrl}/llms.txt)
- [Pilns saturs](${baseUrl}/llms-full.txt)
- [Vietnes karte](${baseUrl}/sitemap.xml)
`;
    return markdownResponse(md, 200);
  }

  // Prices
  if (normalized === '/cenas' || normalized === '/lv/cenas' || normalized === '/en/prices') {
    const prices = await getPricesFromGoogleSheets(locale).catch(() => []);
    const lines = prices
      .map((p) => `- **${p.title}** (${p.category}): ${p.price}${p.description ? ` — ${p.description}` : ''}`)
      .join('\n');
    return markdownResponse(
      `# ${isEn ? 'Dentamix Prices' : 'Dentamix Cenas'}\n\n${lines || (isEn ? 'Price list available on site.' : 'Cenrādis pieejams mājaslapā.')}\n`,
      200
    );
  }

  // Services list
  if (normalized === '/pakalpojumi' || normalized === '/lv/pakalpojumi' || normalized === '/en/services') {
    const services = getServices(locale);
    return markdownResponse(
      `# ${isEn ? 'Dental Services' : 'Zobārstniecības pakalpojumi'}\n\n${services
        .map((s) => `- [${s.title}](${baseUrl}${isEn ? '/en/services' : '/pakalpojumi'}/${s.id}): ${s.description}`)
        .join('\n')}\n`,
      200
    );
  }

  // Doctors list
  if (normalized === '/zobarsti' || normalized === '/lv/zobarsti' || normalized === '/en/doctors') {
    const doctors = getDoctors(locale);
    return markdownResponse(
      `# ${isEn ? 'Our Dentists' : 'Mūsu zobārsti'}\n\n${doctors
        .map((d) => `- [${d.name}](${baseUrl}${isEn ? '/en/doctors' : '/zobarsti'}/${d.id}) (${d.role}): ${d.description}`)
        .join('\n')}\n`,
      200
    );
  }

  // Contacts / About / Blogs / Testimonials
  if (
    ['/par-mums', '/en/about', '/kontakti', '/en/contacts', '/blogs', '/en/blogs', '/atsauksmes', '/en/testimonials'].includes(
      normalized
    )
  ) {
    if (normalized.includes('kontakti') || normalized.includes('contacts')) {
      return markdownResponse(`# ${isEn ? 'Contacts' : 'Kontakti'}\n\n${buildClinicBlock(locale)}\n`, 200);
    }
    if (normalized.includes('blogs')) {
      const posts = getBlogPosts(locale);
      return markdownResponse(
        `# ${isEn ? 'Dentamix Blog' : 'Dentamix Blogs'}\n\n${posts
          .map((p) => `- [${p.title}](${baseUrl}${isEn ? '/en/blogs' : '/blogs'}/${p.id}): ${p.description}`)
          .join('\n')}\n`,
        200
      );
    }
    return markdownResponse(
      `# Dentamix\n\nSee [${baseUrl}/llms-full.txt](${baseUrl}/llms-full.txt) for complete clinic information.\n`,
      200
    );
  }

  // Service detail
  const serviceMatch = normalized.match(/^\/(?:en\/services|pakalpojumi)\/([^/]+)$/);
  if (serviceMatch) {
    const service = getServices(locale).find((s) => s.id === serviceMatch[1]);
    if (service) {
      return markdownResponse(
        `# ${service.title}\n\n${service.description}\n\n- **Duration**: ${service.duration}\n- **Price Range**: ${service.priceRange}\n\n${service.detailedInfo || ''}\n`,
        200
      );
    }
  }

  // Doctor detail
  const doctorMatch = normalized.match(/^\/(?:en\/doctors|zobarsti)\/([^/]+)$/);
  if (doctorMatch) {
    const doctor = getDoctors(locale).find((d) => d.id === doctorMatch[1]);
    if (doctor) {
      return markdownResponse(
        `# ${doctor.name}\n\n**${doctor.role}**\n\n${doctor.fullBio || doctor.description}\n`,
        200
      );
    }
  }

  // Blog detail
  const blogMatch = normalized.match(/^\/(?:en\/blogs|blogs)\/([^/]+)$/);
  if (blogMatch) {
    const post = getBlogPosts(locale).find((p) => p.id === blogMatch[1]);
    if (post) {
      const content = Array.isArray(post.detailedContent) ? post.detailedContent.join('\n\n') : '';
      return markdownResponse(`# ${post.title}\n\n${post.description}\n\n${content}\n`, 200);
    }
  }

  // Agent-friendly 404 Markdown response
  const notFoundMd = `# 404 Not Found

The requested path \`${normalized}\` does not exist on Dentamix.

## Helpful Resources
- [Home (Latvian)](${baseUrl}/)
- [Home (English)](${baseUrl}/en)
- [LLMs Directory](${baseUrl}/llms.txt)
- [Full Content Directory](${baseUrl}/llms-full.txt)
- [Sitemap](${baseUrl}/sitemap.xml)
`;
  return markdownResponse(notFoundMd, 404);
}
