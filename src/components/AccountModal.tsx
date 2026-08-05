import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Lock,
  Mail,
  KeyRound,
  LogOut,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  UserPlus,
  LogIn,
} from 'lucide-react';
import {
  UserSession,
  getCurrentSession,
  registerAccount,
  loginAccount,
  sendPasswordResetVerification,
  logoutAccount,
  isUsernameTaken,
  isPasswordTaken,
} from '../utils/auth';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserChanged?: (session: UserSession | null) => void;
}

type TabMode = 'signin' | 'signup' | 'forgot' | 'profile';

export const AccountModal: React.FC<AccountModalProps> = ({
  isOpen,
  onClose,
  onUserChanged,
}) => {
  const [session, setSession] = useState<UserSession | null>(getCurrentSession());
  const [mode, setMode] = useState<TabMode>('signin');

  // Form Fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Status State
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Realtime checks
  const [usernameChecking, setUsernameChecking] = useState(false);
  const [usernameTakenStatus, setUsernameTakenStatus] = useState<boolean | null>(null);
  const [passwordTakenStatus, setPasswordTakenStatus] = useState<boolean | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getCurrentSession();
      setSession(current);
      if (current) {
        setMode('profile');
      } else {
        setMode('signin');
      }
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  }, [isOpen]);

  // Username availability check debounced
  useEffect(() => {
    if (mode !== 'signup' || !username || username.trim().length < 3) {
      setUsernameTakenStatus(null);
      return;
    }
    const timer = setTimeout(async () => {
      setUsernameChecking(true);
      const taken = await isUsernameTaken(username.trim());
      setUsernameTakenStatus(taken);
      setUsernameChecking(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [username, mode]);

  // Password uniqueness check
  useEffect(() => {
    if (mode !== 'signup' || !password) {
      setPasswordTakenStatus(null);
      return;
    }
    const taken = isPasswordTaken(password);
    setPasswordTakenStatus(taken);
  }, [password, mode]);

  if (!isOpen) return null;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      const userSession = await loginAccount(username || email, password);
      setSession(userSession);
      if (onUserChanged) onUserChanged(userSession);
      setSuccessMessage(`Welcome back, @${userSession.username}!`);
      setTimeout(() => {
        setMode('profile');
        setSuccessMessage(null);
      }, 1000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match. Please check and try again.');
      return;
    }

    setLoading(true);
    try {
      const userSession = await registerAccount(username, email, password);
      setSession(userSession);
      if (onUserChanged) onUserChanged(userSession);
      setSuccessMessage(`Account created successfully! Welcome, @${userSession.username}`);
      setTimeout(() => {
        setMode('profile');
        setSuccessMessage(null);
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to register account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid registered email address.');
      return;
    }

    setLoading(true);
    try {
      const msg = await sendPasswordResetVerification(email);
      setSuccessMessage(msg);
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not send verification email.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logoutAccount();
    setSession(null);
    if (onUserChanged) onUserChanged(null);
    setMode('signin');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setSuccessMessage('Logged out successfully.');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl relative flex flex-col gap-5 overflow-hidden text-left"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/80 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>

          {/* Modal Header */}
          <div className="flex flex-col items-center text-center gap-1.5 pt-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 flex items-center justify-center shadow-lg text-white">
              {session ? <ShieldCheck size={26} /> : <User size={26} />}
            </div>
            <h2 className="text-xl font-black text-slate-100 uppercase tracking-wider">
              {mode === 'profile'
                ? 'Player Account'
                : mode === 'signup'
                ? 'Create Unique Account'
                : mode === 'forgot'
                ? 'Reset Password'
                : 'Player Sign In'}
            </h2>
            <p className="text-xs text-slate-400">
              {session
                ? 'Manage your game profile & cloud save sync'
                : 'Secure your unique handle and preserve match stats'}
            </p>
          </div>

          {/* Alerts */}
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-950/80 border border-red-500/40 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-red-200"
            >
              <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          {successMessage && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-950/80 border border-emerald-500/40 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-emerald-200"
            >
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </motion.div>
          )}

          {/* MODE: LOGGED IN PROFILE */}
          {mode === 'profile' && session && (
            <div className="flex flex-col gap-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Username Handle</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-black">
                    @{session.username}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium font-sans">Email Address</span>
                  <span className="text-xs font-semibold text-slate-200">{session.email}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-xs text-slate-400 font-medium">Account Status</span>
                  <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                    <Sparkles size={14} /> Verified & Active
                  </span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full py-3 bg-red-900/40 hover:bg-red-900/60 border border-red-500/40 text-red-200 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <LogOut size={16} /> Log Out Account
              </button>
            </div>
          )}

          {/* MODE: SIGN IN */}
          {mode === 'signin' && (
            <form onSubmit={handleSignIn} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <User size={14} className="text-cyan-400" /> Username or Email
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CyberPongPro or email@domain.com"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 text-slate-100 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Lock size={14} className="text-purple-400" /> Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMessage(null);
                      setSuccessMessage(null);
                      setMode('forgot');
                    }}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  placeholder="Enter your account password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 text-slate-100 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <LogIn size={16} /> Sign In
                  </>
                )}
              </button>

              <div className="text-center pt-2 border-t border-slate-800/80">
                <span className="text-xs text-slate-400">Don't have an account yet? </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setSuccessMessage(null);
                    setMode('signup');
                  }}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 underline cursor-pointer ml-1"
                >
                  Create Account
                </button>
              </div>
            </form>
          )}

          {/* MODE: SIGN UP */}
          {mode === 'signup' && (
            <form onSubmit={handleSignUp} className="flex flex-col gap-3">
              {/* Unique Username Input */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <User size={14} className="text-cyan-400" /> Unique Username
                  </label>
                  {usernameChecking && (
                    <span className="text-[10px] text-slate-400 animate-pulse">Checking...</span>
                  )}
                  {usernameTakenStatus === true && (
                    <span className="text-[10px] text-red-400 font-bold">❌ Username Taken</span>
                  )}
                  {usernameTakenStatus === false && (
                    <span className="text-[10px] text-emerald-400 font-bold">
                      ✓ Unique & Available
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  placeholder="Choose your handle (e.g. MasterRally)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`w-full bg-slate-950 border ${
                    usernameTakenStatus === true
                      ? 'border-red-500'
                      : usernameTakenStatus === false
                      ? 'border-emerald-500'
                      : 'border-slate-800'
                  } focus:border-cyan-400 text-slate-100 rounded-xl px-3.5 py-2 text-xs outline-none transition-colors`}
                />
              </div>

              {/* Email Address Bar */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Mail size={14} className="text-indigo-400" /> Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="Required for password recovery (e.g. name@mail.com)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-400 text-slate-100 rounded-xl px-3.5 py-2 text-xs outline-none transition-colors"
                />
              </div>

              {/* Unique Password Input */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Lock size={14} className="text-purple-400" /> Password
                  </label>
                  {passwordTakenStatus === true && (
                    <span className="text-[10px] text-red-400 font-bold">
                      ❌ Password Taken by another user
                    </span>
                  )}
                </div>
                <input
                  type="password"
                  required
                  placeholder="Min 4 characters (must be unique)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-slate-950 border ${
                    passwordTakenStatus === true ? 'border-red-500' : 'border-slate-800'
                  } focus:border-purple-400 text-slate-100 rounded-xl px-3.5 py-2 text-xs outline-none transition-colors`}
                />
              </div>

              {/* Confirm Password Input */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <KeyRound size={14} className="text-purple-400" /> Confirm Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-purple-400 text-slate-100 rounded-xl px-3.5 py-2 text-xs outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading || usernameTakenStatus === true || passwordTakenStatus === true}
                className="w-full mt-2 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-purple-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Registering...</span>
                ) : (
                  <>
                    <UserPlus size={16} /> Create Account
                  </>
                )}
              </button>

              <div className="text-center pt-2 border-t border-slate-800/80">
                <span className="text-xs text-slate-400">Already registered? </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setSuccessMessage(null);
                    setMode('signin');
                  }}
                  className="text-xs font-bold text-cyan-400 hover:text-cyan-300 underline cursor-pointer ml-1"
                >
                  Sign In
                </button>
              </div>
            </form>
          )}

          {/* MODE: FORGOT PASSWORD */}
          {mode === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 flex flex-col gap-1 text-xs text-slate-300">
                <span className="font-bold text-slate-100">🔒 Password Reset Verification</span>
                <span className="text-[11px] text-slate-400">
                  Enter your registered email address below. A verification email will be dispatched to let you safely reset your password.
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Mail size={14} className="text-cyan-400" /> Account Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. player@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-400 text-slate-100 rounded-xl px-3.5 py-2.5 text-xs outline-none transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Sending Verification...</span>
                ) : (
                  <>
                    <Mail size={16} /> Send Reset Verification
                  </>
                )}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage(null);
                    setSuccessMessage(null);
                    setMode('signin');
                  }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-200 underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
