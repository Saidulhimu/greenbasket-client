import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Check,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Mail,
  Store,
  User,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import { ButtonSpinner, LoadingScreen } from '../../components/common/LoadingScreen';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    photoURL: '',
    password: '',
    role: 'customer',
    storeName: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  const passwordRules = useMemo(() => {
    const val = form.password;
    return {
      hasUpper: /[A-Z]/.test(val),
      hasLower: /[a-z]/.test(val),
      minLength: val.length >= 6,
    };
  }, [form.password]);

  const isPasswordValid =
    passwordRules.hasUpper && passwordRules.hasLower && passwordRules.minLength;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const redirectToHome = () => {
    setRedirecting(true);
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 650);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouchedPassword(true);

    if (!isPasswordValid) {
      toast.error('Please fulfill all password requirements before registering.');
      return;
    }

    if (form.role === 'manager' && !form.storeName.trim()) {
      toast.error('Please enter your Store Name to register as a Store Manager.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        photoURL: form.photoURL.trim(),
        password: form.password,
        role: form.role,
        storeName: form.role === 'manager' ? form.storeName.trim() : undefined,
      });
      toast.success(`Welcome to GreenBasket, ${createdUser?.name || form.name.trim()}!`);
      redirectToHome();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (redirecting) {
    return <LoadingScreen message="Setting up your account and taking you home..." />;
  }

  return (
    <div className="gb-container py-10 sm:py-14 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="text-center space-y-1.5">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#16A34A]">
            Join the Marketplace
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0F3D2E]">
            Create Your Account
          </h1>
          <p className="text-sm text-[#57534E]">
            Register as a Normal User to shop or as a Store Manager to manage your grocery store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Saidul Islam"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="reg-photo" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Photo URL
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-photo"
                type="url"
                value={form.photoURL}
                onChange={(e) => handleChange('photoURL', e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleChange('role', 'customer')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  form.role === 'customer'
                    ? 'bg-emerald-50 border-[#0F3D2E] text-[#0F3D2E]'
                    : 'bg-[#FAF9F6] border-stone-200 text-[#57534E]'
                }`}
              >
                <p className="text-sm font-bold">Normal User</p>
                <p className="text-[11px] mt-0.5">Browse & order groceries</p>
              </button>
              <button
                type="button"
                onClick={() => handleChange('role', 'manager')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  form.role === 'manager'
                    ? 'bg-emerald-50 border-[#0F3D2E] text-[#0F3D2E]'
                    : 'bg-[#FAF9F6] border-stone-200 text-[#57534E]'
                }`}
              >
                <p className="text-sm font-bold">Store Manager</p>
                <p className="text-[11px] mt-0.5">Manage store & products</p>
              </button>
            </div>
          </div>

          {form.role === 'manager' && (
            <div>
              <label htmlFor="reg-store" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
                Grocery Store Name
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-store"
                  type="text"
                  required
                  value={form.storeName}
                  onChange={(e) => handleChange('storeName', e.target.value)}
                  placeholder="e.g., Banani Fresh Mart"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-sm focus:outline-none focus:border-[#0F3D2E]"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-[#1C1917] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => {
                  setTouchedPassword(true);
                  handleChange('password', e.target.value);
                }}
                placeholder="Create a strong password"
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FAF9F6] border text-sm focus:outline-none ${
                  touchedPassword && !isPasswordValid
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-stone-200 focus:border-[#0F3D2E]'
                }`}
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

            {/* Inline Password Validation Rules */}
            <div className="mt-2.5 p-3 rounded-xl bg-[#FAF9F6] border border-stone-200 space-y-1.5 text-xs">
              <ValidationItem passed={passwordRules.hasUpper} label="At least one uppercase letter (A-Z)" />
              <ValidationItem passed={passwordRules.hasLower} label="At least one lowercase letter (a-z)" />
              <ValidationItem passed={passwordRules.minLength} label="At least 6 characters long" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || (touchedPassword && !isPasswordValid)}
            className="gb-btn-primary w-full"
          >
            {submitting ? (
              <>
                <ButtonSpinner />
                Creating Account...
              </>
            ) : (
              'Register'
            )}
          </button>
        </form>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-stone-200" />
          <span className="shrink mx-3 text-xs font-medium text-[#57534E]">or</span>
          <div className="flex-grow border-t border-stone-200" />
        </div>

        <GoogleSignInButton roleHint={form.role} onSuccessRedirect={redirectToHome} />

        <p className="text-center text-sm text-[#57534E]">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-[#0F3D2E] hover:text-[#16A34A]">
            Login here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

function ValidationItem({ passed, label }) {
  return (
    <div className={`flex items-center gap-2 ${passed ? 'text-[#16A34A]' : 'text-[#57534E]'}`}>
      {passed ? <Check className="w-3.5 h-3.5 shrink-0" /> : <X className="w-3.5 h-3.5 shrink-0 text-stone-400" />}
      <span>{label}</span>
    </div>
  );
}
