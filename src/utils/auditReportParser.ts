import type {
  AuditConfidenceLevel,
  AuditReportSummaryDto,
  CapturedResponseHeadersDto,
  DualPageSpeedReportDto,
  GeminiActionPlanItemDto,
  GeminiAnalysisStatus,
  GeminiAuditAnalysisDto,
  GeminiAuditFindingDto,
  GeminiFindingCategory,
  GeminiFindingSeverity,
  HttpToHttpsRedirectDto,
  PageSpeedStrategyReportDto,
  SeoAuditCheckDto,
  SeoAuditReportDto,
  SeoCategoryId,
  SeoCategoryScoreDto,
  SeoCheckSeverity,
  SeoCheckSource,
  SeoCheckStatus,
  SeoGrade,
  SeoPointDeductionDto,
  TechnicalCrawlSignalsDto,
  WebsiteContentSummaryDto,
} from '../types/api';

export interface ParsedAuditPayload {
  readonly auditEngine: 'LEADPULSE_V2' | 'GEMINI' | 'PAGESPEED';
  readonly scoringVersion: string;
  readonly isLegacyReport: boolean;
  readonly lighthouseMetricsMeasured: boolean;
  readonly auditedAt: string | null;
  readonly hostname: string | null;
  readonly sslProtocol: string | null;
  readonly sslIssuer: string | null;
  readonly sslExpiresAt: string | null;
  readonly sslDaysRemaining: number | null;
  readonly sslError: string | null;
  readonly finalUrl: string | null;
  readonly redirectChain: ReadonlyArray<string>;
  readonly httpError: string | null;
  readonly responseHeaders: CapturedResponseHeadersDto | null;
  readonly httpToHttpsRedirect: HttpToHttpsRedirectDto | null;
  readonly legacyCwv: {
    readonly fcp: string | null;
    readonly lcp: string | null;
    readonly cls: string | null;
    readonly tbt: string | null;
  };
  readonly seoAudit: SeoAuditReportDto | null;
  readonly pageSpeed: DualPageSpeedReportDto | null;
  readonly technicalSignals: TechnicalCrawlSignalsDto | null;
  readonly contentSnapshot: WebsiteContentSummaryDto | null;
  readonly aiAnalysis: GeminiAuditAnalysisDto | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(obj: Record<string, unknown> | null, key: string): string | null {
  if (!obj) return null;
  const val = obj[key];
  return typeof val === 'string' ? val : null;
}

function readNumber(obj: Record<string, unknown> | null, key: string): number | null {
  if (!obj) return null;
  const val = obj[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
}

function readBoolean(obj: Record<string, unknown> | null, key: string): boolean | null {
  if (!obj) return null;
  const val = obj[key];
  return typeof val === 'boolean' ? val : null;
}

function readStringArray(obj: Record<string, unknown> | null, key: string): string[] {
  if (!obj) return [];
  const val = obj[key];
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === 'string');
}

function isFindingCategory(value: string): value is GeminiFindingCategory {
  return (
    value === 'SEO' ||
    value === 'CONTENT' ||
    value === 'UX' ||
    value === 'ACCESSIBILITY' ||
    value === 'CONVERSION' ||
    value === 'TRUST_SECURITY' ||
    value === 'SEO_ONPAGE' ||
    value === 'UX_STRUCTURE'
  );
}

function isFindingSeverity(value: string): value is GeminiFindingSeverity {
  return value === 'HIGH' || value === 'MEDIUM' || value === 'LOW';
}

function isAnalysisStatus(value: string): value is GeminiAnalysisStatus {
  return (
    value === 'COMPLETED' ||
    value === 'SKIPPED' ||
    value === 'UNAVAILABLE' ||
    value === 'FAILED'
  );
}

function isSeoCategoryId(value: string): value is SeoCategoryId {
  return (
    value === 'on_page_seo' ||
    value === 'content_analysis' ||
    value === 'technical_seo' ||
    value === 'performance' ||
    value === 'images' ||
    value === 'links' ||
    value === 'mobile_usability' ||
    value === 'security' ||
    value === 'social_metadata' ||
    value === 'structured_data'
  );
}

function isSeoCheckStatus(value: string): value is SeoCheckStatus {
  return (
    value === 'PASSED' ||
    value === 'WARNING' ||
    value === 'FAILED' ||
    value === 'NOT_TESTED'
  );
}

function isSeoCheckSeverity(value: string): value is SeoCheckSeverity {
  return value === 'HIGH' || value === 'MEDIUM' || value === 'LOW' || value === 'INFO';
}

function isSeoCheckSource(value: string): value is SeoCheckSource {
  return (
    value === 'HTTP_EXTRACTION' ||
    value === 'BROWSER_RENDERED_DOM' ||
    value === 'TLS_HTTP_PROBE' ||
    value === 'TECHNICAL_CRAWL' ||
    value === 'PAGESPEED_MOBILE' ||
    value === 'PAGESPEED_DESKTOP' ||
    value === 'PAGESPEED_CRUX'
  );
}

function isSeoGrade(value: string): value is SeoGrade {
  return (
    value === 'A+' ||
    value === 'A' ||
    value === 'A-' ||
    value === 'B+' ||
    value === 'B' ||
    value === 'B-' ||
    value === 'C+' ||
    value === 'C' ||
    value === 'C-' ||
    value === 'D' ||
    value === 'F' ||
    value === 'N/A'
  );
}

function isConfidenceLevel(value: string): value is AuditConfidenceLevel {
  return value === 'HIGH' || value === 'MEDIUM' || value === 'LOW';
}

export function parseWebsiteContentSummary(raw: unknown): WebsiteContentSummaryDto | null {
  if (!isRecord(raw)) return null;
  const finalUrl = readString(raw, 'finalUrl');
  const bytesRead = readNumber(raw, 'bytesRead');
  const wordCount = readNumber(raw, 'wordCount');
  const sufficientContent = readBoolean(raw, 'sufficientContent');
  if (
    finalUrl === null ||
    bytesRead === null ||
    wordCount === null ||
    sufficientContent === null
  ) {
    return null;
  }

  const sdRaw = isRecord(raw.structuredData) ? raw.structuredData : null;
  const ogRaw = isRecord(raw.openGraph) ? raw.openGraph : null;
  const twRaw = isRecord(raw.twitterCard) ? raw.twitterCard : null;
  const extractionSourceRaw = readString(raw, 'extractionSource');

  return {
    finalUrl,
    httpStatus: readNumber(raw, 'httpStatus'),
    contentType: readString(raw, 'contentType'),
    bytesRead,
    title: readString(raw, 'title'),
    metaDescription: readString(raw, 'metaDescription'),
    lang: readString(raw, 'lang'),
    wordCount,
    staticWordCount: readNumber(raw, 'staticWordCount') ?? undefined,
    renderedWordCount:
      raw.renderedWordCount === null ? null : (readNumber(raw, 'renderedWordCount') ?? undefined),
    mainContentWordCount:
      raw.mainContentWordCount === null
        ? null
        : (readNumber(raw, 'mainContentWordCount') ?? undefined),
    h1Count: readNumber(raw, 'h1Count') ?? 0,
    h2Count: readNumber(raw, 'h2Count') ?? 0,
    h3Count: readNumber(raw, 'h3Count') ?? 0,
    h4Count: readNumber(raw, 'h4Count') ?? undefined,
    h5Count: readNumber(raw, 'h5Count') ?? undefined,
    h6Count: readNumber(raw, 'h6Count') ?? undefined,
    linkCount: readNumber(raw, 'linkCount') ?? 0,
    internalLinkCount: readNumber(raw, 'internalLinkCount') ?? 0,
    externalLinkCount: readNumber(raw, 'externalLinkCount') ?? 0,
    nofollowLinkCount: readNumber(raw, 'nofollowLinkCount') ?? undefined,
    emptyOrInvalidLinkCount: readNumber(raw, 'emptyOrInvalidLinkCount') ?? undefined,
    imageCount: readNumber(raw, 'imageCount') ?? 0,
    imagesMissingAlt: readNumber(raw, 'imagesMissingAlt') ?? 0,
    imagesEmptyAlt: readNumber(raw, 'imagesEmptyAlt') ?? undefined,
    imagesDescriptiveAlt: readNumber(raw, 'imagesDescriptiveAlt') ?? undefined,
    imagesWithDimensions: readNumber(raw, 'imagesWithDimensions') ?? undefined,
    modernImageFormatCount: readNumber(raw, 'modernImageFormatCount') ?? undefined,
    legacyImageFormatCount: readNumber(raw, 'legacyImageFormatCount') ?? undefined,
    formCount: readNumber(raw, 'formCount') ?? 0,
    hasContactForm: readBoolean(raw, 'hasContactForm') ?? false,
    hasMailtoLink: readBoolean(raw, 'hasMailtoLink') ?? false,
    hasTelLink: readBoolean(raw, 'hasTelLink') ?? false,
    hasViewportMeta: readBoolean(raw, 'hasViewportMeta') ?? false,
    viewportContent: readString(raw, 'viewportContent'),
    viewportBlocksZoom: readBoolean(raw, 'viewportBlocksZoom') ?? undefined,
    hasCanonicalLink: readBoolean(raw, 'hasCanonicalLink') ?? false,
    canonicalUrl: readString(raw, 'canonicalUrl'),
    metaRobots: readString(raw, 'metaRobots'),
    hasStructuredData: readBoolean(raw, 'hasStructuredData') ?? false,
    structuredData: sdRaw
      ? {
          hasJsonLd: readBoolean(sdRaw, 'hasJsonLd') ?? false,
          hasMicrodata: readBoolean(sdRaw, 'hasMicrodata') ?? false,
          hasRdfa: readBoolean(sdRaw, 'hasRdfa') ?? false,
          jsonLdBlockCount: readNumber(sdRaw, 'jsonLdBlockCount') ?? 0,
          validJsonLdCount: readNumber(sdRaw, 'validJsonLdCount') ?? 0,
          invalidJsonLdCount: readNumber(sdRaw, 'invalidJsonLdCount') ?? 0,
          jsonLdErrors: readStringArray(sdRaw, 'jsonLdErrors'),
          schemaTypes: readStringArray(sdRaw, 'schemaTypes'),
        }
      : undefined,
    openGraph: ogRaw
      ? {
          title: readString(ogRaw, 'title'),
          description: readString(ogRaw, 'description'),
          image: readString(ogRaw, 'image'),
          url: readString(ogRaw, 'url'),
          type: readString(ogRaw, 'type'),
        }
      : undefined,
    twitterCard: twRaw
      ? {
          card: readString(twRaw, 'card'),
          title: readString(twRaw, 'title'),
          description: readString(twRaw, 'description'),
          image: readString(twRaw, 'image'),
        }
      : undefined,
    sufficientContent,
    insufficientReason: readString(raw, 'insufficientReason'),
    extractionQuality: readString(raw, 'extractionQuality') ?? undefined,
    extractionSource:
      extractionSourceRaw === 'HTTP_STATIC' || extractionSourceRaw === 'BROWSER_RENDERED'
        ? extractionSourceRaw
        : undefined,
    browserFallbackUsed: readBoolean(raw, 'browserFallbackUsed') ?? undefined,
    browserProvider: readString(raw, 'browserProvider'),
    domInspectable: readBoolean(raw, 'domInspectable') ?? undefined,
    extractionWarnings: readStringArray(raw, 'extractionWarnings'),
    uninspectableElements: readStringArray(raw, 'uninspectableElements'),
  };
}

export function parseGeminiAnalysis(raw: unknown): GeminiAuditAnalysisDto | null {
  if (!isRecord(raw)) return null;
  const statusRaw = readString(raw, 'status');
  const provider = readString(raw, 'provider');
  const source = readString(raw, 'source');
  if (
    !statusRaw ||
    !isAnalysisStatus(statusRaw) ||
    provider !== 'gemini' ||
    (source !== 'GEMINI_PRIMARY_AUDIT' &&
      source !== 'GEMINI_CONTENT_ANALYSIS' &&
      source !== 'GEMINI_GROUNDED_SUMMARY')
  ) {
    return null;
  }

  const rawFindings = Array.isArray(raw.findings) ? raw.findings : [];
  const findings: GeminiAuditFindingDto[] = [];
  for (const item of rawFindings) {
    if (!isRecord(item)) continue;
    const category = readString(item, 'category');
    const severity = readString(item, 'severity');
    const title = readString(item, 'title');
    const evidence = readString(item, 'evidence');
    const explanation = readString(item, 'explanation');
    const recommendation = readString(item, 'recommendation');
    const checkId = readString(item, 'checkId');
    if (
      category &&
      isFindingCategory(category) &&
      severity &&
      isFindingSeverity(severity) &&
      title &&
      evidence &&
      recommendation
    ) {
      findings.push({
        ...(checkId ? { checkId } : {}),
        category,
        severity,
        title,
        evidence,
        explanation,
        recommendation,
      });
    }
  }

  const rawPlan = Array.isArray(raw.prioritizedActionPlan) ? raw.prioritizedActionPlan : [];
  const prioritizedActionPlan: GeminiActionPlanItemDto[] = [];
  for (const item of rawPlan) {
    if (!isRecord(item)) continue;
    const priority = readString(item, 'priority');
    const title = readString(item, 'title');
    const impact = readString(item, 'impact');
    const effort = readString(item, 'effort');
    const action = readString(item, 'action');
    if (
      (priority === 'P1' || priority === 'P2' || priority === 'P3') &&
      title &&
      (impact === 'HIGH' || impact === 'MEDIUM' || impact === 'LOW') &&
      (effort === 'LOW' || effort === 'MEDIUM' || effort === 'HIGH') &&
      action
    ) {
      prioritizedActionPlan.push({
        priority,
        title,
        checkIds: readStringArray(item, 'checkIds'),
        impact,
        effort,
        action,
      });
    }
  }

  return {
    status: statusRaw,
    provider: 'gemini',
    model: readString(raw, 'model'),
    source,
    disclaimer:
      readString(raw, 'disclaimer') ??
      'AI executive summary grounded strictly in verified audit checks. Does not calculate or alter deterministic SEO scores.',
    analyzedAt: readString(raw, 'analyzedAt'),
    summary: readString(raw, 'summary'),
    businessContext: readString(raw, 'businessContext'),
    strengths: readStringArray(raw, 'strengths'),
    findings,
    prioritizedActionPlan,
    outreachAngle: readString(raw, 'outreachAngle'),
    error: readString(raw, 'error'),
  };
}

function parsePageSpeedStrategy(
  raw: unknown,
  strategy: 'mobile' | 'desktop',
): PageSpeedStrategyReportDto | null {
  if (!isRecord(raw)) return null;
  const status = readString(raw, 'status');
  if (status !== 'COMPLETED' && status !== 'UNAVAILABLE' && status !== 'FAILED') {
    return null;
  }
  const scoresRaw = isRecord(raw.scores) ? raw.scores : null;
  const labRaw = isRecord(raw.labMetrics) ? raw.labMetrics : null;
  const fieldRaw = isRecord(raw.fieldMetrics) ? raw.fieldMetrics : null;
  const imgRaw = isRecord(raw.oversizedImages) ? raw.oversizedImages : null;

  return {
    strategy,
    status,
    finalUrl: readString(raw, 'finalUrl'),
    fetchTime: readString(raw, 'fetchTime'),
    scores: {
      performance: readNumber(scoresRaw, 'performance'),
      accessibility: readNumber(scoresRaw, 'accessibility'),
      bestPractices: readNumber(scoresRaw, 'bestPractices'),
      seo: readNumber(scoresRaw, 'seo'),
    },
    labMetrics: {
      lcp: readString(labRaw, 'lcp'),
      lcpMs: readNumber(labRaw, 'lcpMs'),
      fcp: readString(labRaw, 'fcp'),
      fcpMs: readNumber(labRaw, 'fcpMs'),
      cls: readString(labRaw, 'cls'),
      clsValue: readNumber(labRaw, 'clsValue'),
      tbt: readString(labRaw, 'tbt'),
      tbtMs: readNumber(labRaw, 'tbtMs'),
      speedIndex: readString(labRaw, 'speedIndex'),
      speedIndexMs: readNumber(labRaw, 'speedIndexMs'),
      tti: readString(labRaw, 'tti'),
      ttiMs: readNumber(labRaw, 'ttiMs'),
      ttfb: readString(labRaw, 'ttfb'),
      ttfbMs: readNumber(labRaw, 'ttfbMs'),
    },
    fieldMetrics: fieldRaw
      ? {
          overallCategory: readString(fieldRaw, 'overallCategory'),
          lcpMs: readNumber(fieldRaw, 'lcpMs'),
          inpMs: readNumber(fieldRaw, 'inpMs'),
          clsValue: readNumber(fieldRaw, 'clsValue'),
          fcpMs: readNumber(fieldRaw, 'fcpMs'),
        }
      : null,
    oversizedImages: imgRaw
      ? {
          opportunityCount: readNumber(imgRaw, 'opportunityCount') ?? 0,
          totalSavingsBytes: readNumber(imgRaw, 'totalSavingsBytes') ?? 0,
          auditIds: readStringArray(imgRaw, 'auditIds'),
        }
      : null,
    error: readString(raw, 'error'),
  };
}

function parseDualPageSpeed(raw: unknown): DualPageSpeedReportDto | null {
  if (!isRecord(raw)) return null;
  const status = readString(raw, 'status');
  const mobile = parsePageSpeedStrategy(raw.mobile, 'mobile');
  const desktop = parsePageSpeedStrategy(raw.desktop, 'desktop');
  if (
    !mobile ||
    !desktop ||
    (status !== 'COMPLETED' &&
      status !== 'PARTIAL' &&
      status !== 'UNAVAILABLE' &&
      status !== 'FAILED')
  ) {
    return null;
  }

  return {
    status,
    apiKeyConfigured: readBoolean(raw, 'apiKeyConfigured') ?? false,
    targetUrl: readString(raw, 'targetUrl') ?? '',
    fetchedAt: readString(raw, 'fetchedAt'),
    mobile,
    desktop,
  };
}

function parseTechnicalSignals(raw: unknown): TechnicalCrawlSignalsDto | null {
  if (!isRecord(raw)) return null;
  const robotsRaw = isRecord(raw.robotsTxt) ? raw.robotsTxt : null;
  const sitemapRaw = isRecord(raw.sitemapXml) ? raw.sitemapXml : null;
  const linksRaw = isRecord(raw.sampledLinks) ? raw.sampledLinks : null;
  if (!robotsRaw || !sitemapRaw || !linksRaw) return null;

  const sitemapTypeRaw = readString(sitemapRaw, 'sitemapType');
  const sitemapType: 'urlset' | 'sitemapindex' | 'unknown' =
    sitemapTypeRaw === 'urlset' || sitemapTypeRaw === 'sitemapindex'
      ? sitemapTypeRaw
      : 'unknown';

  const rawItems = Array.isArray(linksRaw.items) ? linksRaw.items : [];
  const items: TechnicalCrawlSignalsDto['sampledLinks']['items'][number][] = [];
  for (const entry of rawItems) {
    if (!isRecord(entry)) continue;
    const url = readString(entry, 'url');
    const linkType = readString(entry, 'linkType');
    const outcome = readString(entry, 'outcome');
    if (
      url &&
      (linkType === 'internal' || linkType === 'external') &&
      (outcome === 'OK' ||
        outcome === 'REDIRECTED' ||
        outcome === 'BROKEN' ||
        outcome === 'UNVERIFIED')
    ) {
      items.push({
        url,
        linkType,
        statusCode: readNumber(entry, 'statusCode'),
        redirected: readBoolean(entry, 'redirected') ?? false,
        finalUrl: readString(entry, 'finalUrl'),
        outcome,
        note: readString(entry, 'note'),
      });
    }
  }

  return {
    robotsTxt: {
      tested: readBoolean(robotsRaw, 'tested') ?? false,
      url: readString(robotsRaw, 'url') ?? '',
      httpStatus: readNumber(robotsRaw, 'httpStatus'),
      exists: readBoolean(robotsRaw, 'exists') ?? false,
      blocksAllCrawlers: readBoolean(robotsRaw, 'blocksAllCrawlers') ?? false,
      disallowedPathCount: readNumber(robotsRaw, 'disallowedPathCount') ?? 0,
      sitemapUrls: readStringArray(robotsRaw, 'sitemapUrls'),
      error: readString(robotsRaw, 'error'),
    },
    sitemapXml: {
      tested: readBoolean(sitemapRaw, 'tested') ?? false,
      url: readString(sitemapRaw, 'url') ?? '',
      httpStatus: readNumber(sitemapRaw, 'httpStatus'),
      exists: readBoolean(sitemapRaw, 'exists') ?? false,
      validXml: readBoolean(sitemapRaw, 'validXml') ?? false,
      sitemapType,
      urlCount: readNumber(sitemapRaw, 'urlCount') ?? 0,
      error: readString(sitemapRaw, 'error'),
    },
    sampledLinks: {
      testedCount: readNumber(linksRaw, 'testedCount') ?? 0,
      okCount: readNumber(linksRaw, 'okCount') ?? 0,
      redirectedCount: readNumber(linksRaw, 'redirectedCount') ?? 0,
      brokenCount: readNumber(linksRaw, 'brokenCount') ?? 0,
      unverifiedCount: readNumber(linksRaw, 'unverifiedCount') ?? 0,
      items,
    },
  };
}

function parseSeoAuditReport(raw: unknown): SeoAuditReportDto | null {
  if (!isRecord(raw)) return null;
  const scoringVersion = readString(raw, 'scoringVersion');
  const overallScore = readNumber(raw, 'overallScore');
  const overallGradeRaw = readString(raw, 'overallGrade');
  const totalsRaw = isRecord(raw.totals) ? raw.totals : null;
  const coverageRaw = isRecord(raw.coverage) ? raw.coverage : null;
  if (
    !scoringVersion ||
    overallScore === null ||
    !overallGradeRaw ||
    !isSeoGrade(overallGradeRaw) ||
    !totalsRaw ||
    !coverageRaw
  ) {
    return null;
  }

  const confidenceRaw = readString(coverageRaw, 'confidence') ?? 'MEDIUM';
  const confidence: AuditConfidenceLevel = isConfidenceLevel(confidenceRaw)
    ? confidenceRaw
    : 'MEDIUM';

  const rawCategories = Array.isArray(raw.categories) ? raw.categories : [];
  const categories: SeoCategoryScoreDto[] = [];
  for (const entry of rawCategories) {
    if (!isRecord(entry)) continue;
    const id = readString(entry, 'id');
    const label = readString(entry, 'label');
    const shortLabel = readString(entry, 'shortLabel');
    const grade = readString(entry, 'grade');
    if (id && isSeoCategoryId(id) && label && shortLabel && grade && isSeoGrade(grade)) {
      categories.push({
        id,
        label,
        shortLabel,
        weight: readNumber(entry, 'weight') ?? 0,
        effectiveWeight: readNumber(entry, 'effectiveWeight') ?? 0,
        score: readNumber(entry, 'score'),
        grade,
        passedCount: readNumber(entry, 'passedCount') ?? 0,
        warningCount: readNumber(entry, 'warningCount') ?? 0,
        failedCount: readNumber(entry, 'failedCount') ?? 0,
        notTestedCount: readNumber(entry, 'notTestedCount') ?? 0,
        totalChecks: readNumber(entry, 'totalChecks') ?? 0,
        evaluatedChecks: readNumber(entry, 'evaluatedChecks') ?? 0,
      });
    }
  }

  const rawDeductions = Array.isArray(raw.pointDeductions) ? raw.pointDeductions : [];
  const pointDeductions: SeoPointDeductionDto[] = [];
  for (const entry of rawDeductions) {
    if (!isRecord(entry)) continue;
    const checkId = readString(entry, 'checkId');
    const checkName = readString(entry, 'checkName');
    const category = readString(entry, 'category');
    const categoryLabel = readString(entry, 'categoryLabel');
    const status = readString(entry, 'status');
    const severity = readString(entry, 'severity');
    const pointsDeducted = readNumber(entry, 'pointsDeducted');
    const reason = readString(entry, 'reason');
    if (
      checkId &&
      checkName &&
      category &&
      isSeoCategoryId(category) &&
      categoryLabel &&
      (status === 'WARNING' || status === 'FAILED' || status === 'PASSED') &&
      severity &&
      isSeoCheckSeverity(severity) &&
      pointsDeducted !== null &&
      reason
    ) {
      pointDeductions.push({
        checkId,
        checkName,
        category,
        categoryLabel,
        status,
        severity,
        pointsDeducted,
        reason,
      });
    }
  }

  const rawChecks = Array.isArray(raw.checks) ? raw.checks : [];
  const checks: SeoAuditCheckDto[] = [];
  for (const entry of rawChecks) {
    if (!isRecord(entry)) continue;
    const id = readString(entry, 'id');
    const name = readString(entry, 'name');
    const category = readString(entry, 'category');
    const status = readString(entry, 'status');
    const severity = readString(entry, 'severity');
    const measuredValue = readString(entry, 'measuredValue');
    const expectedRule = readString(entry, 'expectedRule');
    const evidence = readString(entry, 'evidence');
    const explanation = readString(entry, 'explanation');
    const recommendedFix = readString(entry, 'recommendedFix');
    const source = readString(entry, 'source');
    if (
      id &&
      name &&
      category &&
      isSeoCategoryId(category) &&
      status &&
      isSeoCheckStatus(status) &&
      severity &&
      isSeoCheckSeverity(severity) &&
      measuredValue !== null &&
      expectedRule !== null &&
      evidence !== null &&
      explanation !== null &&
      recommendedFix !== null &&
      source &&
      isSeoCheckSource(source)
    ) {
      checks.push({
        id,
        name,
        category,
        status,
        severity,
        measuredValue,
        expectedRule,
        evidence,
        explanation,
        recommendedFix,
        source,
        weight: readNumber(entry, 'weight') ?? 1,
        scoreRatio: readNumber(entry, 'scoreRatio') ?? undefined,
      });
    }
  }

  return {
    scoringVersion,
    overallScore,
    overallGrade: overallGradeRaw,
    totals: {
      passed: readNumber(totalsRaw, 'passed') ?? 0,
      warning: readNumber(totalsRaw, 'warning') ?? 0,
      failed: readNumber(totalsRaw, 'failed') ?? 0,
      notTested: readNumber(totalsRaw, 'notTested') ?? 0,
      total: readNumber(totalsRaw, 'total') ?? checks.length,
      evaluated: readNumber(totalsRaw, 'evaluated') ?? 0,
    },
    coverage: {
      evaluatedChecks: readNumber(coverageRaw, 'evaluatedChecks') ?? 0,
      totalChecks: readNumber(coverageRaw, 'totalChecks') ?? checks.length,
      checkCoveragePercent: readNumber(coverageRaw, 'checkCoveragePercent') ?? 0,
      weightCoveragePercent: readNumber(coverageRaw, 'weightCoveragePercent') ?? 0,
      confidence,
      notes: readStringArray(coverageRaw, 'notes'),
    },
    categories,
    pointDeductions,
    checks,
  };
}

function parseResponseHeaders(raw: unknown): CapturedResponseHeadersDto | null {
  if (!isRecord(raw)) return null;
  return {
    strictTransportSecurity: readString(raw, 'strictTransportSecurity'),
    contentSecurityPolicy: readString(raw, 'contentSecurityPolicy'),
    xFrameOptions: readString(raw, 'xFrameOptions'),
    xContentTypeOptions: readString(raw, 'xContentTypeOptions'),
    referrerPolicy: readString(raw, 'referrerPolicy'),
    permissionsPolicy: readString(raw, 'permissionsPolicy'),
    xRobotsTag: readString(raw, 'xRobotsTag'),
    contentEncoding: readString(raw, 'contentEncoding'),
    cacheControl: readString(raw, 'cacheControl'),
    server: readString(raw, 'server'),
  };
}

function parseHttpToHttpsRedirect(raw: unknown): HttpToHttpsRedirectDto | null {
  if (!isRecord(raw)) return null;
  return {
    tested: readBoolean(raw, 'tested') ?? false,
    redirectsToHttps: readBoolean(raw, 'redirectsToHttps') ?? false,
    statusCode: readNumber(raw, 'statusCode'),
    location: readString(raw, 'location'),
    error: readString(raw, 'error'),
  };
}

export function parseRawAuditPayload(raw: Record<string, unknown> | null): ParsedAuditPayload {
  if (!raw) {
    return {
      auditEngine: 'PAGESPEED',
      scoringVersion: '1.0-legacy',
      isLegacyReport: true,
      lighthouseMetricsMeasured: true,
      auditedAt: null,
      hostname: null,
      sslProtocol: null,
      sslIssuer: null,
      sslExpiresAt: null,
      sslDaysRemaining: null,
      sslError: null,
      finalUrl: null,
      redirectChain: [],
      httpError: null,
      responseHeaders: null,
      httpToHttpsRedirect: null,
      legacyCwv: { fcp: null, lcp: null, cls: null, tbt: null },
      seoAudit: null,
      pageSpeed: null,
      technicalSignals: null,
      contentSnapshot: null,
      aiAnalysis: null,
    };
  }

  const engineRaw = readString(raw, 'auditEngine');
  const seoAudit = parseSeoAuditReport(raw.seoAudit);
  const auditEngine: 'LEADPULSE_V2' | 'GEMINI' | 'PAGESPEED' =
    engineRaw === 'LEADPULSE_V2' || seoAudit !== null
      ? 'LEADPULSE_V2'
      : engineRaw === 'GEMINI'
        ? 'GEMINI'
        : 'PAGESPEED';

  const scoringVersion =
    readString(raw, 'scoringVersion') ??
    seoAudit?.scoringVersion ??
    (auditEngine === 'LEADPULSE_V2' ? '2.0.0' : '1.0-legacy');

  const lighthouseFlag = readBoolean(raw, 'lighthouseMetricsMeasured');
  const lighthouseMetricsMeasured =
    lighthouseFlag !== null ? lighthouseFlag : auditEngine === 'PAGESPEED';

  const tls = isRecord(raw.tls) ? raw.tls : null;
  const http = isRecord(raw.http) ? raw.http : null;
  const pageSpeedRaw = isRecord(raw.pageSpeed) ? raw.pageSpeed : null;
  const cwv = pageSpeedRaw && isRecord(pageSpeedRaw.coreWebVitals) ? pageSpeedRaw.coreWebVitals : null;

  return {
    auditEngine,
    scoringVersion,
    isLegacyReport: auditEngine !== 'LEADPULSE_V2',
    lighthouseMetricsMeasured,
    auditedAt: readString(raw, 'auditedAt'),
    hostname: readString(raw, 'hostname'),
    sslProtocol: readString(tls, 'sslProtocol'),
    sslIssuer: readString(tls, 'sslIssuer'),
    sslExpiresAt: readString(tls, 'sslExpiresAt'),
    sslDaysRemaining: readNumber(tls, 'sslDaysRemaining'),
    sslError: readString(tls, 'sslError'),
    finalUrl: readString(http, 'finalUrl'),
    redirectChain: readStringArray(http, 'redirectChain'),
    httpError: readString(http, 'httpError'),
    responseHeaders: parseResponseHeaders(http?.responseHeaders),
    httpToHttpsRedirect: parseHttpToHttpsRedirect(http?.httpToHttpsRedirect),
    legacyCwv: {
      fcp: readString(cwv, 'fcp'),
      lcp: readString(cwv, 'lcp'),
      cls: readString(cwv, 'cls'),
      tbt: readString(cwv, 'tbt'),
    },
    seoAudit,
    pageSpeed: parseDualPageSpeed(raw.pageSpeed),
    technicalSignals: parseTechnicalSignals(raw.technicalSignals),
    contentSnapshot: parseWebsiteContentSummary(raw.contentSnapshot),
    aiAnalysis: parseGeminiAnalysis(raw.aiAnalysis),
  };
}

/**
 * Formats an honest, compact audit summary string for LeadsPage and DashboardPage tables.
 * Never displays legacy sentinel `Perf 0 · SEO 0` when PageSpeed was not measured.
 */
export function formatAuditSummaryLine(audit: AuditReportSummaryDto): string {
  const parsed = parseRawAuditPayload(audit.rawPayload);
  const sslText = audit.sslValid ? 'SSL OK' : 'SSL Fail';

  if (parsed.auditEngine === 'LEADPULSE_V2' && parsed.seoAudit) {
    const mobilePerf =
      parsed.pageSpeed?.mobile.status === 'COMPLETED'
        ? parsed.pageSpeed.mobile.scores.performance
        : null;
    if (mobilePerf !== null) {
      return `Grade ${parsed.seoAudit.overallGrade} · Mobile ${mobilePerf} · ${sslText}`;
    }
    return `Grade ${parsed.seoAudit.overallGrade} · ${parsed.seoAudit.totals.passed}/${parsed.seoAudit.totals.evaluated} checks · ${sslText}`;
  }

  if (parsed.lighthouseMetricsMeasured) {
    return `Perf ${audit.performanceScore} · SEO ${audit.seoScore} · ${sslText}`;
  }

  return `AI Audit · ${sslText}`;
}
