import { NextRequest } from 'next/server';
import { getClinics, getDoctors, getServices } from '../../../data';
import { getPricesFromGoogleSheets } from '../../../data/prices';

export const dynamic = 'force-dynamic';

const SERVER_INFO = {
  name: 'dentamix-mcp',
  version: '1.0.0',
};

const TOOLS = [
  {
    name: 'get_clinics',
    description:
      'Get Dentamix Dental Clinic branch addresses, phone numbers, email, and working hours in Riga and Adazi.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: {
          type: 'string',
          enum: ['lv', 'en-us'],
          description: 'Language locale ("lv" for Latvian, "en-us" for English). Defaults to "lv".',
        },
      },
    },
  },
  {
    name: 'list_services',
    description: 'List dental services offered by Dentamix Dental Clinic.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: {
          type: 'string',
          enum: ['lv', 'en-us'],
          description: 'Language locale ("lv" for Latvian, "en-us" for English). Defaults to "lv".',
        },
      },
    },
  },
  {
    name: 'list_doctors',
    description: 'List dental specialists at Dentamix Dental Clinic.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: {
          type: 'string',
          enum: ['lv', 'en-us'],
          description: 'Language locale ("lv" for Latvian, "en-us" for English). Defaults to "lv".',
        },
      },
    },
  },
  {
    name: 'get_prices',
    description: 'Get current dental treatment prices in EUR from the Dentamix pricelist.',
    inputSchema: {
      type: 'object',
      properties: {
        locale: {
          type: 'string',
          enum: ['lv', 'en-us'],
          description: 'Language locale ("lv" for Latvian, "en-us" for English). Defaults to "lv".',
        },
        category: {
          type: 'string',
          description: 'Optional case-insensitive category filter.',
        },
      },
    },
  },
];

function jsonRpcError(id: unknown, code: number, message: string) {
  return Response.json(
    { jsonrpc: '2.0', id: id ?? null, error: { code, message } },
    { status: code === -32700 ? 400 : 200 }
  );
}

export async function GET() {
  return Response.json({
    ...SERVER_INFO,
    protocolVersion: '2025-03-26',
    transport: 'streamable-http',
    tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
  });
}

export async function POST(request: NextRequest) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return jsonRpcError(null, -32700, 'Parse error');
  }

  const { id, method, params } = body || {};

  if (method === 'initialize') {
    return Response.json({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      },
    });
  }

  if (method === 'notifications/initialized') {
    return new Response(null, { status: 202 });
  }

  if (method === 'tools/list') {
    return Response.json({
      jsonrpc: '2.0',
      id,
      result: { tools: TOOLS },
    });
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};
    const locale: 'lv' | 'en-us' = args.locale === 'en-us' ? 'en-us' : 'lv';

    let payload: unknown;
    if (toolName === 'get_clinics') {
      payload = getClinics(locale);
    } else if (toolName === 'list_services') {
      payload = getServices(locale);
    } else if (toolName === 'list_doctors') {
      payload = getDoctors(locale);
    } else if (toolName === 'get_prices') {
      const prices = await getPricesFromGoogleSheets(locale);
      const filter = typeof args.category === 'string' ? args.category.trim().toLowerCase() : '';
      payload = filter
        ? prices.filter((p) => p.category.toLowerCase().includes(filter))
        : prices;
    } else {
      return jsonRpcError(id, -32601, `Unknown tool: ${String(toolName)}`);
    }

    return Response.json({
      jsonrpc: '2.0',
      id,
      result: {
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
      },
    });
  }

  return jsonRpcError(id, -32601, `Method not found: ${String(method)}`);
}
