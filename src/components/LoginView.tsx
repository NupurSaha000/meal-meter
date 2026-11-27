import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MessMeterLogo } from './MessMeterLogo';

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'Student',
    studentId: 'STU001',
    studentName: 'Ananya Verma',
    passHint: 'Student@123',
  },
  {
    roleLabel: 'Manager',
    studentId: 'MGR001',
    studentName: 'Rajesh Iyer',
    passHint: 'Manager@123',
  },
  {
    roleLabel: 'Creator',
    studentId: 'CRT001',
    studentName: 'Nupur Saha',
    passHint: 'Creator@123',
  },
] as const;

export const LoginView: React.FC = () => {
  const { theme, toggleTheme, login, register, isLoading } = useApp();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [studentId, setStudentId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForgotModal, setShowForgotModal] = useState(false);

  const [forgotId, setForgotId] = useState('');
  const [forgotName, setForgotName] = useState('');
  const [forgotMessage, setForgotMessage] = useState<string | null>(null);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotBusy, setForgotBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanId = studentId.trim();
    const cleanName = studentName.trim();
    if (!cleanId) {
      setError('Please enter your Student ID.');
      return;
    }
    if (!cleanName) {
      setError('Please enter your registered Student Name.');
      return;
    }
    if (!password) {
      setError('Please enter your Password.');
      return;
    }

    if (authMode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    try {
      if (authMode === 'register') {
        await register(cleanId, cleanName, password);
      } else {
        await login(cleanId, cleanName, password);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : authMode === 'register'
            ? 'Unable to create account.'
            : 'Unable to sign in. Check your credentials.',
      );
    }
  };

  const handleFillDemo = (acct: (typeof DEMO_ACCOUNTS)[number]) => {
    setAuthMode('login');
    setStudentId(acct.studentId);
    setStudentName(acct.studentName);
    setPassword(acct.passHint);
    setError(null);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotMessage(null);
    if (!forgotId.trim() || !forgotName.trim()) {
      setForgotError('Enter both your Student ID and registered Student Name.');
      return;
    }
    setForgotBusy(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: forgotId.trim(), studentName: forgotName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not process request.');
      }
      setForgotMessage(data.message);
    } catch (err) {
      setForgotError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setForgotBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF7] dark:bg-[#141513] text-[#292A27] dark:text-[#EEEDE8] flex flex-col">
      {/* Subtle top bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <MessMeterLogo size="sm" />
          <span className="font-display text-base font-semibold tracking-tight whitespace-nowrap">
            Mess Meter
          </span>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-white dark:bg-[#1C1E1A] text-xs font-medium text-[#292A27] dark:text-[#EEEDE8] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] transition-colors whitespace-nowrap shrink-0"
        >
          {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
          <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left brand column */}
        <section className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl bg-[#F3F0FC] dark:bg-[#221F31] border border-[#E6E0FA] dark:border-[#342F4B] p-8 flex flex-col items-start gap-6">
            <div className="flex items-center gap-5">
              <MessMeterLogo size="xl" />
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#292A27] dark:text-[#EEEDE8]">
                  Mess Meter
                </h1>
                <p className="mt-1 text-base font-medium text-[#657B50] dark:text-[#A7BE8E]">
                  Your Voice. Your Food. Your Mess.
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#57574F] dark:text-[#C4C2B8]">
              Rate daily breakfast, lunch, and dinner across taste, quality, hygiene, temperature, and portion size. Every written review is decoupled from your student account before storage so hostel managers can improve food quality without ever seeing who wrote what.
            </p>

            <div className="w-full pt-4 border-t border-[#E6E0FA] dark:border-[#342F4B] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#57574F] dark:text-[#B8B6AC]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck size={16} className="text-[#657B50] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">Zero-Identity Reviews</p>
                  <p className="mt-0.5 leading-relaxed">No student IDs, names, or profile links are ever attached to review records.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Lock size={16} className="text-[#657B50] dark:text-[#A7BE8E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">Server-Verified Roles</p>
                  <p className="mt-0.5 leading-relaxed">Role permissions and duplicate meal checks are enforced strictly on the backend.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Local Demo Mode notice */}
          <div className="rounded-xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] px-5 py-4 text-xs text-[#57574F] dark:text-[#B8B6AC] leading-relaxed">
            <p className="font-semibold text-[#292A27] dark:text-[#EEEDE8]">
              Local Demonstration Mode
            </p>
            <p className="mt-1">
              Firebase cloud credentials are not configured in this workspace, so the application is running against a local Express demonstration server with sample data. Replace demo passwords and connect Firebase Authentication + Firestore before production deployment.
            </p>
          </div>
        </section>

        {/* Right login card */}
        <section className="lg:col-span-6">
          <div className="rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 sm:p-8 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {authMode === 'login' ? 'Sign in to Mess Meter' : 'Create Student Account'}
                </h2>
                <p className="mt-1 text-sm text-[#77776F] dark:text-[#A2A298]">
                  {authMode === 'login'
                    ? 'Enter your Student ID, registered Name, and Password.'
                    : 'Register with your Student ID, Full Name, and Password.'}
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-5 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#FAFAF7] dark:bg-[#141513] border border-[#E8E6DF] dark:border-[#2C2E28]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'login'}
                onClick={() => {
                  setAuthMode('login');
                  setError(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'login'
                    ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                    : 'text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authMode === 'register'}
                onClick={() => {
                  setAuthMode('register');
                  setError(null);
                }}
                className={`py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  authMode === 'register'
                    ? 'bg-[#E6E0FA] dark:bg-[#2C2840] text-[#292A27] dark:text-[#F4F2FA]'
                    : 'text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8]'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl bg-[#FDF2F2] dark:bg-[#331B1B] border border-[#F4C7C7] dark:border-[#5C2B2B] px-4 py-3 text-sm text-[#9B2C2C] dark:text-[#F5B5B5]"
              >
                <AlertCircle size={17} className="shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-student-id"
                  className="block text-sm font-medium mb-1.5 text-[#292A27] dark:text-[#EEEDE8]"
                >
                  Student ID
                </label>
                <input
                  id="login-student-id"
                  name="studentId"
                  type="text"
                  autoComplete="username"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. STU001"
                  required
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-4 py-2.5 text-sm text-[#292A27] dark:text-[#EEEDE8] placeholder:text-[#9A9990] focus:outline-none focus:ring-2 focus:ring-[#9BAE83] focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="login-student-name"
                  className="block text-sm font-medium mb-1.5 text-[#292A27] dark:text-[#EEEDE8]"
                >
                  Student Name
                </label>
                <input
                  id="login-student-name"
                  name="studentName"
                  type="text"
                  autoComplete="name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Ananya Verma"
                  required
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-4 py-2.5 text-sm text-[#292A27] dark:text-[#EEEDE8] placeholder:text-[#9A9990] focus:outline-none focus:ring-2 focus:ring-[#9BAE83] focus:border-transparent"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-[#292A27] dark:text-[#EEEDE8]"
                  >
                    Password
                  </label>
                  {authMode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotId(studentId);
                        setForgotName(studentName);
                        setForgotMessage(null);
                        setForgotError(null);
                        setShowForgotModal(true);
                      }}
                      className="text-xs font-medium text-[#657B50] dark:text-[#A7BE8E] hover:underline whitespace-nowrap"
                    >
                      Forgot password?
                    </button>
                  ) : (
                    <span className="text-[11px] text-[#77776F] dark:text-[#A2A298]">
                      Minimum 8 characters
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authMode === 'login' ? 'Enter your password' : 'Create a password (min 8 chars)'}
                    required
                    className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] pl-4 pr-11 py-2.5 text-sm text-[#292A27] dark:text-[#EEEDE8] placeholder:text-[#9A9990] focus:outline-none focus:ring-2 focus:ring-[#9BAE83] focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#77776F] dark:text-[#A2A298] hover:text-[#292A27] dark:hover:text-[#EEEDE8] focus-visible:outline-2 focus-visible:outline-[#657B50]"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#657B50] hover:bg-[#566943] dark:bg-[#8FA677] dark:hover:bg-[#7D9466] text-white dark:text-[#141513] font-medium text-sm px-5 py-3 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>{authMode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{authMode === 'login' ? 'Sign In' : 'Create Account & Sign In'}</span>
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* Demo accounts quick-fill box clearly labelled DEMO ONLY */}
            <div className="mt-6 pt-5 border-t border-[#E8E6DF] dark:border-[#2C2E28]">
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-semibold text-[#292A27] dark:text-[#EEEDE8]">
                  Demo Accounts (DEMO ONLY)
                </span>
                <span className="text-[11px] text-[#77776F] dark:text-[#A2A298]">
                  Click to autofill role credentials
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {DEMO_ACCOUNTS.map((acct) => (
                  <button
                    key={acct.studentId}
                    type="button"
                    onClick={() => handleFillDemo(acct)}
                    className="text-left rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] hover:bg-[#F3F0FC] dark:hover:bg-[#221F31] hover:border-[#D5CCE8] dark:hover:border-[#423B61] px-3 py-2.5 transition-colors cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-[#292A27] dark:text-[#EEEDE8]">
                      {acct.roleLabel}
                    </div>
                    <div className="mt-0.5 text-[11px] font-mono-tabular text-[#657B50] dark:text-[#A7BE8E]">
                      {acct.studentId}
                    </div>
                    <div className="text-[11px] text-[#77776F] dark:text-[#A2A298] truncate">
                      {acct.studentName}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1E1A] border border-[#E8E6DF] dark:border-[#2C2E28] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <HelpCircle size={20} className="text-[#657B50] dark:text-[#A7BE8E]" />
                <h3 id="forgot-dialog-title" className="font-display text-lg font-semibold">
                  Password Recovery
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close password recovery dialog"
                className="p-1.5 rounded-lg text-[#77776F] hover:text-[#292A27] dark:hover:text-[#EEEDE8]"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-[#77776F] dark:text-[#A2A298] mb-4">
              Verify your Student ID and registered Name to request a credential reset.
            </p>

            {forgotError && (
              <div className="mb-3 rounded-lg bg-[#FDF2F2] dark:bg-[#331B1B] px-3 py-2 text-xs text-[#9B2C2C] dark:text-[#F5B5B5]">
                {forgotError}
              </div>
            )}
            {forgotMessage && (
              <div className="mb-3 rounded-lg bg-[#F1F6EC] dark:bg-[#1E2719] px-3 py-2.5 text-xs text-[#3D522B] dark:text-[#B9D19E] leading-relaxed">
                {forgotMessage}
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <div>
                <label htmlFor="forgot-id" className="block text-xs font-medium mb-1">
                  Student ID
                </label>
                <input
                  id="forgot-id"
                  type="text"
                  value={forgotId}
                  onChange={(e) => setForgotId(e.target.value)}
                  placeholder="e.g. STU001"
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="forgot-name" className="block text-xs font-medium mb-1">
                  Student Name
                </label>
                <input
                  id="forgot-name"
                  type="text"
                  value={forgotName}
                  onChange={(e) => setForgotName(e.target.value)}
                  placeholder="Registered full name"
                  className="w-full rounded-xl border border-[#E8E6DF] dark:border-[#2C2E28] bg-[#FAFAF7] dark:bg-[#141513] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium border border-[#E8E6DF] dark:border-[#2C2E28] hover:bg-[#FAFAF7] dark:hover:bg-[#141513]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={forgotBusy}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-[#657B50] text-white dark:bg-[#8FA677] dark:text-[#141513] hover:opacity-95 disabled:opacity-60"
                >
                  {forgotBusy ? 'Submitting...' : 'Request Reset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
