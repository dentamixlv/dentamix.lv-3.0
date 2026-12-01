export const dynamic = 'force-static';

export async function GET() {
  const manifest = {
    name: 'dentamix-mcp',
    description:
      'Model Context Protocol (MCP) server for Dentamix Dental Clinic (Riga & Adazi, Latvia). Provides clinic contacts, services, specialists, and live treatment prices.',
    version: '1.0.0',
    transport: 'streamable-http',
    endpoint: 'https://dentamix.lv/api/mcp',
    tools: [
      {
        name: 'get_clinics',
        description: 'Get Dentamix clinic locations, addresses, phone numbers, email, and opening hours.',
      },
      {
        name: 'list_services',
        description: 'List dental services offered by Dentamix in Latvian (lv) or English (en-us).',
      },
      {
        name: 'list_doctors',
        description: 'List Dentamix dental specialists and their roles/qualifications.',
      },
      {
        name: 'get_prices',
        description: 'Get up-to-date dental procedure prices in EUR.',
      },
    ],
  };

  return Response.json(manifest, {
    headers: {
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
