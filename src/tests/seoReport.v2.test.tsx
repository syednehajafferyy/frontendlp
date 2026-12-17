import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { leadsApi } from '../api/leads.api';
import { AuditInspectorModal } from '../components/leads/AuditInspectorModal';
import type { AuditReportSummaryDto, LeadDto } from '../types/api';
import { formatAuditSummaryLine } from '../utils/auditReportParser';
import {
  MOCK_LEAD,
  MOCK_WORKSPACE,
  flushAsyncUi,
  makeMockUser,
  renderWithProviders,
} from './testUtils';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

function createV2Report(overrides?: {
  readonly pageSpeedUnavailable?: boolean;
  readonly geminiFailed?: boolean;
}): AuditReportSummaryDto {
  const pageSpeed = overrides?.pageSpeedUnavailable
    ? {
        status: 'UNAVAILABLE',
        apiKeyConfigured: false,
        targetUrl: 'https://enterprise.example',
        fetchedAt: null,
        mobile: {
          strategy: 'mobile',
          status: 'UNAVAILABLE',
          finalUrl: null,
          fetchTime: null,
          scores: { performance: null, accessibility: null, bestPractices: null, seo: null },
          labMetrics: {
            lcp: null,
            lcpMs: null,
            fcp: null,
            fcpMs: null,
            cls: null,
            clsValue: null,
            tbt: null,
            tbtMs: null,
            speedIndex: null,
            speedIndexMs: null,
            tti: null,
            ttiMs: null,
            ttfb: null,
            ttfbMs: null,
          },
          fieldMetrics: null,
          oversizedImages: null,
          error: 'PAGESPEED_API_KEY not configured',
        },
        desktop: {
          strategy: 'desktop',
          status: 'UNAVAILABLE',
          finalUrl: null,
          fetchTime: null,
          scores: { performance: null, accessibility: null, bestPractices: null, seo: null },
          labMetrics: {
            lcp: null,
            lcpMs: null,
            fcp: null,
            fcpMs: null,
            cls: null,
            clsValue: null,
            tbt: null,
            tbtMs: null,
            speedIndex: null,
            speedIndexMs: null,
            tti: null,
            ttiMs: null,
            ttfb: null,
            ttfbMs: null,
          },
          fieldMetrics: null,
          oversizedImages: null,
          error: 'PAGESPEED_API_KEY not configured',
        },
      }
    : {
        status: 'COMPLETED',
        apiKeyConfigured: true,
        targetUrl: 'https://enterprise.example',
        fetchedAt: '2026-12-17T08:00:00.000Z',
        mobile: {
          strategy: 'mobile',
          status: 'COMPLETED',
          finalUrl: 'https://enterprise.example/',
          fetchTime: '2026-12-17T08:00:00.000Z',
          scores: { performance: 78, accessibility: 96, bestPractices: 100, seo: 92 },
          labMetrics: {
            lcp: '2.3 s',
            lcpMs: 2300,
            fcp: '1.1 s',
            fcpMs: 1100,
            cls: '0.02',
            clsValue: 0.02,
            tbt: '160 ms',
            tbtMs: 160,
            speedIndex: '2.5 s',
            speedIndexMs: 2500,
            tti: '2.9 s',
            ttiMs: 2900,
            ttfb: '190 ms',
            ttfbMs: 190,
          },
          fieldMetrics: {
            overallCategory: 'FAST',
            lcpMs: 2100,
            inpMs: 120,
            clsValue: 0.03,
            fcpMs: 1000,
          },
          oversizedImages: { opportunityCount: 0, totalSavingsBytes: 0, auditIds: [] },
          error: null,
        },
        desktop: {
          strategy: 'desktop',
          status: 'COMPLETED',
          finalUrl: 'https://enterprise.example/',
          fetchTime: '2026-12-17T08:00:00.000Z',
          scores: { performance: 97, accessibility: 98, bestPractices: 100, seo: 92 },
          labMetrics: {
            lcp: '0.9 s',
            lcpMs: 900,
            fcp: '0.5 s',
            fcpMs: 500,
            cls: '0',
            clsValue: 0,
            tbt: '20 ms',
            tbtMs: 20,
            speedIndex: '1.1 s',
            speedIndexMs: 1100,
            tti: '1.2 s',
            ttiMs: 1200,
            ttfb: '140 ms',
            ttfbMs: 140,
          },
          fieldMetrics: null,
          oversizedImages: { opportunityCount: 0, totalSavingsBytes: 0, auditIds: [] },
          error: null,
        },
      };

  const aiAnalysis = overrides?.geminiFailed
    ? {
        status: 'FAILED',
        provider: 'gemini',
        model: 'gemini-flash-lite-latest',
        source: 'GEMINI_GROUNDED_SUMMARY',
        disclaimer: 'AI summary is separate from deterministic SEO scoring.',
        analyzedAt: null,
        summary: null,
        businessContext: null,
        strengths: [],
        findings: [],
        prioritizedActionPlan: [],
        outreachAngle: null,
        error: 'Gemini API HTTP 503: UNAVAILABLE',
      }
    : {
        status: 'COMPLETED',
        provider: 'gemini',
        model: 'gemini-flash-lite-latest',
        source: 'GEMINI_GROUNDED_SUMMARY',
        disclaimer: 'AI executive summary separate from deterministic SEO scoring.',
        analyzedAt: '2026-12-17T08:00:10.000Z',
        summary: 'Strong technical SEO baseline with one missing meta description and two missing image alt attributes.',
        businessContext: 'Enterprise B2B cloud security SaaS platform.',
        strengths: ['Valid TLSv1.3 HTTPS and 97/100 Desktop Lighthouse Performance.'],
        findings: [
          {
            checkId: 'onpage.meta_description',
            category: 'SEO',
            severity: 'HIGH',
            title: 'Missing meta description',
            evidence: 'Check onpage.meta_description measured 0 characters.',
            explanation: 'Search snippets are auto-generated without curated messaging.',
            recommendation: 'Add a concise 140-character meta description.',
          },
        ],
        prioritizedActionPlan: [
          {
            priority: 'P1',
            title: 'Add Meta Description & Alt Text',
            checkIds: ['onpage.meta_description', 'img.missing_alt'],
            impact: 'HIGH',
            effort: 'LOW',
            action: 'Publish a curated meta description and descriptive alt attributes on hero images.',
          },
        ],
        outreachAngle: 'Lead with quick metadata and alt-text fixes to boost organic CTR.',
        error: null,
      };

  return {
    id: 'report-v2-001',
    leadId: MOCK_LEAD.id,
    performanceScore: overrides?.pageSpeedUnavailable ? 0 : 78,
    seoScore: overrides?.pageSpeedUnavailable ? 0 : 92,
    sslValid: true,
    httpStatus: 200,
    responseTimeMs: 185,
    fromCache: false,
    executedAt: '2026-12-17T08:00:10.000Z',
    rawPayload: {
      auditEngine: 'LEADSCOPE_V2',
      scoringVersion: '2.0.0',
      lighthouseMetricsMeasured: !overrides?.pageSpeedUnavailable,
      hostname: 'enterprise.example',
      auditedAt: '2026-12-17T08:00:10.000Z',
      tls: {
        sslValid: true,
        sslProtocol: 'TLSv1.3',
        sslIssuer: 'DigiCert',
        sslDaysRemaining: 195,
        sslExpiresAt: '2027-07-01T00:00:00.000Z',
        sslError: null,
      },
      http: {
        httpStatus: 200,
        responseTimeMs: 185,
        finalUrl: 'https://enterprise.example/',
        redirectChain: [],
        httpError: null,
        responseHeaders: {
          strictTransportSecurity: 'max-age=63072000',
          contentSecurityPolicy: "default-src 'self'",
          xFrameOptions: 'DENY',
          xContentTypeOptions: 'nosniff',
          referrerPolicy: 'strict-origin',
          permissionsPolicy: null,
          xRobotsTag: null,
          contentEncoding: 'br',
          cacheControl: 'public, max-age=3600',
          server: 'cloudflare',
        },
        httpToHttpsRedirect: {
          tested: true,
          redirectsToHttps: true,
          statusCode: 301,
          location: 'https://enterprise.example/',
          error: null,
        },
      },
      pageSpeed,
      technicalSignals: {
        robotsTxt: {
          tested: true,
          url: 'https://enterprise.example/robots.txt',
          httpStatus: 200,
          exists: true,
          blocksAllCrawlers: false,
          disallowedPathCount: 1,
          sitemapUrls: ['https://enterprise.example/sitemap.xml'],
          error: null,
        },
        sitemapXml: {
          tested: true,
          url: 'https://enterprise.example/sitemap.xml',
          httpStatus: 200,
          exists: true,
          validXml: true,
          sitemapType: 'urlset',
          urlCount: 42,
          error: null,
        },
        sampledLinks: {
          testedCount: 2,
          okCount: 1,
          redirectedCount: 0,
          brokenCount: 0,
          unverifiedCount: 1,
          items: [
            {
              url: 'https://enterprise.example/pricing',
              linkType: 'internal',
              statusCode: 200,
              redirected: false,
              finalUrl: 'https://enterprise.example/pricing',
              outcome: 'OK',
              note: null,
            },
            {
              url: 'https://partner.example/',
              linkType: 'external',
              statusCode: 403,
              redirected: false,
              finalUrl: null,
              outcome: 'UNVERIFIED',
              note: 'Blocked automated check (HTTP 403)',
            },
          ],
        },
      },
      contentSnapshot: {
        finalUrl: 'https://enterprise.example/',
        httpStatus: 200,
        contentType: 'text/html',
        bytesRead: 35_000,
        title: 'Enterprise Cloud Security Platform',
        metaDescription: null,
        wordCount: 640,
        staticWordCount: 18,
        renderedWordCount: 640,
        mainContentWordCount: 510,
        h1Count: 1,
        h2Count: 4,
        h3Count: 2,
        linkCount: 18,
        internalLinkCount: 14,
        externalLinkCount: 4,
        imageCount: 6,
        imagesMissingAlt: 2,
        imagesEmptyAlt: 1,
        imagesDescriptiveAlt: 3,
        formCount: 1,
        hasContactForm: true,
        hasMailtoLink: false,
        hasTelLink: false,
        hasViewportMeta: true,
        hasCanonicalLink: true,
        hasStructuredData: true,
        structuredData: {
          hasJsonLd: true,
          hasMicrodata: false,
          hasRdfa: false,
          jsonLdBlockCount: 1,
          validJsonLdCount: 1,
          invalidJsonLdCount: 0,
          jsonLdErrors: [],
          schemaTypes: ['Organization', 'WebSite'],
        },
        sufficientContent: true,
        insufficientReason: null,
        extractionSource: 'BROWSER_RENDERED',
        browserProvider: 'cloudflare',
        domInspectable: true,
      },
      seoAudit: {
        scoringVersion: '2.0.0',
        overallScore: 84,
        overallGrade: 'B+',
        totals: { passed: 18, warning: 2, failed: 1, notTested: 1, total: 22, evaluated: 21 },
        coverage: {
          evaluatedChecks: 21,
          totalChecks: 22,
          checkCoveragePercent: 95,
          weightCoveragePercent: overrides?.pageSpeedUnavailable ? 84 : 100,
          confidence: 'HIGH',
          notes: ['1 of 22 checks were marked NOT_TESTED and carried zero score penalty.'],
        },
        categories: [
          {
            id: 'on_page_seo',
            label: 'On-Page SEO',
            shortLabel: 'On-Page',
            weight: 18,
            effectiveWeight: 18,
            score: 76,
            grade: 'B',
            passedCount: 4,
            warningCount: 0,
            failedCount: 1,
            notTestedCount: 0,
            totalChecks: 5,
            evaluatedChecks: 5,
          },
          {
            id: 'performance',
            label: 'Performance & Core Web Vitals',
            shortLabel: 'Performance',
            weight: 16,
            effectiveWeight: overrides?.pageSpeedUnavailable ? 0 : 16,
            score: overrides?.pageSpeedUnavailable ? null : 88,
            grade: overrides?.pageSpeedUnavailable ? 'N/A' : 'A-',
            passedCount: overrides?.pageSpeedUnavailable ? 0 : 3,
            warningCount: overrides?.pageSpeedUnavailable ? 0 : 1,
            failedCount: 0,
            notTestedCount: overrides?.pageSpeedUnavailable ? 4 : 0,
            totalChecks: 4,
            evaluatedChecks: overrides?.pageSpeedUnavailable ? 0 : 4,
          },
          {
            id: 'security',
            label: 'Security & HTTPS',
            shortLabel: 'Security',
            weight: 8,
            effectiveWeight: 8,
            score: 100,
            grade: 'A+',
            passedCount: 4,
            warningCount: 0,
            failedCount: 0,
            notTestedCount: 0,
            totalChecks: 4,
            evaluatedChecks: 4,
          },
        ],
        pointDeductions: [
          {
            checkId: 'onpage.meta_description',
            checkName: 'Meta Description',
            category: 'on_page_seo',
            categoryLabel: 'On-Page SEO',
            status: 'FAILED',
            severity: 'MEDIUM',
            pointsDeducted: 4.5,
            reason: 'Missing (0 chars) — No meta description tag detected.',
          },
        ],
        checks: [
          {
            id: 'onpage.meta_description',
            name: 'Meta Description',
            category: 'on_page_seo',
            status: 'FAILED',
            severity: 'MEDIUM',
            measuredValue: 'Missing (0 chars)',
            expectedRule: 'Compelling <meta name="description"> between 70 and 165 chars',
            evidence: 'No <meta name="description"> element detected in <head>.',
            explanation: 'Search engines auto-generate snippets without a curated description.',
            recommendedFix: 'Add a unique 120–160 character meta description.',
            source: 'BROWSER_RENDERED_DOM',
            weight: 2.5,
          },
          {
            id: 'sec.ssl_valid',
            name: 'SSL / TLS Certificate Validity',
            category: 'security',
            status: 'PASSED',
            severity: 'INFO',
            measuredValue: 'Valid HTTPS',
            expectedRule: 'Trusted TLS certificate',
            evidence: 'Trusted DigiCert TLSv1.3 certificate.',
            explanation: 'HTTPS secures traffic and supports search trust.',
            recommendedFix: 'No action required.',
            source: 'TLS_HTTP_PROBE',
            weight: 3,
          },
        ],
      },
      aiAnalysis,
    },
  };
}

describe('LeadScope v2 SEOptimer-style SEO Audit Report UI', () => {
  it('renders full v2 report with score/grade, category cards, Mobile/Desktop PageSpeed, deductions, and separate Gemini panel', async () => {
    const v2Report = createV2Report();
    const lead: LeadDto = {
      ...MOCK_LEAD,
      domain: 'enterprise.example',
      score: 84,
      latestAudit: v2Report,
    };

    vi.spyOn(leadsApi, 'getLeadById').mockResolvedValue({
      ...lead,
      auditReports: [v2Report],
    });

    const mounted = await renderWithProviders(
      <AuditInspectorModal lead={lead} onClose={() => undefined} />,
      {
        user: makeMockUser('ADMIN'),
        workspace: MOCK_WORKSPACE,
      },
    );
    await flushAsyncUi();

    const text = mounted.container.textContent ?? '';
    expect(mounted.container.querySelector('[data-testid="seo-audit-v2-report"]')).not.toBeNull();
    expect(text).toContain('Grade B+');
    expect(text).toContain('Scoring v2.0.0');
    expect(text).toContain('Rendered DOM (cloudflare)');
    expect(text).toContain('Google PageSpeed Insights & Core Web Vitals');
    expect(text).toContain('78/100');
    expect(text).toContain('97/100');
    expect(text).toContain('INP: 120ms');
    expect(text).toContain('Meta Description');
    expect(text).toContain('Add a unique 120–160 character meta description.');
    expect(text).toContain('AI Executive Summary & Action Plan (Gemini — Separate from Deterministic Score)');
    expect(text).toContain('Prioritized Remediation Roadmap');
    expect(text).toContain('Add Meta Description & Alt Text');

    // Expand point deductions ledger
    const deductionsBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Score Breakdown & Point Deductions'),
    );
    expect(deductionsBtn).toBeDefined();
    await act(async () => {
      deductionsBtn?.click();
    });
    expect(mounted.container.textContent).toContain('-4.5 pts');

    await mounted.unmount();
  });

  it('renders gracefully when PageSpeed is UNAVAILABLE and Gemini FAILED without fabricating scores', async () => {
    const v2Report = createV2Report({ pageSpeedUnavailable: true, geminiFailed: true });
    const lead: LeadDto = {
      ...MOCK_LEAD,
      domain: 'enterprise.example',
      score: 84,
      latestAudit: v2Report,
    };

    vi.spyOn(leadsApi, 'getLeadById').mockResolvedValue({
      ...lead,
      auditReports: [v2Report],
    });

    const mounted = await renderWithProviders(
      <AuditInspectorModal lead={lead} onClose={() => undefined} />,
      {
        user: makeMockUser('MANAGER'),
        workspace: MOCK_WORKSPACE,
      },
    );
    await flushAsyncUi();

    const text = mounted.container.textContent ?? '';
    expect(text).toContain('Grade B+');
    expect(text).toContain('PAGESPEED_API_KEY not configured');
    expect(text).toContain('AI Executive Summary was not generated for this run.');
    expect(text).toContain('Gemini API HTTP 503: UNAVAILABLE');

    await mounted.unmount();
  });

  it('formats honest table summary lines without showing legacy Perf 0 / SEO 0 sentinels', () => {
    const withPs = createV2Report();
    expect(formatAuditSummaryLine(withPs)).toBe('Grade B+ · Mobile 78 · SSL OK');

    const withoutPs = createV2Report({ pageSpeedUnavailable: true });
    const noPsSummary = formatAuditSummaryLine(withoutPs);
    expect(noPsSummary).toContain('Grade B+');
    expect(noPsSummary).not.toContain('Perf 0');
    expect(noPsSummary).not.toContain('SEO 0');
  });
});
