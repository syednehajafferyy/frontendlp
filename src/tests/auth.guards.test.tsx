import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { authApi } from '../api/auth.api';
import { billingApi } from '../api/billing.api';
import { ApiClientError } from '../api/errors';
import { leadsApi } from '../api/leads.api';
import {
  SESSION_HINT_STORAGE_KEY,
  hasSessionHint,
  setSessionHint,
} from '../utils/sessionHint';
import {
  MOCK_BILLING_SUMMARY,
  MOCK_LEAD,
  MOCK_WORKSPACE,
  flushAsyncUi,
  makeMockUser,
  renderWithProviders,
  setInputValue,
} from './testUtils';

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  window.sessionStorage.clear();
  document.body.innerHTML = '';
});

describe('Authentication, Protected Routes & Role-Based Route Guards', () => {
  it('redirects unauthenticated visitors from protected /leads route to /login', async () => {
    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/leads'],
      user: null,
      workspace: null,
      skipBootstrap: true,
    });

    expect(mounted.container.querySelector('h1')?.textContent).toBe('Sign in');
    expect(mounted.container.querySelector('#login-email')).not.toBeNull();
    await mounted.unmount();
  });

  it('skips /auth/session and /auth/refresh completely for logged-out visitors without a session hint', async () => {
    const sessionSpy = vi.spyOn(authApi, 'checkSession');
    const refreshSpy = vi.spyOn(authApi, 'refresh');
    expect(hasSessionHint()).toBe(false);

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      skipBootstrap: false,
    });
    await flushAsyncUi();

    expect(sessionSpy).not.toHaveBeenCalled();
    expect(refreshSpy).not.toHaveBeenCalled();
    expect(mounted.container.querySelector('h1')?.textContent).toBe('Sign in');
    await mounted.unmount();
  });

  it('shows bootstrap loading state and checks GET /auth/session before calling POST /auth/refresh when session hint is present', async () => {
    setSessionHint(true);
    const sessionSpy = vi.spyOn(authApi, 'checkSession').mockImplementation(
      () => new Promise(() => undefined), // keep pending during check
    );

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      skipBootstrap: false,
    });

    expect(sessionSpy).toHaveBeenCalledTimes(1);
    expect(mounted.container.textContent).toContain('Loading workspace...');
    await mounted.unmount();
  });

  it('restores session across simulated browser restart via GET /auth/session + POST /auth/refresh, and clears stale hint silently without triggering 401 when cookie expired', async () => {
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 6, totalPages: 1 },
    });

    // 1. Simulated browser restart while HttpOnly cookie is still valid
    setSessionHint(true);
    vi.spyOn(authApi, 'checkSession').mockResolvedValueOnce({ authenticated: true });
    const refreshOkSpy = vi.spyOn(authApi, 'refresh').mockResolvedValueOnce({
      accessToken: 'jwt-restored-after-restart',
      expiresInSeconds: 900,
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
    });

    const restarted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      skipBootstrap: false,
    });
    await flushAsyncUi();

    expect(refreshOkSpy).toHaveBeenCalledTimes(1);
    expect(restarted.container.textContent).toContain('Top Opportunity Leads');
    expect(hasSessionHint()).toBe(true);
    // Security invariant: never persist JWTs in localStorage or sessionStorage
    expect(JSON.stringify(window.localStorage)).not.toContain('jwt-restored-after-restart');
    expect(window.sessionStorage.length).toBe(0);
    await restarted.unmount();

    // 2. Simulated reload after HttpOnly cookie expired — GET /auth/session returns 200 { authenticated: false },
    //    so POST /auth/refresh is NEVER called (zero 401 console error!) and stale hint is cleared.
    vi.spyOn(authApi, 'checkSession').mockResolvedValueOnce({ authenticated: false });
    const expiredRefreshSpy = vi.spyOn(authApi, 'refresh');

    const expiredMount = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      skipBootstrap: false,
    });
    await flushAsyncUi();

    expect(expiredRefreshSpy).not.toHaveBeenCalled();
    expect(hasSessionHint()).toBe(false);
    expect(expiredMount.container.querySelector('h1')?.textContent).toBe('Sign in');
    await expiredMount.unmount();

    // 3. Subsequent visit after expiry calls neither /auth/session nor /auth/refresh
    const nextSessionSpy = vi.spyOn(authApi, 'checkSession');
    const nextRefreshSpy = vi.spyOn(authApi, 'refresh');
    const afterExpiryMount = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/login'],
      skipBootstrap: false,
    });
    await flushAsyncUi();
    expect(nextSessionSpy).not.toHaveBeenCalled();
    expect(nextRefreshSpy).not.toHaveBeenCalled();
    await afterExpiryMount.unmount();
  });

  it('blocks PUBLIC user from /admin/dashboard, /billing, and /team via RoleGuard and keeps navigation free of admin links', async () => {
    for (const adminPath of ['/admin/dashboard', '/billing', '/team']) {
      const mounted = await renderWithProviders(<AppRoutes />, {
        initialEntries: [adminPath],
        user: makeMockUser('PUBLIC'),
        workspace: MOCK_WORKSPACE,
        skipBootstrap: true,
      });

      expect(mounted.container.textContent).toContain('Access Restricted');
      expect(mounted.container.textContent).toContain('PUBLIC');
      const navText = mounted.container.querySelector('nav')?.textContent ?? '';
      expect(navText).toContain('Dashboard');
      expect(navText).toContain('My Leads');
      expect(navText).not.toContain('Admin Dashboard');
      expect(navText).not.toContain('Billing');
      expect(navText).not.toContain('Users');
      expect(mounted.container.textContent).not.toContain('Swagger');
      await mounted.unmount();
    }
  });

  it('redirects ADMIN from /dashboard to /admin/dashboard and exposes full Admin Billing & Users console without any Admin creation option', async () => {
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 6, totalPages: 1 },
    });
    vi.spyOn(billingApi, 'getSummary').mockResolvedValue(MOCK_BILLING_SUMMARY);
    vi.spyOn(billingApi, 'listWebhooks').mockResolvedValue({
      success: true,
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });
    vi.spyOn(authApi, 'listUsers').mockResolvedValue([
      makeMockUser('ADMIN'),
      makeMockUser('PUBLIC'),
    ]);

    const adminDash = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/dashboard'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
      skipBootstrap: true,
    });
    await flushAsyncUi();
    expect(adminDash.container.querySelector('h1')?.textContent).toBe('Admin Dashboard');
    await adminDash.unmount();

    const adminBilling = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/billing'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
      skipBootstrap: true,
    });
    await flushAsyncUi();
    expect(adminBilling.container.textContent).toContain('Starter Audit Pack');
    expect(adminBilling.container.textContent).toContain('ADMIN Billing Console');
    expect(adminBilling.container.textContent).toContain('Webhook Audit Logs');
    expect(adminBilling.container.textContent).toContain('Quota Override');
    await adminBilling.unmount();

    const updateSpy = vi.spyOn(authApi, 'updateUser').mockResolvedValue({
      ...makeMockUser('PUBLIC'),
      name: 'Updated Public',
    });
    const deleteSpy = vi.spyOn(authApi, 'deleteUser').mockResolvedValue(undefined);

    const adminUsers = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/team'],
      user: makeMockUser('ADMIN'),
      workspace: MOCK_WORKSPACE,
      skipBootstrap: true,
    });
    await flushAsyncUi();
    expect(adminUsers.container.textContent).toContain('Demo ADMIN');
    expect(adminUsers.container.textContent).toContain('Add Public User');
    expect(adminUsers.container.textContent).toContain('Single admin policy');
    // Must not expose any dropdown allowing creation of another ADMIN
    expect(adminUsers.container.querySelector('#team-role')).toBeNull();

    // Admin has Edit on all rows, Delete ONLY on PUBLIC rows (never ADMIN)
    expect(adminUsers.container.querySelector('button[aria-label="Edit Demo ADMIN"]')).not.toBeNull();
    expect(adminUsers.container.querySelector('button[aria-label="Delete Demo ADMIN"]')).toBeNull();
    const editPublicBtn = adminUsers.container.querySelector(
      'button[aria-label="Edit Demo PUBLIC"]',
    ) as HTMLButtonElement;
    const deletePublicBtn = adminUsers.container.querySelector(
      'button[aria-label="Delete Demo PUBLIC"]',
    ) as HTMLButtonElement;
    expect(editPublicBtn).not.toBeNull();
    expect(deletePublicBtn).not.toBeNull();

    // Open Edit modal & submit updated name
    await act(async () => {
      editPublicBtn.click();
    });
    await flushAsyncUi();
    const editNameInput = adminUsers.container.querySelector('#edit-user-name') as HTMLInputElement;
    const editForm = editNameInput.closest('form') as HTMLFormElement;
    await act(async () => {
      setInputValue(editNameInput, 'Updated Public');
      editForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushAsyncUi();
    expect(updateSpy).toHaveBeenCalledWith(makeMockUser('PUBLIC').id, {
      name: 'Updated Public',
      email: 'public@leadpulse.local',
    });

    // Open Delete confirmation modal & confirm deletion
    await act(async () => {
      deletePublicBtn.click();
    });
    await flushAsyncUi();
    const confirmDeleteBtn = Array.from(adminUsers.container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Delete' && b.closest('[role="dialog"]'),
    ) as HTMLButtonElement;
    await act(async () => {
      confirmDeleteBtn.click();
    });
    await flushAsyncUi();
    expect(deleteSpy).toHaveBeenCalledWith(makeMockUser('PUBLIC').id);

    await adminUsers.unmount();
  });

  it('renders animated Admin/Public sliding pill on LoginPage, enforces Admin portal 403 error, routes Admin to Admin Dashboard, Public to Public Dashboard, and signs out cleanly', async () => {
    const loginSpy = vi
      .spyOn(authApi, 'login')
      .mockRejectedValueOnce(
        new ApiClientError({
          statusCode: 403,
          code: 'ADMIN_PORTAL_FORBIDDEN',
          message: 'You are not authorized to access the Admin portal.',
          requestId: 'req-admin-403',
        }),
      )
      .mockResolvedValueOnce({
        accessToken: 'jwt-valid-admin',
        expiresInSeconds: 900,
        user: makeMockUser('ADMIN'),
        workspace: MOCK_WORKSPACE,
      })
      .mockResolvedValueOnce({
        accessToken: 'jwt-valid-public',
        expiresInSeconds: 900,
        user: makeMockUser('PUBLIC'),
        workspace: MOCK_WORKSPACE,
      });

    const logoutSpy = vi.spyOn(authApi, 'logout').mockResolvedValue(undefined);
    vi.spyOn(leadsApi, 'listLeads').mockResolvedValue({
      success: true,
      data: [MOCK_LEAD],
      meta: { total: 1, page: 1, limit: 6, totalPages: 1 },
    });

    const mounted = await renderWithProviders(<AppRoutes />, {
      initialEntries: ['/login'],
      user: null,
      workspace: null,
      skipBootstrap: true,
    });

    const emailInput = mounted.container.querySelector('#login-email') as HTMLInputElement;
    const passInput = mounted.container.querySelector('#login-password') as HTMLInputElement;
    const form = mounted.container.querySelector('form') as HTMLFormElement;
    const adminPill = mounted.container.querySelector('[data-testid="portal-pill-admin"]') as HTMLButtonElement;
    const publicPill = mounted.container.querySelector('[data-testid="portal-pill-public"]') as HTMLButtonElement;
    const slidingThumb = mounted.container.querySelector('[data-testid="portal-sliding-thumb"]') as HTMLSpanElement;

    // Defaults to Public pill
    expect(publicPill.getAttribute('aria-checked')).toBe('true');
    expect(adminPill.getAttribute('aria-checked')).toBe('false');
    expect(slidingThumb.className).toContain('translate-x-full');

    // Slide to Admin pill
    await act(async () => {
      adminPill.click();
    });
    expect(adminPill.getAttribute('aria-checked')).toBe('true');
    expect(slidingThumb.className).toContain('translate-x-0');

    // Non-admin attempts Admin login -> receives exact 403 error message
    await act(async () => {
      setInputValue(emailInput, 'public@leadpulse.local');
      setInputValue(passInput, 'PublicPass123');
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushAsyncUi();

    expect(loginSpy).toHaveBeenNthCalledWith(1, {
      email: 'public@leadpulse.local',
      password: 'PublicPass123',
      portal: 'ADMIN',
    });
    expect(mounted.container.textContent).toContain(
      'You are not authorized to access the Admin portal.',
    );
    expect(mounted.container.textContent).toContain('req-admin-403');

    // Designated admin signs in via Admin pill -> lands on Admin Dashboard
    await act(async () => {
      setInputValue(emailInput, 'syednehajaffery.tms@gmail.com');
      setInputValue(passInput, 'ValidAdminPass123');
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushAsyncUi();

    expect(loginSpy).toHaveBeenNthCalledWith(2, {
      email: 'syednehajaffery.tms@gmail.com',
      password: 'ValidAdminPass123',
      portal: 'ADMIN',
    });
    expect(mounted.container.querySelector('h1')?.textContent).toBe('Admin Dashboard');
    expect(mounted.container.textContent).toContain('Top Opportunity Leads');
    expect(window.localStorage.getItem(SESSION_HINT_STORAGE_KEY)).toBe('1');
    expect(JSON.stringify(window.localStorage)).not.toContain('jwt-valid-admin');
    expect(window.sessionStorage.length).toBe(0);

    // Sign out cleanly
    const signOutBtn = Array.from(mounted.container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Sign out'),
    );
    await act(async () => {
      signOutBtn?.click();
    });
    await flushAsyncUi();

    expect(logoutSpy).toHaveBeenCalledTimes(1);
    expect(hasSessionHint()).toBe(false);
    expect(mounted.container.querySelector('h1')?.textContent).toBe('Sign in');

    // Sign in as Public user in Public mode -> lands on Public Dashboard
    const emailInput2 = mounted.container.querySelector('#login-email') as HTMLInputElement;
    const passInput2 = mounted.container.querySelector('#login-password') as HTMLInputElement;
    const form2 = mounted.container.querySelector('form') as HTMLFormElement;
    await act(async () => {
      setInputValue(emailInput2, 'public@leadpulse.local');
      setInputValue(passInput2, 'PublicPass123');
      form2.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await flushAsyncUi();

    expect(loginSpy).toHaveBeenNthCalledWith(3, {
      email: 'public@leadpulse.local',
      password: 'PublicPass123',
      portal: 'PUBLIC',
    });
    expect(mounted.container.querySelector('h1')?.textContent).toBe('Public Dashboard');
    expect(mounted.container.textContent).toContain('My Assigned Leads');

    await mounted.unmount();
  });
});

