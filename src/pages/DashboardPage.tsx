import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { leadsApi } from '../api/leads.api';
import { Can } from '../components/guards/RoleGuard';
import { CacheOriginBadge, LeadStatusBadge, ScoreBadge } from '../components/ui/Badges';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { useAuth } from '../context/AuthContext';
import { formatAuditSummaryLine } from '../utils/auditReportParser';

export interface DashboardPageProps {
  readonly mode?: 'admin' | 'public';
}

export function DashboardPage({ mode }: DashboardPageProps = {}): React.JSX.Element {
  const { user, workspace } = useAuth();
  const isAdmin = mode ? mode === 'admin' : user?.role === 'ADMIN';

  const statsQuery = useQuery({
    queryKey: ['dashboard', 'stats', user?.id, workspace?.id, isAdmin ? 'admin' : 'public'],
    queryFn: async () => {
      const [allLeads, newLeads, auditedLeads, contactedLeads, convertedLeads] = await Promise.all([
        leadsApi.listLeads({ page: 1, limit: 6, sortBy: 'score', sortOrder: 'desc' }),
        leadsApi.listLeads({ page: 1, limit: 1, status: 'NEW' }),
        leadsApi.listLeads({ page: 1, limit: 1, status: 'AUDITED' }),
        leadsApi.listLeads({ page: 1, limit: 1, status: 'CONTACTED' }),
        leadsApi.listLeads({ page: 1, limit: 1, status: 'CONVERTED' }),
      ]);

      return {
        totalLeads: allLeads.meta.total,
        newCount: newLeads.meta.total,
        auditedCount: auditedLeads.meta.total,
        contactedCount: contactedLeads.meta.total,
        convertedCount: convertedLeads.meta.total,
        topLeads: allLeads.data,
      };
    },
    enabled: Boolean(user && workspace),
  });

  const stats = statsQuery.data;

  const kpis: ReadonlyArray<{ readonly label: string; readonly value: string | number }> = [
    {
      label: 'Audit Credits',
      value: workspace?.auditCredits ?? 0,
    },
    {
      label: isAdmin ? 'Total Leads' : 'Assigned Leads',
      value: statsQuery.isLoading ? '—' : (stats?.totalLeads ?? 0),
    },
    {
      label: 'Audited',
      value: statsQuery.isLoading ? '—' : (stats?.auditedCount ?? 0),
    },
    {
      label: 'Contacted',
      value: statsQuery.isLoading ? '—' : (stats?.contactedCount ?? 0),
    },
    {
      label: 'Converted',
      value: statsQuery.isLoading ? '—' : (stats?.convertedCount ?? 0),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-black">
          {isAdmin ? 'Admin Dashboard' : 'Public Dashboard'}
        </h1>
        <div className="flex items-center gap-2">
          <Link
            to="/leads"
            className="rounded-md bg-black px-3.5 py-2 text-xs font-medium text-white transition hover:bg-neutral-800"
          >
            {isAdmin ? 'Leads & Audits' : 'My Leads'}
          </Link>
          <Can roles={['ADMIN']}>
            <Link
              to="/team"
              className="rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-black transition hover:bg-neutral-100"
            >
              Users
            </Link>
            <Link
              to="/billing"
              className="rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-black transition hover:bg-neutral-100"
            >
              Billing
            </Link>
          </Can>
        </div>
      </div>

      {statsQuery.isError && (
        <ErrorAlert
          error={statsQuery.error}
          title="Could not load dashboard metrics"
          onRetry={() => void statsQuery.refetch()}
        />
      )}

      {/* Compact KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((item) => (
          <div key={item.label} className="rounded-lg border border-neutral-200 bg-white p-4">
            <p className="text-xs font-medium text-neutral-500">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-black tabular-nums">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Top Opportunity / Assigned Leads */}
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-black">
            {isAdmin ? 'Top Opportunity Leads' : 'My Assigned Leads'}
          </h2>
          <Link
            to="/leads"
            className="text-xs font-medium text-black underline underline-offset-2 hover:text-neutral-600"
          >
            View all
          </Link>
        </div>

        {statsQuery.isLoading ? (
          <div className="p-8 text-center text-sm text-neutral-500">Loading leads...</div>
        ) : !stats || stats.topLeads.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-neutral-600">
              {isAdmin ? 'No leads available.' : 'No leads have been assigned to you yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
              <thead className="bg-neutral-50 text-xs font-medium text-neutral-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Score</th>
                  <th className="px-5 py-3">Latest Audit</th>
                  <th className="px-5 py-3">Assignee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {stats.topLeads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-neutral-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-black">{lead.companyName}</p>
                      <p className="font-mono text-xs text-neutral-500">{lead.domain}</p>
                    </td>
                    <td className="px-5 py-3">
                      <LeadStatusBadge status={lead.status} />
                    </td>
                    <td className="px-5 py-3">
                      <ScoreBadge score={lead.score} />
                    </td>
                    <td className="px-5 py-3">
                      {lead.latestAudit ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <CacheOriginBadge fromCache={lead.latestAudit.fromCache} />
                          <span className="text-xs text-neutral-600 tabular-nums">
                            {formatAuditSummaryLine(lead.latestAudit)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400">Not audited</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-xs text-neutral-600">
                      {lead.assignedTo ? lead.assignedTo.name : 'Unassigned'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
