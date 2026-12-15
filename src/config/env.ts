export interface FrontendApiEnvInput {
  readonly VITE_API_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly DEV?: boolean;
}

export function resolveApiBaseUrl(env: FrontendApiEnvInput): string {
  const configured = env.VITE_API_URL?.trim() || env.VITE_API_BASE_URL?.trim();

  if (!configured) {
    if (env.DEV) {
      return '/api/v1';
    }
    throw new Error(
      'Missing VITE_API_URL environment variable. Configure VITE_API_URL to your deployed LeadPulse backend URL (e.g., https://backendlp.vercel.app).',
    );
  }

  const withoutTrailingSlash = configured.replace(/\/+$/, '');
  if (withoutTrailingSlash.endsWith('/api/v1')) {
    return withoutTrailingSlash;
  }
  if (withoutTrailingSlash.endsWith('/api')) {
    return `${withoutTrailingSlash}/v1`;
  }
  if (/^https?:\/\//i.test(withoutTrailingSlash)) {
    return `${withoutTrailingSlash}/api/v1`;
  }
  return withoutTrailingSlash;
}

export function deriveApiDocsUrl(apiBaseUrl: string): string {
  if (apiBaseUrl.endsWith('/api/v1')) {
    return `${apiBaseUrl.slice(0, -3)}/docs`;
  }
  return `${apiBaseUrl.replace(/\/+$/, '')}/docs`;
}

const apiBaseUrl = resolveApiBaseUrl({
  VITE_API_URL: import.meta.env.VITE_API_URL,
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  DEV: import.meta.env.DEV,
});

export const frontendEnv = {
  apiBaseUrl,
  apiDocsUrl: deriveApiDocsUrl(apiBaseUrl),
  isDev: import.meta.env.DEV,
} as const;
