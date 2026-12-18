export type UserRole = 'ADMIN' | 'PUBLIC';
export type LoginPortal = 'ADMIN' | 'PUBLIC';
export type PlanTier = 'STARTER' | 'PRO' | 'ENTERPRISE';
export type LeadStatus = 'NEW' | 'AUDITED' | 'CONTACTED' | 'CONVERTED';
export type LeadSortField = 'createdAt' | 'updatedAt' | 'score' | 'companyName' | 'status';
export type SortOrder = 'asc' | 'desc';
export type CreditPackId = 'STARTER_50' | 'GROWTH_200' | 'AGENCY_500';
export type WebhookEventStatus = 'PENDING' | 'PROCESSED' | 'FAILED' | 'IGNORED';
export type CreditTransactionReason =
  | 'STARTER_GRANT'
  | 'AUDIT_EXECUTION'
  | 'AUDIT_REFUND'
  | 'STRIPE_TOPUP'
  | 'ADMIN_OVERRIDE';

export interface ApiErrorDetail {
  readonly path?: string;
  readonly message: string;
}

export interface ApiErrorEnvelope {
  readonly success: false;
  readonly error: {
    readonly code: string;
    readonly message: string;
    readonly details?: ReadonlyArray<ApiErrorDetail> | Record<string, unknown>;
  };
  readonly requestId: string;
}

export type GeminiFindingCategory =
  | 'SEO'
  | 'CONTENT'
  | 'UX'
  | 'ACCESSIBILITY'
  | 'CONVERSION'
  | 'TRUST_SECURITY'
  | 'SEO_ONPAGE'
  | 'UX_STRUCTURE';

export type GeminiFindingSeverity = 'HIGH' | 'MEDIUM' | 'LOW';
export type GeminiAnalysisStatus = 'COMPLETED' | 'SKIPPED' | 'UNAVAILABLE' | 'FAILED';

export interface GeminiAuditFindingDto {
  readonly checkId?: string;
  readonly category: GeminiFindingCategory;
  readonly severity: GeminiFindingSeverity;
  readonly title: string;
  readonly evidence: string;
  readonly explanation: string | null;
  readonly recommendation: string;
}

export interface GeminiActionPlanItemDto {
  readonly priority: 'P1' | 'P2' | 'P3';
  readonly title: string;
  readonly checkIds: ReadonlyArray<string>;
  readonly impact: 'HIGH' | 'MEDIUM' | 'LOW';
  readonly effort: 'LOW' | 'MEDIUM' | 'HIGH';
  readonly action: string;
}

export interface GeminiAuditAnalysisDto {
  readonly status: GeminiAnalysisStatus;
  readonly provider: 'gemini';
  readonly model: string | null;
  readonly source:
    | 'GEMINI_PRIMARY_AUDIT'
    | 'GEMINI_CONTENT_ANALYSIS'
    | 'GEMINI_GROUNDED_SUMMARY';
  readonly disclaimer: string;
  readonly analyzedAt: string | null;
  readonly summary: string | null;
  readonly businessContext: string | null;
  readonly strengths: ReadonlyArray<string>;
  readonly findings: ReadonlyArray<GeminiAuditFindingDto>;
  readonly prioritizedActionPlan?: ReadonlyArray<GeminiActionPlanItemDto>;
  readonly outreachAngle: string | null;
  readonly error: string | null;
}

export type SeoCategoryId =
  | 'on_page_seo'
  | 'content_analysis'
  | 'technical_seo'
  | 'performance'
  | 'images'
  | 'links'
  | 'mobile_usability'
  | 'security'
  | 'social_metadata'
  | 'structured_data';

export type SeoCheckStatus = 'PASSED' | 'WARNING' | 'FAILED' | 'NOT_TESTED';
export type SeoCheckSeverity = 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
export type SeoCheckSource =
  | 'HTTP_EXTRACTION'
  | 'BROWSER_RENDERED_DOM'
  | 'TLS_HTTP_PROBE'
  | 'TECHNICAL_CRAWL'
  | 'PAGESPEED_MOBILE'
  | 'PAGESPEED_DESKTOP'
  | 'PAGESPEED_CRUX';

export type SeoGrade =
  | 'A+'
  | 'A'
  | 'A-'
  | 'B+'
  | 'B'
  | 'B-'
  | 'C+'
  | 'C'
  | 'C-'
  | 'D'
  | 'F'
  | 'N/A';

export type AuditConfidenceLevel = 'HIGH' | 'MEDIUM' | 'LOW';

export interface SeoAuditCheckDto {
  readonly id: string;
  readonly name: string;
  readonly category: SeoCategoryId;
  readonly status: SeoCheckStatus;
  readonly severity: SeoCheckSeverity;
  readonly measuredValue: string;
  readonly expectedRule: string;
  readonly evidence: string;
  readonly explanation: string;
  readonly recommendedFix: string;
  readonly source: SeoCheckSource;
  readonly weight: number;
  readonly scoreRatio?: number;
}

export interface SeoCategoryScoreDto {
  readonly id: SeoCategoryId;
  readonly label: string;
  readonly shortLabel: string;
  readonly weight: number;
  readonly effectiveWeight: number;
  readonly score: number | null;
  readonly grade: SeoGrade;
  readonly passedCount: number;
  readonly warningCount: number;
  readonly failedCount: number;
  readonly notTestedCount: number;
  readonly totalChecks: number;
  readonly evaluatedChecks: number;
}

export interface SeoPointDeductionDto {
  readonly checkId: string;
  readonly checkName: string;
  readonly category: SeoCategoryId;
  readonly categoryLabel: string;
  readonly status: 'WARNING' | 'FAILED' | 'PASSED';
  readonly severity: SeoCheckSeverity;
  readonly pointsDeducted: number;
  readonly reason: string;
}

export interface SeoAuditReportDto {
  readonly scoringVersion: string;
  readonly overallScore: number;
  readonly overallGrade: SeoGrade;
  readonly totals: {
    readonly passed: number;
    readonly warning: number;
    readonly failed: number;
    readonly notTested: number;
    readonly total: number;
    readonly evaluated: number;
  };
  readonly coverage: {
    readonly evaluatedChecks: number;
    readonly totalChecks: number;
    readonly checkCoveragePercent: number;
    readonly weightCoveragePercent: number;
    readonly confidence: AuditConfidenceLevel;
    readonly notes: ReadonlyArray<string>;
  };
  readonly categories: ReadonlyArray<SeoCategoryScoreDto>;
  readonly pointDeductions: ReadonlyArray<SeoPointDeductionDto>;
  readonly checks: ReadonlyArray<SeoAuditCheckDto>;
}

export interface PageSpeedStrategyReportDto {
  readonly strategy: 'mobile' | 'desktop';
  readonly status: 'COMPLETED' | 'UNAVAILABLE' | 'FAILED';
  readonly finalUrl: string | null;
  readonly fetchTime: string | null;
  readonly scores: {
    readonly performance: number | null;
    readonly accessibility: number | null;
    readonly bestPractices: number | null;
    readonly seo: number | null;
  };
  readonly labMetrics: {
    readonly lcp: string | null;
    readonly lcpMs: number | null;
    readonly fcp: string | null;
    readonly fcpMs: number | null;
    readonly cls: string | null;
    readonly clsValue: number | null;
    readonly tbt: string | null;
    readonly tbtMs: number | null;
    readonly speedIndex: string | null;
    readonly speedIndexMs: number | null;
    readonly tti: string | null;
    readonly ttiMs: number | null;
    readonly ttfb: string | null;
    readonly ttfbMs: number | null;
  };
  readonly fieldMetrics: {
    readonly overallCategory: string | null;
    readonly lcpMs: number | null;
    readonly inpMs: number | null;
    readonly clsValue: number | null;
    readonly fcpMs: number | null;
  } | null;
  readonly oversizedImages: {
    readonly opportunityCount: number;
    readonly totalSavingsBytes: number;
    readonly auditIds: ReadonlyArray<string>;
  } | null;
  readonly error: string | null;
}

export interface DualPageSpeedReportDto {
  readonly status: 'COMPLETED' | 'PARTIAL' | 'UNAVAILABLE' | 'FAILED';
  readonly apiKeyConfigured: boolean;
  readonly targetUrl: string;
  readonly fetchedAt: string | null;
  readonly mobile: PageSpeedStrategyReportDto;
  readonly desktop: PageSpeedStrategyReportDto;
}

export interface CapturedResponseHeadersDto {
  readonly strictTransportSecurity: string | null;
  readonly contentSecurityPolicy: string | null;
  readonly xFrameOptions: string | null;
  readonly xContentTypeOptions: string | null;
  readonly referrerPolicy: string | null;
  readonly permissionsPolicy: string | null;
  readonly xRobotsTag: string | null;
  readonly contentEncoding: string | null;
  readonly cacheControl: string | null;
  readonly server: string | null;
}

export interface HttpToHttpsRedirectDto {
  readonly tested: boolean;
  readonly redirectsToHttps: boolean;
  readonly statusCode: number | null;
  readonly location: string | null;
  readonly error: string | null;
}

export interface TechnicalCrawlSignalsDto {
  readonly robotsTxt: {
    readonly tested: boolean;
    readonly url: string;
    readonly httpStatus: number | null;
    readonly exists: boolean;
    readonly blocksAllCrawlers: boolean;
    readonly disallowedPathCount: number;
    readonly sitemapUrls: ReadonlyArray<string>;
    readonly error: string | null;
  };
  readonly sitemapXml: {
    readonly tested: boolean;
    readonly url: string;
    readonly httpStatus: number | null;
    readonly exists: boolean;
    readonly validXml: boolean;
    readonly sitemapType: 'urlset' | 'sitemapindex' | 'unknown';
    readonly urlCount: number;
    readonly error: string | null;
  };
  readonly sampledLinks: {
    readonly testedCount: number;
    readonly okCount: number;
    readonly redirectedCount: number;
    readonly brokenCount: number;
    readonly unverifiedCount: number;
    readonly items: ReadonlyArray<{
      readonly url: string;
      readonly linkType: 'internal' | 'external';
      readonly statusCode: number | null;
      readonly redirected: boolean;
      readonly finalUrl: string | null;
      readonly outcome: 'OK' | 'REDIRECTED' | 'BROKEN' | 'UNVERIFIED';
      readonly note: string | null;
    }>;
  };
}

export interface WebsiteContentSummaryDto {
  readonly finalUrl: string;
  readonly httpStatus: number | null;
  readonly contentType: string | null;
  readonly bytesRead: number;
  readonly title: string | null;
  readonly metaDescription: string | null;
  readonly lang?: string | null;
  readonly wordCount: number;
  readonly staticWordCount?: number;
  readonly renderedWordCount?: number | null;
  readonly mainContentWordCount?: number | null;
  readonly h1Count: number;
  readonly h2Count: number;
  readonly h3Count: number;
  readonly h4Count?: number;
  readonly h5Count?: number;
  readonly h6Count?: number;
  readonly linkCount: number;
  readonly internalLinkCount: number;
  readonly externalLinkCount: number;
  readonly nofollowLinkCount?: number;
  readonly emptyOrInvalidLinkCount?: number;
  readonly imageCount: number;
  readonly imagesMissingAlt: number;
  readonly imagesEmptyAlt?: number;
  readonly imagesDescriptiveAlt?: number;
  readonly imagesWithDimensions?: number;
  readonly modernImageFormatCount?: number;
  readonly legacyImageFormatCount?: number;
  readonly formCount: number;
  readonly hasContactForm: boolean;
  readonly hasMailtoLink: boolean;
  readonly hasTelLink: boolean;
  readonly hasViewportMeta: boolean;
  readonly viewportContent?: string | null;
  readonly viewportBlocksZoom?: boolean;
  readonly hasCanonicalLink: boolean;
  readonly canonicalUrl?: string | null;
  readonly metaRobots?: string | null;
  readonly hasStructuredData: boolean;
  readonly structuredData?: {
    readonly hasJsonLd: boolean;
    readonly hasMicrodata: boolean;
    readonly hasRdfa: boolean;
    readonly jsonLdBlockCount: number;
    readonly validJsonLdCount: number;
    readonly invalidJsonLdCount: number;
    readonly jsonLdErrors: ReadonlyArray<string>;
    readonly schemaTypes: ReadonlyArray<string>;
  };
  readonly openGraph?: {
    readonly title: string | null;
    readonly description: string | null;
    readonly image: string | null;
    readonly url: string | null;
    readonly type: string | null;
  };
  readonly twitterCard?: {
    readonly card: string | null;
    readonly title: string | null;
    readonly description: string | null;
    readonly image: string | null;
  };
  readonly sufficientContent: boolean;
  readonly insufficientReason: string | null;
  readonly extractionQuality?: string;
  readonly extractionSource?: 'HTTP_STATIC' | 'BROWSER_RENDERED';
  readonly browserFallbackUsed?: boolean;
  readonly browserProvider?: string | null;
  readonly domInspectable?: boolean;
  readonly extractionWarnings?: ReadonlyArray<string>;
  readonly uninspectableElements?: ReadonlyArray<string>;
}

export interface ApiSuccessEnvelope<T> {
  readonly success: true;
  readonly data: T;
  readonly requestId?: string;
}

export interface PaginationMeta {
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}

export interface ApiPaginatedEnvelope<T> {
  readonly success: true;
  readonly data: ReadonlyArray<T>;
  readonly meta: PaginationMeta;
}

export interface WorkspaceDto {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly auditCredits: number;
  readonly planTier: PlanTier;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface PublicUserDto {
  readonly id: string;
  readonly workspaceId: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly isActive: boolean;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AuthSessionDto {
  readonly accessToken: string;
  readonly expiresInSeconds: number;
  readonly user: PublicUserDto;
  readonly workspace: WorkspaceDto;
}

export interface AuthMeDto {
  readonly user: PublicUserDto;
  readonly workspace: WorkspaceDto;
}

export interface RegisterInput {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly workspaceName?: string;
}

export interface LoginInput {
  readonly email: string;
  readonly password: string;
  readonly portal?: LoginPortal;
}

export interface CreateWorkspaceUserInput {
  readonly name: string;
  readonly email: string;
  readonly password: string;
  readonly role?: 'PUBLIC';
}

export interface UpdateWorkspaceUserInput {
  readonly name?: string;
  readonly email?: string;
  readonly password?: string;
}

export interface AuditReportSummaryDto {
  readonly id: string;
  readonly leadId: string;
  readonly performanceScore: number;
  readonly seoScore: number;
  readonly sslValid: boolean;
  readonly httpStatus: number | null;
  readonly responseTimeMs: number;
  readonly fromCache: boolean;
  readonly rawPayload: Record<string, unknown> | null;
  readonly executedAt: string;
}

export interface LeadDto {
  readonly id: string;
  readonly workspaceId: string;
  readonly companyName: string;
  readonly domain: string;
  readonly contactEmail: string;
  readonly status: LeadStatus;
  readonly score: number;
  readonly assignedToId: string | null;
  readonly createdById: string;
  readonly assignedTo: PublicUserDto | null;
  readonly latestAudit: AuditReportSummaryDto | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface LeadDetailDto extends LeadDto {
  readonly auditReports: ReadonlyArray<AuditReportSummaryDto>;
}

export interface ListLeadsParams {
  readonly page?: number;
  readonly limit?: number;
  readonly status?: LeadStatus;
  readonly minScore?: number;
  readonly search?: string;
  readonly assignedToId?: string;
  readonly sortBy?: LeadSortField;
  readonly sortOrder?: SortOrder;
}

export interface CreateLeadInput {
  readonly companyName: string;
  readonly domain: string;
  readonly contactEmail: string;
  readonly assignedToId?: string | null;
}

export interface UpdateLeadInput {
  readonly companyName?: string;
  readonly domain?: string;
  readonly contactEmail?: string;
  readonly status?: LeadStatus;
  readonly score?: number;
  readonly assignedToId?: string | null;
}

export interface AuditExecutionResultDto {
  readonly leadId: string;
  readonly domain: string;
  readonly opportunityScore: number;
  readonly status: 'AUDITED';
  readonly fromCache: boolean;
  readonly creditCharged: number;
  readonly remainingCredits: number;
  readonly durationMs: number;
  readonly report: AuditReportSummaryDto;
}

export interface BulkAuditItemResultDto {
  readonly leadId: string;
  readonly success: boolean;
  readonly data?: AuditExecutionResultDto;
  readonly error?: {
    readonly statusCode: number;
    readonly code: string;
    readonly message: string;
  };
}

export interface BulkAuditSummaryDto {
  readonly total: number;
  readonly succeeded: number;
  readonly failed: number;
  readonly results: ReadonlyArray<BulkAuditItemResultDto>;
}

export interface BulkAuditInput {
  readonly leadIds: ReadonlyArray<string>;
  readonly forceRefresh?: boolean;
}

export interface SendAuditEmailInput {
  readonly recipientEmail?: string;
  readonly customMessage?: string;
}

export interface SendAuditEmailResultDto {
  readonly lead: LeadDto;
  readonly recipientEmail: string;
  readonly subject: string;
  readonly messageId: string;
  readonly previewUrl: string | null;
}

export interface CreditPackDefinitionDto {
  readonly id: CreditPackId;
  readonly name: string;
  readonly description: string;
  readonly credits: number;
  readonly amountCents: number;
  readonly currency: 'usd';
  readonly planTier: PlanTier;
}

export interface BillingSummaryDto {
  readonly workspace: WorkspaceDto;
  readonly stripeConfigured: boolean;
  readonly creditPacks: ReadonlyArray<CreditPackDefinitionDto>;
}

export interface CheckoutInitDto {
  readonly sessionId: string;
  readonly checkoutUrl: string;
  readonly pack: CreditPackDefinitionDto;
}

export interface CheckoutStatusDto {
  readonly sessionId: string;
  readonly status: string | null;
  readonly paymentStatus: string;
  readonly amountTotal: number | null;
  readonly currency: string | null;
  readonly packId: string | null;
  readonly note: string;
}

export interface WebhookEventDto {
  readonly id: string;
  readonly workspaceId: string | null;
  readonly provider: string;
  readonly externalEventId: string;
  readonly eventType: string;
  readonly amount: number;
  readonly currency: string;
  readonly creditsAdded: number;
  readonly status: WebhookEventStatus;
  readonly processedAt: string;
}

export interface CreditTransactionDto {
  readonly id: string;
  readonly workspaceId: string;
  readonly userId: string | null;
  readonly delta: number;
  readonly reason: CreditTransactionReason;
  readonly referenceId: string | null;
  readonly createdAt: string;
}

export interface QuotaOverrideInput {
  readonly auditCredits: number;
  readonly planTier?: PlanTier;
  readonly reasonNote?: string;
}

