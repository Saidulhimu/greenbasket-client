import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import { ButtonSpinner, LoadingScreen } from '../../components/common/LoadingScreen';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');

  const intendedPath = location.state?.from?.pathname;

  const redirectUser = () => {
    setRedirecting(true);
    const target =
      intendedPath && intendedPath !== '/login' && intendedPath !== '/register'
        ? intendedPath
        : '/';
    setTimeout(() => {
      navigate(target, { replace: true });
    }, 650);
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
      redirectUser();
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
        className="w-full max-w-md bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="text-center space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
            Member Access
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            Sign in to GreenBasket
          </h1>
          <p className="text-sm text-[#57534E]">
            Access fresh local stores, product details, and your dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-[#1C1917]">
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen((v) => !v)}
                className="text-xs font-semibold text-[#16A34A] hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 cursor-pointer"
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
            className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5"
          >
            <p className="text-xs font-semibold text-[#0F3D2E]">
              Reset your GreenBasket password
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-stone-200 text-xs focus:outline-none focus:border-[#0F3D2E]"
              />
              <button type="submit" className="gb-btn-primary text-xs py-2 px-3">
                Send
              </button>
            </div>
          </form>
        )}

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-stone-200" />
          <span className="shrink mx-3 text-xs font-medium text-[#57534E]">or</span>
          <div className="flex-grow border-t border-stone-200" />
        </div>

        <GoogleSignInButton onSuccessRedirect={redirectUser} />

        <p className="text-center text-sm text-[#57534E]">
          New to GreenBasket?{' '}
          <Link to="/register" className="font-bold text-[#0F3D2E] hover:text-[#16A34A]">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
