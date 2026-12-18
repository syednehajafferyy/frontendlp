import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Can } from '../components/guards/RoleGuard';
import { RoleBadge } from '../components/ui/Badges';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { useToast } from '../components/ui/ToastProvider';
import { useAuth } from '../context/AuthContext';
import {
  useCreateWorkspaceUser,
  useDeleteWorkspaceUser,
  useUpdateWorkspaceUser,
  useWorkspaceUsers,
} from '../hooks/useLeads';
import type { PublicUserDto, UpdateWorkspaceUserInput } from '../types/api';

export function TeamPage(): React.JSX.Element {
  const { user, refreshProfile } = useAuth();
  const { pushToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const usersQuery = useWorkspaceUsers(isAdmin);
  const createUser = useCreateWorkspaceUser();
  const updateUser = useUpdateWorkspaceUser();
  const deleteUser = useDeleteWorkspaceUser();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<unknown>(null);

  const [editTarget, setEditTarget] = useState<PublicUserDto | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editError, setEditError] = useState<unknown>(null);

  const [deleteTarget, setDeleteTarget] = useState<PublicUserDto | null>(null);

  async function handleCreateMember(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError(null);
    try {
      const created = await createUser.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        password,
        role: 'PUBLIC',
      });
      setName('');
      setEmail('');
      setPassword('');
      pushToast({
        variant: 'success',
        title: 'Public user added',
        description: `${created.name} (${created.role})`,
      });
    } catch (err: unknown) {
      setError(err);
    }
  }

  function openEditModal(member: PublicUserDto): void {
    setEditTarget(member);
    setEditName(member.name);
    setEditEmail(member.email);
    setEditPassword('');
    setEditError(null);
  }

  async function handleUpdateMember(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!editTarget) return;
    setEditError(null);

    const payload: { name?: string; email?: string; password?: string } = {
      name: editName.trim(),
    };
    if (editTarget.role !== 'ADMIN') {
      payload.email = editEmail.trim();
    }
    if (editPassword.trim().length > 0) {
      payload.password = editPassword;
    }

    try {
      const updated = await updateUser.mutateAsync({
        userId: editTarget.id,
        input: payload as UpdateWorkspaceUserInput,
      });
      if (updated.id === user?.id) {
        await refreshProfile().catch(() => undefined);
      }
      pushToast({
        variant: 'success',
        title: 'User updated',
        description: `${updated.name} (${updated.email})`,
      });
      setEditTarget(null);
    } catch (err: unknown) {
      setEditError(err);
    }
  }

  async function handleConfirmDelete(): Promise<void> {
    if (!deleteTarget) return;
    try {
      await deleteUser.mutateAsync(deleteTarget.id);
      pushToast({
        variant: 'success',
        title: 'User deleted',
        description: deleteTarget.email,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      pushToast({
        variant: 'error',
        title: 'Delete failed',
        description: err instanceof Error ? err.message : 'Unable to delete user.',
      });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-black">Users</h1>

      {usersQuery.isError && (
        <ErrorAlert
          error={usersQuery.error}
          title="Could not load users"
          onRetry={() => void usersQuery.refetch()}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Users list */}
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white lg:col-span-2">
          <div className="border-b border-neutral-200 px-5 py-3.5">
            <h2 className="text-sm font-semibold text-black">Registered Accounts</h2>
          </div>

          {usersQuery.isLoading ? (
            <div className="p-8 text-center text-sm text-neutral-500">Loading users...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-neutral-200 text-left text-sm">
                <thead className="bg-neutral-50 text-xs font-medium text-neutral-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Added</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 bg-white">
                  {(usersQuery.data ?? []).map((member) => {
                    const isProtectedAdmin = member.role === 'ADMIN' || member.id === user?.id;
                    return (
                      <tr key={member.id} className="hover:bg-neutral-50">
                        <td className="px-5 py-3 font-medium text-black">{member.name}</td>
                        <td className="px-5 py-3 text-xs text-neutral-600">{member.email}</td>
                        <td className="px-5 py-3">
                          <RoleBadge role={member.role} />
                        </td>
                        <td className="px-5 py-3 text-xs text-neutral-500 tabular-nums">
                          {new Date(member.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(member)}
                              aria-label={`Edit ${member.name}`}
                              className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-black hover:bg-neutral-100"
                            >
                              Edit
                            </button>
                            {!isProtectedAdmin && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(member)}
                                aria-label={`Delete ${member.name}`}
                                className="rounded-md border border-neutral-300 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:border-black hover:text-black"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ADMIN-only Add Public User */}
        <Can roles={['ADMIN']}>
          <div className="rounded-lg border border-neutral-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-black">Add Public User</h2>

            {error !== null && (
              <div className="mt-4">
                <ErrorAlert error={error} title="Could not create user" />
              </div>
            )}

            <form onSubmit={(e) => void handleCreateMember(e)} className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="team-name" className="block text-xs font-medium text-neutral-700">
                  Full name
                </label>
                <input
                  id="team-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Patel"
                  className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="team-email" className="block text-xs font-medium text-neutral-700">
                  Email
                </label>
                <input
                  id="team-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="team-password"
                  className="block text-xs font-medium text-neutral-700"
                >
                  Password
                </label>
                <input
                  id="team-password"
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="8+ chars, upper, lower, digit"
                  className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-neutral-700">Role</span>
                <div className="mt-1 flex items-center justify-between rounded-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
                  <span className="font-medium text-black">PUBLIC</span>
                  <span className="text-neutral-500">Single admin policy</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={createUser.isPending}
                className="w-full rounded-md bg-black px-4 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {createUser.isPending ? 'Adding...' : 'Add Public User'}
              </button>
            </form>
          </div>
        </Can>
      </div>

      {/* Edit User Modal */}
      {editTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-neutral-300 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
              <h2 id="edit-user-title" className="text-base font-semibold text-black">
                Edit User
              </h2>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded p-1 text-neutral-500 hover:bg-neutral-100 hover:text-black"
                aria-label="Close edit user modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleUpdateMember(e)} className="space-y-4 p-5">
              {editError !== null && <ErrorAlert error={editError} title="Could not update user" />}

              <div>
                <label htmlFor="edit-user-name" className="block text-xs font-medium text-neutral-700">
                  Full name
                </label>
                <input
                  id="edit-user-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-user-email" className="block text-xs font-medium text-neutral-700">
                  Email
                </label>
                <input
                  id="edit-user-email"
                  type="email"
                  required
                  disabled={editTarget.role === 'ADMIN'}
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none disabled:bg-neutral-100 disabled:text-neutral-500"
                />
              </div>

              <div>
                <label
                  htmlFor="edit-user-password"
                  className="block text-xs font-medium text-neutral-700"
                >
                  New password <span className="text-neutral-400">(optional)</span>
                </label>
                <input
                  id="edit-user-password"
                  type="password"
                  minLength={8}
                  maxLength={128}
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="mt-1.5 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-black focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-neutral-200 pt-4">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-md border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-black hover:bg-neutral-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateUser.isPending}
                  className="rounded-md bg-black px-3.5 py-2 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                >
                  {updateUser.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-lg border border-neutral-300 bg-white p-5 shadow-xl">
            <h2 id="delete-user-title" className="text-base font-semibold text-black">
              Delete User
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Delete <strong className="text-black">{deleteTarget.name}</strong> (
              {deleteTarget.email})? Any leads assigned to this user will become unassigned.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border border-neutral-300 bg-white px-3.5 py-1.5 text-xs font-medium text-black hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteUser.isPending}
                onClick={() => void handleConfirmDelete()}
                className="rounded-md bg-black px-3.5 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
              >
                {deleteUser.isPending ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
