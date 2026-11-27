import React, { useState } from 'react';
import { KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const UserManagementView: React.FC = () => {
  const { managedUsers, createUserAccount, updateUserAccount, pushToast } = useApp();

  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'MANAGER'>('STUDENT');
  const [password, setPassword] = useState('');
  const [creating, setCreating] = useState(false);

  const [resetUid, setResetUid] = useState<string | null>(null);
  const [resetPass, setResetPass] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim() || !name.trim() || password.length < 8) {
      pushToast('error', 'Provide an ID, Name, and Password (at least 8 characters).');
      return;
    }
    setCreating(true);
    try {
      await createUserAccount({
        studentId: studentId.trim(),
        name: name.trim(),
        role,
        password,
      });
      setStudentId('');
      setName('');
      setPassword('');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (uid: string) => {
    if (resetPass.length < 8) {
      pushToast('error', 'Password must be at least 8 characters.');
      return;
    }
    try {
      await updateUserAccount(uid, { resetPassword: resetPass });
      setResetUid(null);
      setResetPass('');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          User & Manager Accounts
        </h1>
        <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
          Manage student and hostel manager accounts, roles, and account status.
        </p>
      </div>

      {/* Explicit Creator Privacy Boundary Notice */}
      <div className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-4 flex items-start gap-3 text-xs">
        <ShieldCheck size={18} className="text-[#657B50] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
        <p className="text-[#4C4D46] dark:text-[#C4C2B8] leading-relaxed">
          <strong className="text-[#292A27] dark:text-[#EEEDE8]">Creator Privacy Boundary:</strong>{' '}
          You can manage account status and roles here, but Mess Meter stores no mapping between user accounts and anonymous review IDs (<span className="font-mono-tabular">#MMxxxx</span>). Creators cannot view who authored any review.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Account Form */}
        <section className="lg:col-span-4 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus size={18} className="text-[#657B50] dark:text-[#A7BE8E]" />
            <h2 className="font-display text-lg font-semibold">Add Account</h2>
          </div>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label htmlFor="new-user-id" className="block text-xs font-medium mb-1">
                Account ID (e.g. STU005 or MGR003)
              </label>
              <input
                id="new-user-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="STU005"
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm font-mono-tabular"
              />
            </div>

            <div>
              <label htmlFor="new-user-name" className="block text-xs font-medium mb-1">
                Full Name
              </label>
              <input
                id="new-user-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full registered name"
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="new-user-role" className="block text-xs font-medium mb-1">
                Role
              </label>
              <select
                id="new-user-role"
                value={role}
                onChange={(e) => setRole(e.target.value as 'STUDENT' | 'MANAGER')}
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
              >
                <option value="STUDENT">Student</option>
                <option value="MANAGER">Manager</option>
              </select>
            </div>

            <div>
              <label htmlFor="new-user-password" className="block text-xs font-medium mb-1">
                Initial Password (min 8 chars)
              </label>
              <input
                id="new-user-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 px-4 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {creating ? 'Creating...' : 'Create Account'}
            </button>
          </form>
        </section>

        {/* Accounts Table */}
        <section className="lg:col-span-8 rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 overflow-x-auto">
          <h2 className="font-display text-lg font-semibold mb-4">
            Registered Accounts ({managedUsers.length})
          </h2>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E8E6DF] dark:border-[#2C2E28] text-[#77776F] dark:text-[#A2A298]">
                <th className="py-2.5 pr-4 font-medium">ID</th>
                <th className="py-2.5 pr-4 font-medium">Name</th>
                <th className="py-2.5 pr-4 font-medium">Role</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E6DF] dark:divide-[#2C2E28]">
              {managedUsers.map((acct) => (
                <tr key={acct.uid}>
                  <td className="py-3 pr-4 font-mono-tabular font-medium">{acct.studentId}</td>
                  <td className="py-3 pr-4">{acct.name}</td>
                  <td className="py-3 pr-4">
                    {acct.role === 'CREATOR' ? (
                      <span className="font-semibold text-[#657B50] dark:text-[#A7BE8E]">
                        CREATOR
                      </span>
                    ) : (
                      <select
                        aria-label={`Role for ${acct.name}`}
                        value={acct.role}
                        onChange={(e) =>
                          updateUserAccount(acct.uid, {
                            role: e.target.value as 'STUDENT' | 'MANAGER',
                          })
                        }
                        className="rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-2 py-1 text-xs"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="MANAGER">MANAGER</option>
                      </select>
                    )}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={
                        acct.accountStatus === 'ACTIVE'
                          ? 'text-[#3D522B] dark:text-[#A7BE8E] font-medium'
                          : 'text-[#9B2C2C] dark:text-[#E59898] font-medium'
                      }
                    >
                      {acct.accountStatus}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {acct.role !== 'CREATOR' && (
                      <button
                        type="button"
                        onClick={() =>
                          updateUserAccount(acct.uid, {
                            accountStatus:
                              acct.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] cursor-pointer"
                      >
                        {acct.accountStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setResetUid(resetUid === acct.uid ? null : acct.uid);
                        setResetPass('');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] cursor-pointer"
                    >
                      <KeyRound size={12} />
                      <span>Reset Password</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {resetUid && (
            <div className="mt-4 p-4 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28] flex flex-wrap items-center gap-3">
              <span className="text-xs font-medium">
                New password for{' '}
                {managedUsers.find((u) => u.uid === resetUid)?.studentId}:
              </span>
              <input
                type="password"
                value={resetPass}
                onChange={(e) => setResetPass(e.target.value)}
                placeholder="Min 8 characters"
                className="rounded-lg border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] px-3 py-1.5 text-xs"
              />
              <button
                type="button"
                onClick={() => handleResetPassword(resetUid)}
                className="px-3 py-1.5 rounded-lg bg-[#657B50] text-white text-xs font-semibold cursor-pointer"
              >
                Save Password
              </button>
              <button
                type="button"
                onClick={() => setResetUid(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#77776F]"
              >
                Cancel
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
