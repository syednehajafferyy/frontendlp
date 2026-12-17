import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { authApi } from '../api/auth.api';
import { ApiClientError } from '../api/errors';
import { leadsApi } from '../api/leads.api';
import {
  MOCK_AUDIT_REPORT,
  MOCK_LEAD,
  MOCK_WORKSPACE,
  flushAsyncUi,
  makeMockUser,
  renderWithProviders,
  setInputValue,
} from './testUtils';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('Leads Management, Role Permissions, Audit Inspector & Outreach Email UI', () => {
  it('enforces strict ADMIN vs PUBLIC UI permissions and inline lead assignment on /leads', async () => {
    const publicUserTwo = {
      ...makeMockUser('PUBLIC'),
      id: '77777777-7777-4777-8777-777777777777',
      name: 'Second Public User',
      email: 'second@leadpulse.local',
    };
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([
      makeMockUser('ADMIN'),
      makeMockUser('PUBLIC'),
      publicUserTwo,
    ]);
    const assignSpy = vi.spyOn(leadsApi, 'assignLead').mockResolvedValue({
      ...MOCK_LEAD,
      assignedToId: publicUserTwo.id,
      assignedTo: publicUserTwo,
    });

    // ADMIN sees Add Lead, Edit, Delete, and inline Assign dropdown populated with PUBLIC users only
    const adminView = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();
    expect(adminView.container.textContent).toContain('Add Lead');
    expect(
      adminView.container.querySelector('button[aria-label="Edit Acme Academy Group"]'),
    ).not.toBeNull();
    expect(
      adminView.container.querySelector('button[aria-label="Delete Acme Academy Group"]'),
    ).not.toBeNull();

    const assignSelect = adminView.container.querySelector(
      'select[aria-label="Assign Acme Academy Group"]',
    ) as HTMLSelectElement;
    expect(assignSelect).not.toBeNull();
    expect(assignSelect.textContent).toContain('Second Public User');
    expect(assignSelect.textContent).not.toContain('Demo ADMIN');

    await act(async () => {
      assignSelect.value = publicUserTwo.id;
      assignSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await flushAsyncUi();
    expect(assignSpy).toHaveBeenCalledWith(MOCK_LEAD.id, publicUserTwo.id);
    await adminView.unmount();

    // PUBLIC sees assigned-only banner + Audit/Email/Update, NO Add, NO Delete, NO Assign dropdown
    const publicView = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('PUBLIC'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();
    expect(publicView.container.querySelector('h1')?.textContent).toBe('My Leads');
    expect(publicView.container.textContent).toContain('Public View:');
    expect(publicView.container.textContent).not.toContain('Add Lead');
    expect(
      publicView.container.querySelector('select[aria-label="Assign Acme Academy Group"]'),
    ).toBeNull();
    expect(
      publicView.container.querySelector('button[aria-label="Delete Acme Academy Group"]'),
    ).toBeNull();

    // Opening Update modal as PUBLIC must hide the Assignee dropdown completely
    const updateBtn = publicView.container.querySelector(
      'button[aria-label="Update Acme Academy Group"]',
    ) as HTMLButtonElement;
    expect(updateBtn).not.toBeNull();
    await act(async () => {
      updateBtn.click();
    });
    await flushAsyncUi();
    expect(publicView.container.querySelector('#lead-assignee')).toBeNull();
    expect(publicView.container.querySelector('#lead-status')).not.toBeNull();
    await publicView.unmount();
  });

  it('displays loading and error states with retry when leads fetch fails', async () => {
    const listSpy = vi
      .spyOn(leadsApi, 'listLeads')
      .mockRejectedValueOnce(
        new ApiClientError({
          statusCode: 500,
          code: 'DATABASE_UNAVAILABLE',
          message: 'Could not query leads table',
          requestId: 'req-leads-err',
        }),
      )
      .mockResolvedValueOnce({
        success: true,
        data: [MOCK_LEAD],
        meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
      });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([]);

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();

    expect(mounted.container.textContent).toContain('Unable to load leads');
    expect(mounted.container.textContent).toContain('Could not query leads table');
    expect(mounted.container.textContent).toContain('req-leads-err');

    const retryBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Try again'),
    );
    await act(async () => {
      retryBtn?.click();
    });
    await flushAsyncUi();

    expect(listSpy).toHaveBeenCalledTimes(2);
    expect(mounted.container.textContent).toContain('Acme Academy Group');
    await mounted.unmount();
  });

  it('runs a cached audit in Audit Inspector, updates live credit pill, and dispatches outreach email', async () => {
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.spyOn(leadsApi, 'getLeadById').mockResolvedValue({
      ...MOCK_LEAD,
      auditReports: [MOCK_AUDIT_REPORT],
    });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([makeMockUser('ADMIN')]);

    const runAuditSpy = vi.spyOn(leadsApi, 'runSingleAudit').mockResolvedValue({
      leadId: MOCK_LEAD.id,
      domain: MOCK_LEAD.domain,
      opportunityScore: 68,
      status: 'AUDITED',
      fromCache: true,
      creditCharged: 0,
      remainingCredits: 24,
      durationMs: 11,
      report: { ...MOCK_AUDIT_REPORT, fromCache: true },
    });

    const sendEmailSpy = vi.spyOn(leadsApi, 'sendAuditEmail').mockResolvedValue({
      lead: { ...MOCK_LEAD, status: 'CONTACTED' },
      recipientEmail: 'it@acme-school.org',
      subject: 'Website Audit Report for Acme Academy Group',
      messageId: '<msg-test-001@leadpulse.local>',
      previewUrl: 'https://ethereal.email/message/test-001',
    });

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();

    // Open Audit Inspector modal
    const auditBtn = Array.from(mounted.container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Audit',
    );
    expect(auditBtn).toBeDefined();

    await act(async () => {
      auditBtn?.click();
    });
    await flushAsyncUi();

    // ADMIN sees Force Refresh toggle
    expect(mounted.container.textContent).toContain('Force Refresh (bypass 24h Redis cache)');

    // Click Run API Audit
    const runBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Run API Audit'),
    );
    await act(async () => {
      runBtn?.click();
    });
    await flushAsyncUi();

    expect(runAuditSpy).toHaveBeenCalledWith(MOCK_LEAD.id, { forceRefresh: false });
    expect(mounted.container.textContent).toContain('Redis Cached (11ms)');
    expect(mounted.container.textContent).toContain('Credit charged: 0');
    // Header credit pill synced from audit result remainingCredits
    const creditPill = mounted.container.querySelector('[data-testid="header-credit-pill"]');
    expect(creditPill?.textContent).toContain('24 audit credits');

    // Switch to Email Outreach tab and submit
    const outreachTabBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Email Outreach'),
    );
    await act(async () => {
      outreachTabBtn?.click();
    });
    await flushAsyncUi();

    const noteTextarea = mounted.container.querySelector('#outreach-message') as HTMLTextAreaElement;
    const outreachForm = noteTextarea.closest('form') as HTMLFormElement;
    await act(async () => {
      setInputValue(noteTextarea, 'Quick site review attached.');
      outreachForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushAsyncUi();

    expect(sendEmailSpy).toHaveBeenCalledWith(MOCK_LEAD.id, {
      customMessage: 'Quick site review attached.',
    });
    expect(mounted.container.textContent).toContain('Branded HTML audit email delivered');
    expect(mounted.container.textContent).toContain('<msg-test-001@leadpulse.local>');
    expect(mounted.container.textContent).toContain('Open SMTP Preview URL');

    await mounted.unmount();
  });

  it('renders Gemini-primary audit reports with measured technical data separately from AI findings and zero fake Lighthouse scores', async () => {
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([makeMockUser('ADMIN')]);

    const geminiReport = {
      ...MOCK_AUDIT_REPORT,
      performanceScore: 0,
      seoScore: 0,
      rawPayload: {
        auditEngine: 'GEMINI',
        lighthouseMetricsMeasured: false,
        tls: MOCK_AUDIT_REPORT.rawPayload?.tls,
        http: MOCK_AUDIT_REPORT.rawPayload?.http,
        pageSpeed: null,
        contentSnapshot: {
          finalUrl: 'https://acme-school.org/',
          httpStatus: 200,
          contentType: 'text/html',
          bytesRead: 2048,
          title: 'Acme Academy Home',
          metaDescription: 'STEM school',
          wordCount: 120,
          h1Count: 1,
          h2Count: 3,
          h3Count: 2,
          linkCount: 10,
          internalLinkCount: 8,
          externalLinkCount: 2,
          imageCount: 4,
          imagesMissingAlt: 2,
          formCount: 1,
          hasContactForm: true,
          hasMailtoLink: false,
          hasTelLink: false,
          hasViewportMeta: true,
          hasCanonicalLink: false,
          hasStructuredData: false,
          sufficientContent: true,
          insufficientReason: null,
        },
        aiAnalysis: {
          status: 'COMPLETED',
          provider: 'gemini',
          model: 'gemini-flash-lite-latest',
          source: 'GEMINI_PRIMARY_AUDIT',
          disclaimer:
            'AI-generated SEO, content, UX, accessibility, and conversion assessment based strictly on extracted website HTML and independently measured SSL/HTTP signals. Does not include Google PageSpeed/Lighthouse scores or Core Web Vitals.',
          analyzedAt: '2026-04-12T10:00:00.000Z',
          summary: 'Clear academy positioning with missing image alt attributes.',
          businessContext: 'K-12 academy website.',
          strengths: ['Clear H1 headline'],
          findings: [
            {
              category: 'ACCESSIBILITY',
              severity: 'MEDIUM',
              title: 'Missing image alt text',
              evidence: '2 of 4 images have no alt attribute.',
              explanation: 'Screen readers cannot describe images to visually impaired users.',
              recommendation: 'Add descriptive alt attributes.',
            },
          ],
          outreachAngle: 'Pitch accessibility and on-page SEO cleanup.',
          error: null,
        },
      },
    };

    vi.spyOn(leadsApi, 'getLeadById').mockResolvedValue({
      ...MOCK_LEAD,
      auditReports: [geminiReport],
    });

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();

    const auditBtn = Array.from(mounted.container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Audit',
    );
    await act(async () => {
      auditBtn?.click();
    });
    await flushAsyncUi();

    expect(mounted.container.textContent).toContain('Measured Website Content Signals');
    expect(mounted.container.textContent).toContain('Independently Measured SSL & HTTP');
    expect(mounted.container.textContent).toContain('Gemini AI Website Audit');
    expect(mounted.container.textContent).toContain('Does not include Google PageSpeed/Lighthouse');
    expect(mounted.container.textContent).toContain('Missing image alt text');
    expect(mounted.container.textContent).toContain('Screen readers cannot describe images');
    expect(mounted.container.textContent).not.toContain('PageSpeed (Legacy Report)');

    // Outreach tab accepts completed Gemini report and displays Gemini outreach angle instead of fake Perf/SEO scores
    const outreachTabBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Email Outreach'),
    );
    await act(async () => {
      outreachTabBtn?.click();
    });
    await flushAsyncUi();

    expect(mounted.container.textContent).toContain('Gemini Findings 1');
    expect(mounted.container.textContent).toContain('Pitch accessibility and on-page SEO cleanup.');
    expect(mounted.container.textContent).not.toContain('Perf 0/100');

    await mounted.unmount();
  });

  it('hides legacy Perf 0 / SEO 0 sentinels for Gemini-primary audits on LeadsPage and DashboardPage while preserving Lighthouse scores', async () => {
    const geminiLead = {
      ...MOCK_LEAD,
      id: '33333333-3333-4333-8333-333333333331',
      companyName: 'Gemini Audited Co',
      domain: 'gemini-site.example.com',
      latestAudit: {
        ...MOCK_AUDIT_REPORT,
        id: '44444444-4444-4444-8444-444444444441',
        leadId: '33333333-3333-4333-8333-333333333331',
        performanceScore: 0,
        seoScore: 0,
        sslValid: true,
        rawPayload: {
          auditEngine: 'GEMINI',
          lighthouseMetricsMeasured: false,
          aiAnalysis: { source: 'GEMINI_PRIMARY_AUDIT' },
        },
      },
    };

    const lighthouseLead = {
      ...MOCK_LEAD,
      id: '33333333-3333-4333-8333-333333333332',
      companyName: 'Legacy Lighthouse Co',
      domain: 'lighthouse-site.example.com',
    };

    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [geminiLead, lighthouseLead],
      meta: { total: 2, page: 1, limit: 10, totalPages: 1 },
    });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([makeMockUser('ADMIN')]);

    // 1. Verify LeadsPage table rows
    const leadsView = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();

    const leadRows = Array.from(leadsView.container.querySelectorAll('tbody tr'));
    const geminiRow = leadRows.find((r) => r.textContent?.includes('Gemini Audited Co'));
    const lighthouseRow = leadRows.find((r) => r.textContent?.includes('Legacy Lighthouse Co'));

    expect(geminiRow?.textContent).toContain('AI Audit · SSL OK');
    expect(geminiRow?.textContent).not.toContain('Perf 0');
    expect(geminiRow?.textContent).not.toContain('SEO 0');

    expect(lighthouseRow?.textContent).toContain('Perf 54 · SEO 72 · SSL OK');
    await leadsView.unmount();

    // 2. Verify DashboardPage top opportunity table rows
    const dashboardView = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });
    await flushAsyncUi();

    const dashRows = Array.from(dashboardView.container.querySelectorAll('tbody tr'));
    const dashGeminiRow = dashRows.find((r) => r.textContent?.includes('Gemini Audited Co'));
    const dashLighthouseRow = dashRows.find((r) => r.textContent?.includes('Legacy Lighthouse Co'));

    expect(dashGeminiRow?.textContent).toContain('AI Audit · SSL OK');
    expect(dashGeminiRow?.textContent).not.toContain('Perf 0');
    expect(dashGeminiRow?.textContent).not.toContain('SEO 0');

    expect(dashLighthouseRow?.textContent).toContain('Perf 54 · SEO 72');
    await dashboardView.unmount();
  });
});

