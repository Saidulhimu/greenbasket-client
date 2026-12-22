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
  Upload,
  User,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import { compressImageFile } from '../../utils/imageUpload';
import GoogleSignInButton from '../../components/auth/GoogleSignInButton';
import BrandLogo from '../../components/common/BrandLogo';
import { ButtonSpinner, LoadingScreen } from '../../components/common/LoadingScreen';

export default function RegisterPage() {
  const { register, getDashboardPath } = useAuth();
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
  const [redirectMessage, setRedirectMessage] = useState('Redirecting to Login page...');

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

  const redirectToLogin = (registeredEmail) => {
    setRedirectMessage('Account created! Taking you to the Login page...');
    setRedirecting(true);
    setTimeout(() => {
      navigate('/login', { replace: true, state: { registeredEmail } });
    }, 550);
  };

  const redirectGoogleUserToDashboard = (loggedUser) => {
    setRedirectMessage('Signing you in and opening your dashboard...');
    setRedirecting(true);
    setTimeout(() => {
      navigate(getDashboardPath(loggedUser?.role), { replace: true });
    }, 550);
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
      const submittedEmail = form.email.trim();
      await register({
        name: form.name.trim(),
        email: submittedEmail,
        photoURL: form.photoURL.trim(),
        password: form.password,
        role: form.role,
        storeName: form.role === 'manager' ? form.storeName.trim() : undefined,
      });
      toast.success('Registration successful! Please sign in to continue.');
      redirectToLogin(submittedEmail);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (redirecting) {
    return <LoadingScreen message={redirectMessage} />;
  }

  return (
    <div className="gb-container py-10 sm:py-14 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-warm-card border border-sand-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="text-center space-y-1.5">
          <div className="flex justify-center mb-2">
            <BrandLogo size="sm" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-olive">
            Join the Marketplace
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-earthy">
            Create Your Account
          </h1>
          <p className="text-sm text-muted">
            Register as a Normal User to shop or as a Store Manager to manage your grocery store.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-ink mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Saidul Islam"
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-ink mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="you@example.com"
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="reg-photo" className="block text-xs font-semibold text-ink mb-1.5">
              Photo URL (or Upload from Device)
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <ImageIcon className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-photo"
                  type="text"
                  value={form.photoURL.startsWith('data:image/') ? '' : form.photoURL}
                  onChange={(e) => handleChange('photoURL', e.target.value)}
                  placeholder={
                    form.photoURL.startsWith('data:image/')
                      ? 'Uploaded image attached (or paste URL)'
                      : 'https://example.com/avatar.jpg'
                  }
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
              <label className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-sand-border bg-cream hover:bg-beige/70 text-xs font-semibold text-earthy cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-olive" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (!file) return;
                    try {
                      const compressed = await compressImageFile(file, { maxSize: 380 });
                      handleChange('photoURL', compressed);
                      toast.success('Photo uploaded!');
                    } catch (err) {
                      toast.error(err?.message || 'Could not process image.');
                    }
                  }}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1.5">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleChange('role', 'customer')}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  form.role === 'customer'
                    ? 'bg-beige/75 border-earthy text-earthy'
                    : 'bg-cream border-sand-border text-muted'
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
                    ? 'bg-beige/75 border-earthy text-earthy'
                    : 'bg-cream border-sand-border text-muted'
                }`}
              >
                <p className="text-sm font-bold">Store Manager</p>
                <p className="text-[11px] mt-0.5">Manage store & products</p>
              </button>
            </div>
          </div>

          {form.role === 'manager' && (
            <div>
              <label htmlFor="reg-store" className="block text-xs font-semibold text-ink mb-1.5">
                Grocery Store Name
              </label>
              <div className="relative">
                <Store className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-store"
                  type="text"
                  required
                  value={form.storeName}
                  onChange={(e) => handleChange('storeName', e.target.value)}
                  placeholder="e.g., Banani Fresh Mart"
                  className="gb-input pl-10 pr-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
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
                className={`gb-input pl-10 pr-10 py-2.5 text-sm ${
                  touchedPassword && !isPasswordValid ? 'border-red-500' : ''
                }`}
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

            {/* Inline Password Validation Rules */}
            <div className="mt-2.5 p-3 rounded-xl bg-cream border border-sand-border space-y-1.5 text-xs">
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
          <div className="flex-grow border-t border-sand-border" />
          <span className="shrink mx-3 text-xs font-medium text-muted">or</span>
          <div className="flex-grow border-t border-sand-border" />
        </div>

        <GoogleSignInButton roleHint={form.role} onSuccessRedirect={redirectGoogleUserToDashboard} />

        <p className="text-center text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-earthy hover:text-burnt">
            Login here
          </Link>
        </p>
      </motion.div>
    </div>
  );
}

function ValidationItem({ passed, label }) {
  return (
    <div className={`flex items-center gap-2 ${passed ? 'text-olive font-medium' : 'text-muted'}`}>
      {passed ? (
        <Check className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <X className="w-3.5 h-3.5 shrink-0 text-muted/60" />
      )}
      <span>{label}</span>
    </div>
  );
}
