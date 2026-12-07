import { NextResponse } from 'next/server';
import { APP_VERSION, AUTHOR_NAME, AUTHOR_URL, REPO_URL, SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

// OpenAPI 3.0 specification for DOR101 API
const openApiSpec = {
  openapi: '3.0.0',
  info: {
    title: 'DOR101 API',
    version: APP_VERSION,
    description: 'Read-only public JSON API for Dorchester 101 — Community Resource Hub for Dorchester, Boston residents.',
    contact: {
      name: AUTHOR_NAME,
      url: AUTHOR_URL,
    },
    license: {
      name: 'MIT',
      url: `${REPO_URL}/blob/main/LICENSE`,
    },
  },
  servers: [
    { url: SITE_URL, description: 'Configured site origin' },
  ],
  paths: {
    '/api/news': {
      get: {
        summary: 'Get news articles',
        description: 'Fetches headlines and short excerpts from public RSS feeds related to Dorchester and Boston.',
        operationId: 'getNews',
        tags: ['News'],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    articles: { type: 'array', items: { $ref: '#/components/schemas/Article' } },
                    feeds: { type: 'array', items: { $ref: '#/components/schemas/NewsSource' } },
                    lastUpdated: { type: 'string', format: 'date-time' },
                    refreshInterval: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/notifications': {
      get: {
        summary: 'Get derived notifications',
        description: 'Fetches derived notifications based on live MBTA alerts and recorded opening hours. Read/unread state stays local in the visitor browser.',
        operationId: 'getNotifications',
        tags: ['Notifications'],
        responses: {
          '200': {
            description: 'Successful response',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    notifications: { type: 'array', items: { $ref: '#/components/schemas/Notification' } },
                    total: { type: 'integer' },
                    generatedAt: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/search': { get: { summary: 'Search directory, pages, stops and routes', tags: ['Search'], responses: { '200': { description: 'Successful response' } } } },
    '/api/market-data': { get: { summary: 'Get market data', tags: ['Market'], responses: { '200': { description: 'Successful response' } } } },
    '/api/income-limits': { get: { summary: 'Get HUD income limits', tags: ['Housing'], responses: { '200': { description: 'Successful response' } } } },
    '/api/mbta': { get: { summary: 'Get MBTA predictions and alerts', tags: ['Transit'], responses: { '200': { description: 'Successful response' } } } },
    '/api/resources': { get: { summary: 'Get community resources', tags: ['Resources'], responses: { '200': { description: 'Successful response' } } } },
    '/api/weather': { get: { summary: 'Get Boston weather and NWS alerts', tags: ['Weather'], responses: { '200': { description: 'Successful response' } } } },
    '/api/winter-clothing': { get: { summary: 'Get free winter clothing listings', tags: ['Resources'], responses: { '200': { description: 'Successful response' } } } },
    '/api/health': { get: { summary: 'Health check', tags: ['System'], responses: { '200': { description: 'API status report' } } } },
  },
  components: {
    schemas: {
      Article: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          summary: { type: 'string' },
          source: { type: 'string' },
          sourceUrl: { type: 'string', format: 'uri' },
          link: { type: 'string', format: 'uri' },
          category: { type: 'string' },
          publishedAt: { type: 'string', format: 'date-time' },
        },
      },
      NewsSource: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' }, homepage: { type: 'string', format: 'uri' }, status: { type: 'string' } } },
      Notification: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          kind: { type: 'string', enum: ['transit', 'open-now', 'closing-soon', 'needs-review'] },
          titleKey: { type: 'string' },
          href: { type: 'string' },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
          occurredAt: { type: 'string', format: 'date-time' },
          expiresAt: { type: 'string', format: 'date-time' },
          sourceLabel: { type: 'string' },
        },
      },
      Error: { type: 'object', properties: { error: { type: 'string' }, code: { type: 'string' }, timestamp: { type: 'string', format: 'date-time' } } },
    },
  },
};

export async function GET() {
  return NextResponse.json(openApiSpec, {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  });
}