import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getErrorMessage } from '../../lib/api';
import { ButtonSpinner } from '../common/LoadingScreen';

let initializedClientId = null;
let activeCredentialHandler = null;

export default function GoogleSignInButton({ onSuccessRedirect, roleHint = 'customer' }) {
  const { googleLogin } = useAuth();
  const [loading, setLoading] = useState(false);
  const btnContainerRef = useRef(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  activeCredentialHandler = async (response) => {
    if (!response?.credential) return;
    setLoading(true);
    try {
      const user = await googleLogin({
        idToken: response.credential,
        role: roleHint,
      });
      toast.success(`Welcome, ${user.name}!`);
      onSuccessRedirect?.(user);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Google sign-in failed.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!clientId || clientId === 'your_google_oauth_client_id') return;

    const renderGsiButton = () => {
      if (!window.google?.accounts?.id || !btnContainerRef.current) return;

      if (initializedClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: (response) => activeCredentialHandler?.(response),
        });
        initializedClientId = clientId;
      }

      btnContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 340,
        shape: 'pill',
        text: 'continue_with',
      });
    };

    const scriptId = 'google-gsi-client';
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = renderGsiButton;
      document.body.appendChild(script);
    } else if (window.google?.accounts?.id) {
      renderGsiButton();
    } else {
      script.addEventListener('load', renderGsiButton, { once: true });
    }
  }, [clientId]);

  if (clientId && clientId !== 'your_google_oauth_client_id') {
    return (
      <div className="flex flex-col items-center">
        <div ref={btnContainerRef} className="min-h-[44px] flex items-center justify-center" />
        {loading && (
          <p className="text-xs text-[#57534E] mt-2 inline-flex items-center gap-1.5">
            <ButtonSpinner className="w-3.5 h-3.5" />
            Signing in with Google...
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        toast.error(
          'Set VITE_GOOGLE_CLIENT_ID in your .env file to activate Google Social Login.'
        )
      }
      className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 text-sm font-semibold text-[#1C1917] transition-colors cursor-pointer"
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
