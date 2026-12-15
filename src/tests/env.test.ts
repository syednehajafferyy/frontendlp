import { describe, expect, it } from 'vitest';
import { deriveApiDocsUrl, resolveApiBaseUrl } from '../config/env';

describe('resolveApiBaseUrl & deriveApiDocsUrl', () => {
  it('uses VITE_API_URL in production and normalizes host, /api, and /api/v1 forms', () => {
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
        VITE_API_URL: 'https://backendlp.vercel.app',
        VITE_API_BASE_URL: 'https://legacy.example.com',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');

    expect(
      resolveApiBaseUrl({
        VITE_API_BASE_URL: 'https://backendlp.vercel.app/api/v1',
        DEV: false,
      }),
    ).toBe('https://backendlp.vercel.app/api/v1');
  });

  it('refuses silent relative /api/v1 fallback in production when no API URL is configured, while preserving dev proxy', () => {
    expect(() => resolveApiBaseUrl({ DEV: false })).toThrowError(/Missing VITE_API_URL/i);
    expect(resolveApiBaseUrl({ DEV: true })).toBe('/api/v1');
  });
});
