import { describe, expect, it } from 'vitest';
import { deriveApiDocsUrl, resolveApiBaseUrl } from '../config/env';

describe('resolveApiBaseUrl & deriveApiDocsUrl', () => {
  it('defaults to same-origin /api/v1 in both development and production (Vercel rewrite proxy)', () => {
    expect(resolveApiBaseUrl({ DEV: true })).toBe('/api/v1');
    expect(resolveApiBaseUrl({ DEV: false })).toBe('/api/v1');
    expect(resolveApiBaseUrl({ VITE_API_URL: '/api/v1', DEV: false })).toBe('/api/v1');
    expect(resolveApiBaseUrl({ VITE_API_URL: '/api', DEV: false })).toBe('/api/v1');
    expect(deriveApiDocsUrl('/api/v1')).toBe('/api/docs');
  });

  it('normalizes explicit absolute VITE_API_URL host, /api, and /api/v1 forms', () => {
    expect(
      resolveApiBaseUrl({
        VITE_API_URL: 'https://backendlp.vercel.app',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');

    expect(
      resolveApiBaseUrl({
        VITE_API_URL: 'https://backendlp.vercel.app/',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');

    expect(
      resolveApiBaseUrl({
        VITE_API_URL: 'https://backendlp.vercel.app/api',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');

    expect(
      resolveApiBaseUrl({
        VITE_API_URL: 'https://backendlp.vercel.app/api/v1/',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');

    expect(deriveApiDocsUrl('https://backendlp.vercel.app/api/v1')).toBe(
      'https://backendlp.vercel.app/api/docs',
    );
  });

  it('prefers VITE_API_URL over VITE_API_BASE_URL and supports VITE_API_BASE_URL as fallback alias', () => {
    expect(
      resolveApiBaseUrl({
        VITE_API_URL: '/api/v1',
        VITE_API_BASE_URL: 'https://legacy.example.com',
        DEV: false,
      }),
    ).toBe('/api/v1');

    expect(
      resolveApiBaseUrl({
        VITE_API_BASE_URL: 'https://backendlp.vercel.app/api/v1',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');
  });
});
