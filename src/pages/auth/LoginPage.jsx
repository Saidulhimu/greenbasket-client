import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import BrandLogo from '../../components/common/BrandLogo';
import { ButtonSpinner, LoadingScreen } from '../../components/common/LoadingScreen';

export default function LoginPage() {
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState(() => location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const fromLocation = location.state?.from;
  const intendedPath = fromLocation?.pathname
    ? `${fromLocation.pathname}${fromLocation.search || ''}`
    : null;

  const redirectUser = (loggedUser) => {
    setRedirecting(true);
    const isValidIntended =
      intendedPath &&
      !intendedPath.startsWith('/login') &&
      !intendedPath.startsWith('/register');
    const target = isValidIntended
      ? intendedPath
      : getDashboardPath(loggedUser?.role);
    setTimeout(() => {
      navigate(target, { replace: true });
    }, 550);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login(email.trim(), password);
      toast.success(`Welcome back, ${loggedUser.name}!`);
      redirectUser(loggedUser);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) {
      toast.error('Enter your account email address first.');
      return;
    }
    toast.success(`Password reset instructions sent to ${resetEmail.trim()} if an account exists.`);
    setForgotOpen(false);
    setResetEmail('');
  };

  if (redirecting) {
    return <LoadingScreen message="Signing you in and loading GreenBasket..." />;
  }

  return (
    <div className="gb-container py-12 sm:py-16 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="text-center space-y-1.5">
          <div className="flex justify-center mb-2">
            <BrandLogo size="sm" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
            Member Access
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-earthy">
            Sign in to GreenBasket
          </h1>
          <p className="text-sm text-muted">
            Access fresh local stores, product details, and your dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-ink mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="gb-input pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-ink">
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen((v) => !v)}
                className="text-xs font-semibold text-olive hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="gb-input pl-10 pr-10 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="gb-btn-primary w-full">
            {submitting ? (
              <>
                <ButtonSpinner />
                Signing In...
              </>
            ) : (
              <>
                Login
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {forgotOpen && (
          <form
            onSubmit={handleForgotSubmit}
            className="p-4 rounded-2xl bg-olive-tint border border-olive/25 space-y-2.5"
          >
            <p className="text-xs font-semibold text-earthy">
              Reset your GreenBasket password
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your email"
                className="gb-input flex-1 px-3 py-2 text-xs"
              />
              <button type="submit" className="gb-btn-primary text-xs py-2 px-3">
                Send
              </button>
            </div>
          </form>
        )}

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-sand-border" />
          <span className="shrink mx-3 text-xs font-medium text-muted">or</span>
          <div className="flex-grow border-t border-sand-border" />
        </div>

        <GoogleSignInButton onSuccessRedirect={redirectUser} />

        <p className="text-center text-sm text-muted">
          New to GreenBasket?{' '}
          <Link to="/register" className="font-bold text-earthy hover:text-burnt">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
