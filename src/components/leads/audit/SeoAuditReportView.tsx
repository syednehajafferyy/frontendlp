import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MinusCircle,
  Monitor,
  Shield,
  Smartphone,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type {
  AuditReportSummaryDto,
  DualPageSpeedReportDto,
  GeminiAuditAnalysisDto,
  PageSpeedStrategyReportDto,
  SeoAuditCheckDto,
  SeoAuditReportDto,
  SeoCategoryId,
  SeoCheckSource,
  SeoCheckStatus,
} from '../../../types/api';
import type { ParsedAuditPayload } from '../../../utils/auditReportParser';
import { CacheOriginBadge } from '../../ui/Badges';

export interface SeoAuditReportViewProps {
  readonly report: AuditReportSummaryDto;
  readonly parsed: ParsedAuditPayload;
  readonly seoAudit: SeoAuditReportDto;
}

const SOURCE_LABELS: Readonly<Record<SeoCheckSource, string>> = {
  HTTP_EXTRACTION: 'Static HTML',
  BROWSER_RENDERED_DOM: 'Rendered DOM',
  TLS_HTTP_PROBE: 'TLS / HTTP Probe',
  TECHNICAL_CRAWL: 'Crawl Probe',
  PAGESPEED_MOBILE: 'PageSpeed Mobile',
  PAGESPEED_DESKTOP: 'PageSpeed Desktop',
  PAGESPEED_CRUX: 'CrUX Field Data',
};

function StatusBadge({ status }: { readonly status: SeoCheckStatus }): React.JSX.Element {
  if (status === 'PASSED') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-black uppercase">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        Passed
      </span>
    );
  }
  if (status === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-neutral-500 bg-white px-2 py-0.5 text-[10px] font-semibold tracking-wide text-black uppercase">
        <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
        Warning
      </span>
    );
  }
  if (status === 'FAILED') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-black bg-black px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
        <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
        Failed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded border border-dashed border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-medium tracking-wide text-neutral-500 uppercase">
      <MinusCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
      Not Tested
    </span>
  );
}

function MetricProgressBar({
  label,
  value,
}: {
  readonly label: string;
  readonly value: number | null;
}): React.JSX.Element {
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-neutral-700">{label}</span>
        <span className="font-mono font-semibold text-black tabular-nums">
          {value !== null ? `${value}/100` : 'N/A'}
        </span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
        {value !== null && (
          <div
            className="h-full rounded-full bg-black transition-all"
            style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          />
        )}
      </div>
    </div>
  );
}

function PageSpeedStrategyColumn({
  strategyReport,
}: {
  readonly strategyReport: PageSpeedStrategyReportDto;
}): React.JSX.Element {
  const isMobile = strategyReport.strategy === 'mobile';
  const Icon = isMobile ? Smartphone : Monitor;

  return (
    <div className="min-w-0 space-y-3 rounded-md border border-neutral-200 bg-white p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2.5">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-black" aria-hidden="true" />
          <h4 className="text-xs font-semibold text-black uppercase">
            {isMobile ? 'Mobile (Lighthouse)' : 'Desktop (Lighthouse)'}
          </h4>
        </div>
        <span
          className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold uppercase ${
            strategyReport.status === 'COMPLETED'
              ? 'border-black bg-black text-white'
              : 'border-neutral-300 bg-neutral-50 text-neutral-600'
          }`}
        >
          {strategyReport.status}
        </span>
      </div>

      {strategyReport.status === 'COMPLETED' ? (
        <>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <MetricProgressBar label="Performance" value={strategyReport.scores.performance} />
            <MetricProgressBar label="Accessibility" value={strategyReport.scores.accessibility} />
            <MetricProgressBar label="Best Practices" value={strategyReport.scores.bestPractices} />
            <MetricProgressBar label="SEO" value={strategyReport.scores.seo} />
          </div>

          <div className="border-t border-neutral-200 pt-3">
            <p className="text-[11px] font-semibold text-neutral-500 uppercase">
              Lab Core Web Vitals &amp; Timings
            </p>
            <dl className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">LCP</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.lcp ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">FCP</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.fcp ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">CLS</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.cls ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">TBT</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.tbt ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">Speed Index</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.speedIndex ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5">
                <dt className="text-[10px] text-neutral-500">TTI</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.tti ?? '—'}
                </dd>
              </div>
              <div className="rounded bg-neutral-50 px-2.5 py-1.5 col-span-2">
                <dt className="text-[10px] text-neutral-500">Server Response (TTFB)</dt>
                <dd className="font-mono font-semibold text-black">
                  {strategyReport.labMetrics.ttfb ?? '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t border-neutral-200 pt-2.5 text-xs">
            <p className="text-[11px] font-semibold text-neutral-500 uppercase">
              CrUX Real-User Field Data
            </p>
            {strategyReport.fieldMetrics ? (
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-black">
                {strategyReport.fieldMetrics.overallCategory && (
                  <span>Overall: {strategyReport.fieldMetrics.overallCategory}</span>
                )}
                {strategyReport.fieldMetrics.lcpMs !== null && (
                  <span>LCP: {strategyReport.fieldMetrics.lcpMs}ms</span>
                )}
                {strategyReport.fieldMetrics.inpMs !== null && (
                  <span>INP: {strategyReport.fieldMetrics.inpMs}ms</span>
                )}
                {strategyReport.fieldMetrics.clsValue !== null && (
                  <span>CLS: {strategyReport.fieldMetrics.clsValue}</span>
                )}
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-neutral-500">
                No Chrome UX Report field telemetry available for this URL (not penalized).
              </p>
            )}
          </div>
        </>
      ) : (
        <p className="text-xs break-words [overflow-wrap:anywhere] text-neutral-600">
          {strategyReport.error ??
            `Google PageSpeed Insights (${strategyReport.strategy}) was unavailable for this audit.`}
        </p>
      )}
    </div>
  );
}

function PageSpeedComparisonPanel({
  pageSpeed,
}: {
  readonly pageSpeed: DualPageSpeedReportDto | null;
}): React.JSX.Element {
  return (
    <section
      data-testid="pagespeed-comparison-panel"
      className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-black uppercase">
            Google PageSpeed Insights &amp; Core Web Vitals
          </h3>
          <p className="mt-0.5 text-[11px] text-neutral-600">
            Measured live via Google Lighthouse v5 across Mobile and Desktop strategies.
          </p>
        </div>
        {pageSpeed && (
          <span className="inline-flex items-center rounded border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-black uppercase">
            Status: {pageSpeed.status}
          </span>
        )}
      </div>

      {pageSpeed ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <PageSpeedStrategyColumn strategyReport={pageSpeed.mobile} />
          <PageSpeedStrategyColumn strategyReport={pageSpeed.desktop} />
        </div>
      ) : (
        <div className="rounded-md border border-dashed border-neutral-300 bg-white p-4 text-xs text-neutral-600">
          Google PageSpeed Insights was not executed for this audit. Performance checks are marked
          NOT_TESTED with zero score penalty.
        </div>
      )}
    </section>
  );
}

function CheckDetailRow({
  check,
  defaultExpanded,
}: {
  readonly check: SeoAuditCheckDto;
  readonly defaultExpanded: boolean;
}): React.JSX.Element {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="border-t border-neutral-200 first:border-t-0">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full flex-col gap-2 px-4 py-3 text-left transition hover:bg-neutral-50 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={check.status} />
            <span className="text-xs font-semibold break-words text-black">{check.name}</span>
            <span className="font-mono text-[10px] break-all text-neutral-400">{check.id}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-neutral-600">
            <span className="min-w-0 break-words [overflow-wrap:anywhere]">
              Measured: <strong className="text-black">{check.measuredValue}</strong>
            </span>
            <span className="text-neutral-400">·</span>
            <span>Source: {SOURCE_LABELS[check.source]}</span>
            {check.severity !== 'INFO' && (
              <>
                <span className="text-neutral-400">·</span>
                <span className="font-mono text-[10px] uppercase">
                  Severity: {check.severity}
                </span>
              </>
            )}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 self-end text-[11px] font-medium text-neutral-500 sm:self-center">
          {expanded ? 'Hide details' : 'Details'}
          {expanded ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="space-y-2 border-t border-neutral-100 bg-neutral-50 px-4 py-3 text-xs text-neutral-700 [overflow-wrap:anywhere]">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">Expected Rule</p>
              <p className="mt-0.5 break-words text-black">{check.expectedRule}</p>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Verified Evidence
              </p>
              <p className="mt-0.5 break-words text-black">{check.evidence}</p>
            </div>
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-neutral-500 uppercase">Explanation</p>
            <p className="mt-0.5 leading-relaxed break-words">{check.explanation}</p>
          </div>
          <div className="min-w-0 rounded border border-neutral-200 bg-white px-3 py-2">
            <p className="text-[10px] font-semibold text-black uppercase">Recommended Fix</p>
            <p className="mt-0.5 break-words text-black">{check.recommendedFix}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function GroundedGeminiPanel({
  analysis,
}: {
  readonly analysis: GeminiAuditAnalysisDto | null;
}): React.JSX.Element {
  return (
    <section
      data-testid="gemini-analysis-panel"
      className="min-w-0 space-y-4 rounded-lg border-2 border-black bg-white p-3.5 sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-200 pb-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start gap-1.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-black" aria-hidden="true" />
            <h3 className="min-w-0 break-words text-xs font-semibold tracking-wide text-black uppercase">
              AI Executive Summary &amp; Action Plan (Gemini — Separate from Deterministic Score)
            </h3>
          </div>
          <p className="break-words text-[11px] text-neutral-600">
            {analysis?.disclaimer ??
              'AI synthesis is generated solely from verified audit checks and never computes or modifies SEO scores.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {analysis?.model && (
            <span className="font-mono text-[11px] text-neutral-500">{analysis.model}</span>
          )}
          <span className="inline-flex items-center rounded border border-black px-2 py-0.5 text-[10px] font-semibold text-black uppercase">
            {analysis?.status ?? 'UNAVAILABLE'}
          </span>
        </div>
      </div>

      {analysis && analysis.status === 'COMPLETED' ? (
        <div className="space-y-4 text-xs text-neutral-800 [overflow-wrap:anywhere]">
          {analysis.businessContext && (
            <div>
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Observed Site Context
              </p>
              <p className="mt-1 text-black">{analysis.businessContext}</p>
            </div>
          )}

          {analysis.summary && (
            <div>
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Executive Summary
              </p>
              <p className="mt-1 leading-relaxed text-black">{analysis.summary}</p>
            </div>
          )}

          {analysis.strengths.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">Key Strengths</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-neutral-800">
                {analysis.strengths.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.prioritizedActionPlan && analysis.prioritizedActionPlan.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Prioritized Remediation Roadmap
              </p>
              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {analysis.prioritizedActionPlan.map((step, idx) => (
                  <div
                    key={idx}
                    className="space-y-1.5 rounded-md border border-neutral-200 bg-neutral-50 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-black">
                        <span className="rounded bg-black px-1.5 py-0.5 font-mono text-[10px] text-white">
                          {step.priority}
                        </span>
                        <span>{step.title}</span>
                      </span>
                      <span className="font-mono text-[10px] text-neutral-600 uppercase">
                        Impact {step.impact} · Effort {step.effort}
                      </span>
                    </div>
                    <p className="leading-relaxed text-neutral-700">{step.action}</p>
                    {step.checkIds.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {step.checkIds.map((cid) => (
                          <span
                            key={cid}
                            className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-neutral-700"
                          >
                            {cid}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.findings.length > 0 && (
            <div className="space-y-2">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                AI-Synthesized Priority Findings
              </p>
              <div className="space-y-2">
                {analysis.findings.map((finding, idx) => (
                  <div
                    key={idx}
                    className="space-y-1 rounded-md border border-neutral-200 bg-neutral-50 p-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-black">{finding.title}</span>
                        {finding.checkId && (
                          <span className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">
                            {finding.checkId}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase">
                        <span className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 text-neutral-700">
                          {finding.category}
                        </span>
                        <span className="rounded border border-black bg-black px-1.5 py-0.5 text-white">
                          {finding.severity}
                        </span>
                      </div>
                    </div>
                    <p className="text-neutral-700">
                      <span className="font-medium text-black">Evidence:</span> {finding.evidence}
                    </p>
                    {finding.explanation && (
                      <p className="text-neutral-700">
                        <span className="font-medium text-black">Impact:</span>{' '}
                        {finding.explanation}
                      </p>
                    )}
                    <p className="text-neutral-700">
                      <span className="font-medium text-black">Recommendation:</span>{' '}
                      {finding.recommendation}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.outreachAngle && (
            <div className="rounded-md border border-neutral-200 bg-neutral-50 px-3.5 py-2.5">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Suggested B2B Outreach Angle
              </p>
              <p className="mt-1 text-black">{analysis.outreachAngle}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="min-w-0 rounded-md border border-neutral-200 bg-neutral-50 p-3 text-xs text-neutral-700 [overflow-wrap:anywhere]">
          <p className="font-medium text-black">
            AI Executive Summary was not generated for this run.
          </p>
          <p className="mt-1 break-words">
            {analysis?.error ??
              'The deterministic 10-category SEO audit, PageSpeed Insights metrics, and technical diagnostics above remain complete and unaffected.'}
          </p>
        </div>
      )}
    </section>
  );
}

export function SeoAuditReportView({
  report,
  parsed,
  seoAudit,
}: SeoAuditReportViewProps): React.JSX.Element {
  const [statusFilter, setStatusFilter] = useState<'ALL' | SeoCheckStatus>('ALL');
  const [showDeductions, setShowDeductions] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const cat of seoAudit.categories) {
      initial[cat.id] = cat.failedCount > 0 || cat.warningCount > 0;
    }
    return initial;
  });

  const auditedTimestamp = parsed.auditedAt ?? report.executedAt;
  const content = parsed.contentSnapshot;
  const headers = parsed.responseHeaders;
  const tech = parsed.technicalSignals;

  function toggleCategory(catId: SeoCategoryId): void {
    setExpandedCategories((prev) => ({ ...prev, [catId]: !prev[catId] }));
  }

  function jumpToCategory(catId: SeoCategoryId): void {
    setExpandedCategories((prev) => ({ ...prev, [catId]: true }));
    const el = document.getElementById(`seo-cat-${catId}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function setAllCategoriesExpanded(next: boolean): void {
    const updated: Record<string, boolean> = {};
    for (const cat of seoAudit.categories) {
      updated[cat.id] = next;
    }
    setExpandedCategories(updated);
  }

  const securityHeaderRows: ReadonlyArray<{ readonly name: string; readonly value: string | null }> =
    headers
      ? [
          { name: 'Strict-Transport-Security', value: headers.strictTransportSecurity },
          { name: 'Content-Security-Policy', value: headers.contentSecurityPolicy },
          { name: 'X-Frame-Options', value: headers.xFrameOptions },
          { name: 'X-Content-Type-Options', value: headers.xContentTypeOptions },
          { name: 'Referrer-Policy', value: headers.referrerPolicy },
          { name: 'Permissions-Policy', value: headers.permissionsPolicy },
          { name: 'Content-Encoding', value: headers.contentEncoding },
          { name: 'Cache-Control', value: headers.cacheControl },
        ]
      : [];

  return (
    <div data-testid="seo-audit-v2-report" className="min-w-0 space-y-5">
      {/* 1. Overview & Overall Score Hero */}
      <section className="min-w-0 rounded-lg border border-neutral-300 bg-white p-3.5 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <CacheOriginBadge fromCache={report.fromCache} />
            <span className="rounded border border-neutral-300 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] font-medium text-black">
              Scoring v{seoAudit.scoringVersion}
            </span>
            {content?.extractionSource && (
              <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700">
                {content.extractionSource === 'BROWSER_RENDERED'
                  ? `Rendered DOM${content.browserProvider ? ` (${content.browserProvider})` : ''}`
                  : 'Static HTML'}
              </span>
            )}
            <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 text-[10px] font-medium text-neutral-700">
              Confidence: <strong className="text-black">{seoAudit.coverage.confidence}</strong> (
              {seoAudit.coverage.evaluatedChecks}/{seoAudit.coverage.totalChecks} checks)
            </span>
          </div>
          <span className="text-[11px] text-neutral-500 tabular-nums">
            Audited {new Date(auditedTimestamp).toLocaleString()}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
          {/* Score & Grade Hero */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-4 lg:col-span-5">
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-lg border-2 border-black bg-black text-white">
              <span className="text-2xl font-bold leading-none tabular-nums">
                {seoAudit.overallScore}
              </span>
              <span className="mt-0.5 text-[10px] text-neutral-300">/ 100</span>
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold tracking-tight text-black">
                  Grade {seoAudit.overallGrade}
                </span>
                <span className="text-xs text-neutral-500">
                  ({seoAudit.coverage.weightCoveragePercent}% weight verified)
                </span>
              </div>
              <p className="truncate font-mono text-xs text-neutral-600">
                {parsed.finalUrl ?? content?.finalUrl ?? parsed.hostname ?? ''}
              </p>
              <p className="text-[11px] text-neutral-500">
                Deterministic 10-category SEO score · HTTP {report.httpStatus ?? 'N/A'} ·{' '}
                {report.responseTimeMs} ms · {report.sslValid ? 'HTTPS Valid' : 'SSL Issue'}
              </p>
            </div>
          </div>

          {/* Interactive 4-Status Summary Counters */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:col-span-7">
            {(
              [
                { key: 'PASSED', label: 'Passed', count: seoAudit.totals.passed },
                { key: 'WARNING', label: 'Warnings', count: seoAudit.totals.warning },
                { key: 'FAILED', label: 'Failed', count: seoAudit.totals.failed },
                { key: 'NOT_TESTED', label: 'Not Tested', count: seoAudit.totals.notTested },
              ] as const
            ).map((bucket) => {
              const active = statusFilter === bucket.key;
              return (
                <button
                  key={bucket.key}
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) => (prev === bucket.key ? 'ALL' : bucket.key))
                  }
                  className={`rounded-md border p-3 text-left transition ${
                    active
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-200 bg-neutral-50 text-black hover:border-black'
                  }`}
                >
                  <p
                    className={`text-[10px] font-semibold uppercase ${
                      active ? 'text-neutral-300' : 'text-neutral-500'
                    }`}
                  >
                    {bucket.label}
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums">{bucket.count}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Coverage notes if partial */}
        {seoAudit.coverage.notes.length > 0 && (
          <div className="rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-[11px] text-neutral-700">
            <span className="font-semibold text-black">Audit Coverage Notes:</span>{' '}
            {seoAudit.coverage.notes.join(' · ')}
          </div>
        )}

        {/* Collapsible Score Breakdown & Point Deductions */}
        <div className="rounded-md border border-neutral-200">
          <button
            type="button"
            onClick={() => setShowDeductions((prev) => !prev)}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-medium text-black hover:bg-neutral-50"
          >
            <span>
              Score Breakdown &amp; Point Deductions ({seoAudit.pointDeductions.length} items)
            </span>
            {showDeductions ? (
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          {showDeductions && (
            <div className="space-y-3 border-t border-neutral-200 bg-neutral-50 p-3.5 text-xs">
              <p className="text-[11px] text-neutral-600">
                Each category is weighted independently (100% total). Untested checks (NOT_TESTED)
                incur zero penalty and weights normalize transparently across evaluated categories.
                AI never assigns or alters scores.
              </p>
              {seoAudit.pointDeductions.length === 0 ? (
                <p className="font-medium text-black">Zero point deductions recorded.</p>
              ) : (
                <div className="max-h-60 overflow-y-auto rounded border border-neutral-200 bg-white divide-y divide-neutral-200">
                  {seoAudit.pointDeductions.map((item) => (
                    <div
                      key={item.checkId}
                      className="flex flex-col gap-1 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-black">
                          {item.checkName}{' '}
                          <span className="font-mono text-[10px] text-neutral-500">
                            ({item.categoryLabel})
                          </span>
                        </p>
                        <p className="truncate text-[11px] text-neutral-600">{item.reason}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-black tabular-nums">
                        -{item.pointsDeducted.toFixed(1)} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* 2. 10 Category Score Cards */}
      <section className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <h3 className="text-xs font-semibold tracking-wide text-black uppercase">
            Category Scores (10 Audit Pillars)
          </h3>
          <span className="text-[11px] text-neutral-500">Click any category to inspect checks</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {seoAudit.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => jumpToCategory(cat.id)}
              className="flex flex-col justify-between rounded-md border border-neutral-200 bg-white p-3 text-left transition hover:border-black"
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className="text-xs font-semibold text-black leading-snug">
                  {cat.shortLabel}
                </span>
                <span className="shrink-0 rounded border border-neutral-300 bg-neutral-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-black">
                  {cat.grade}
                </span>
              </div>
              <div className="mt-2.5 space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-bold text-black tabular-nums">
                    {cat.score !== null ? `${cat.score}` : 'N/A'}
                  </span>
                  <span className="font-mono text-[10px] text-neutral-500">
                    w:{cat.weight}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                  {cat.score !== null && (
                    <div
                      className="h-full rounded-full bg-black"
                      style={{ width: `${Math.max(0, Math.min(100, cat.score))}%` }}
                    />
                  )}
                </div>
                <p className="font-mono text-[10px] text-neutral-500 tabular-nums">
                  {cat.passedCount}P · {cat.warningCount}W · {cat.failedCount}F
                  {cat.notTestedCount > 0 ? ` · ${cat.notTestedCount}NT` : ''}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Mobile vs Desktop PageSpeed Insights & Core Web Vitals */}
      <PageSpeedComparisonPanel pageSpeed={parsed.pageSpeed} />

      {/* 4. Detailed Expandable Category Checks */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'ALL', label: `All (${seoAudit.totals.total})` },
                { key: 'FAILED', label: `Failed (${seoAudit.totals.failed})` },
                { key: 'WARNING', label: `Warnings (${seoAudit.totals.warning})` },
                { key: 'PASSED', label: `Passed (${seoAudit.totals.passed})` },
                { key: 'NOT_TESTED', label: `Not Tested (${seoAudit.totals.notTested})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                  statusFilter === tab.key
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-black hover:text-black'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setAllCategoriesExpanded(true)}
              className="font-medium text-neutral-600 underline underline-offset-2 hover:text-black"
            >
              Expand all
            </button>
            <span className="text-neutral-300">|</span>
            <button
              type="button"
              onClick={() => setAllCategoriesExpanded(false)}
              className="font-medium text-neutral-600 underline underline-offset-2 hover:text-black"
            >
              Collapse all
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {seoAudit.categories.map((cat) => {
            const catChecks = seoAudit.checks.filter(
              (c) =>
                c.category === cat.id &&
                (statusFilter === 'ALL' || c.status === statusFilter),
            );
            if (catChecks.length === 0) {
              return null;
            }
            const isOpen = expandedCategories[cat.id] ?? true;

            return (
              <div
                key={cat.id}
                id={`seo-cat-${cat.id}`}
                className="overflow-hidden rounded-lg border border-neutral-200 bg-white"
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="flex w-full min-w-0 items-center justify-between gap-3 bg-neutral-50 px-4 py-3 text-left transition hover:bg-neutral-100"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-black">{cat.label}</span>
                    <span className="rounded border border-neutral-300 bg-white px-2 py-0.5 font-mono text-[10px] font-bold text-black">
                      {cat.score !== null ? `${cat.score}/100 (${cat.grade})` : 'N/A'}
                    </span>
                    <span className="text-[11px] text-neutral-500 tabular-nums">
                      {cat.passedCount} passed · {cat.warningCount} warn · {cat.failedCount} failed
                      {cat.notTestedCount > 0 ? ` · ${cat.notTestedCount} not tested` : ''}
                    </span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-neutral-600" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-neutral-600" aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div>
                    {catChecks.map((check) => (
                      <CheckDetailRow
                        key={check.id}
                        check={check}
                        defaultExpanded={check.status === 'FAILED'}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Technical, Security, Crawl & Extraction Details */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Security & Headers */}
        <div className="min-w-0 space-y-3 rounded-lg border border-neutral-200 bg-white p-3.5 sm:p-4">
          <div className="flex items-center gap-2 border-b border-neutral-200 pb-2">
            <Shield className="h-4 w-4 text-black" aria-hidden="true" />
            <h3 className="text-xs font-semibold text-black uppercase">
              SSL, Redirects &amp; Security Headers
            </h3>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div>
              <dt className="text-neutral-500">SSL Status</dt>
              <dd className="font-semibold text-black">
                {report.sslValid ? 'Valid HTTPS' : 'Invalid / Missing'}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">TLS Version</dt>
              <dd className="font-mono text-black">{parsed.sslProtocol ?? 'N/A'}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Certificate Expiry</dt>
              <dd className="text-black">
                {parsed.sslDaysRemaining !== null ? `${parsed.sslDaysRemaining} days` : 'N/A'}
              </dd>
            </div>
            <div>
              <dt className="text-neutral-500">HTTP → HTTPS</dt>
              <dd className="text-black">
                {parsed.httpToHttpsRedirect?.tested
                  ? parsed.httpToHttpsRedirect.redirectsToHttps
                    ? `Redirects (${parsed.httpToHttpsRedirect.statusCode})`
                    : `No HTTPS redirect (${parsed.httpToHttpsRedirect.statusCode ?? 'err'})`
                  : 'Not tested'}
              </dd>
            </div>
          </dl>

          {securityHeaderRows.length > 0 && (
            <div className="border-t border-neutral-200 pt-2.5">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Response &amp; Security Headers
              </p>
              <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2 text-[11px]">
                {securityHeaderRows.map((hdr) => (
                  <div
                    key={hdr.name}
                    className="flex items-center justify-between gap-2 rounded bg-neutral-50 px-2 py-1"
                  >
                    <span className="truncate font-mono text-neutral-700">{hdr.name}</span>
                    <span
                      className={`shrink-0 font-semibold ${
                        hdr.value ? 'text-black' : 'text-neutral-400'
                      }`}
                    >
                      {hdr.value ? 'Set' : 'Missing'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Crawlability & Extraction Telemetry */}
        <div className="min-w-0 space-y-3 rounded-lg border border-neutral-200 bg-white p-3.5 sm:p-4">
          <h3 className="border-b border-neutral-200 pb-2 text-xs font-semibold text-black uppercase">
            Crawlability, Extraction &amp; DOM Telemetry
          </h3>
          {content && (
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div className="min-w-0">
                <dt className="text-neutral-500">Visible Words</dt>
                <dd className="break-words font-mono font-medium text-black tabular-nums">
                  {content.wordCount}
                  {content.staticWordCount !== undefined &&
                  content.renderedWordCount !== undefined &&
                  content.renderedWordCount !== null &&
                  content.staticWordCount !== content.renderedWordCount
                    ? ` (static ${content.staticWordCount})`
                    : ''}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-neutral-500">Main Content Words</dt>
                <dd className="break-words font-mono font-medium text-black tabular-nums">
                  {content.mainContentWordCount ?? 'No <main>'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-neutral-500">Headings (H1/H2/H3)</dt>
                <dd className="font-mono font-medium text-black tabular-nums">
                  {content.h1Count} / {content.h2Count} / {content.h3Count}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-neutral-500">Images (Alt Breakdown)</dt>
                <dd className="break-words font-mono text-black tabular-nums">
                  {content.imageCount} total · {content.imagesMissingAlt} missing ·{' '}
                  {content.imagesEmptyAlt ?? 0} empty
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-neutral-500">robots.txt</dt>
                <dd className="break-words text-black">
                  {tech?.robotsTxt.tested
                    ? tech.robotsTxt.exists
                      ? tech.robotsTxt.blocksAllCrawlers
                        ? 'Blocks All Crawlers'
                        : `OK (${tech.robotsTxt.sitemapUrls.length} sitemaps)`
                      : `Missing (${tech.robotsTxt.httpStatus ?? 'N/A'})`
                    : 'Not tested'}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-neutral-500">XML Sitemap</dt>
                <dd className="break-words text-black">
                  {tech?.sitemapXml.tested
                    ? tech.sitemapXml.validXml
                      ? `${tech.sitemapXml.sitemapType} (${tech.sitemapXml.urlCount} URLs)`
                      : tech.sitemapXml.exists
                        ? 'Invalid XML'
                        : 'Not found'
                    : 'Not tested'}
                </dd>
              </div>
            </dl>
          )}

          {content?.structuredData && content.structuredData.schemaTypes.length > 0 && (
            <div className="border-t border-neutral-200 pt-2">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Detected Schema.org Types
              </p>
              <div className="mt-1 flex flex-wrap gap-1">
                {content.structuredData.schemaTypes.map((st) => (
                  <span
                    key={st}
                    className="rounded border border-neutral-300 bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-black"
                  >
                    {st}
                  </span>
                ))}
              </div>
            </div>
          )}

          {tech && tech.sampledLinks.items.length > 0 && (
            <div className="border-t border-neutral-200 pt-2">
              <p className="text-[10px] font-semibold text-neutral-500 uppercase">
                Sampled Links ({tech.sampledLinks.okCount} OK · {tech.sampledLinks.redirectedCount}{' '}
                Redirect · {tech.sampledLinks.brokenCount} Broken ·{' '}
                {tech.sampledLinks.unverifiedCount} Unverified)
              </p>
              <div className="mt-1.5 max-h-36 overflow-y-auto space-y-1 text-[11px]">
                {tech.sampledLinks.items.map((item) => (
                  <div
                    key={item.url}
                    className="flex min-w-0 items-center justify-between gap-2 rounded bg-neutral-50 px-2 py-1"
                  >
                    <span className="min-w-0 flex-1 truncate font-mono text-neutral-700">
                      {item.url}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] font-semibold text-black uppercase">
                      {item.outcome}
                      {item.statusCode ? ` (${item.statusCode})` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. Clearly Separated Gemini Executive Summary & Prioritized Action Plan */}
      <GroundedGeminiPanel analysis={parsed.aiAnalysis} />
    </div>
  );
}
