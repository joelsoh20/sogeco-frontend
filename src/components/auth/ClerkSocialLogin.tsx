import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@clerk/react';
import { useSignIn } from '@clerk/react/legacy';
import { authApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { clerkSignOut } from '@/lib/clerk';
import { Spinner } from '@/components/ui/Spinner';

type Strategy = 'oauth_google' | 'oauth_apple' | 'oauth_microsoft';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden className="fill-slate-900 dark:fill-white">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
      <rect x="2" y="2" width="9.5" height="9.5" fill="#F25022" />
      <rect x="12.5" y="2" width="9.5" height="9.5" fill="#7FBA00" />
      <rect x="2" y="12.5" width="9.5" height="9.5" fill="#00A4EF" />
      <rect x="12.5" y="12.5" width="9.5" height="9.5" fill="#FFB900" />
    </svg>
  );
}

const PROVIDERS: { strategy: Strategy; label: string; icon: JSX.Element }[] = [
  { strategy: 'oauth_google', label: 'Google', icon: <GoogleIcon /> },
  { strategy: 'oauth_apple', label: 'Apple', icon: <AppleIcon /> },
  { strategy: 'oauth_microsoft', label: 'Microsoft', icon: <MicrosoftIcon /> },
];

/**
 * Connexion par Google, Apple ou Microsoft, via Clerk.
 *
 * Le clic envoie vers le fournisseur, puis revient sur /sso-callback (gere par
 * Clerk) et enfin sur la page de connexion. Une fois la session Clerk ouverte,
 * son jeton est echange contre les jetons de l'application : le reste de
 * l'interface (droits, WebSocket, notifications) fonctionne comme apres une
 * connexion classique. Le compte doit deja exister dans SOGECO.
 */
export function ClerkSocialLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const { isLoaded: authLoaded, isSignedIn, getToken } = useAuth();
  const { isLoaded: signInLoaded, signIn } = useSignIn();
  const [error, setError] = useState<string | null>(null);
  const [exchanging, setExchanging] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!authLoaded || !isSignedIn || started.current) return;
    started.current = true;
    setExchanging(true);
    (async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error(t('auth.clerkNoToken'));
        login(await authApi.clerk(token));
        navigate('/');
      } catch (e) {
        // Compte Clerk sans compte SOGECO (ou suspendu) : on ferme la session Clerk pour permettre un autre essai.
        setError(errorMessage(e));
        clerkSignOut();
        started.current = false;
        setExchanging(false);
      }
    })();
  }, [authLoaded, isSignedIn, getToken, login, navigate, t]);

  const start = async (strategy: Strategy) => {
    if (!signInLoaded || !signIn) return;
    setError(null);
    try {
      await signIn.authenticateWithRedirect({
        strategy,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/connexion',
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : t('auth.socialError'));
    }
  };

  if (exchanging) {
    return (
      <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500 dark:text-slate-400">
        <Spinner />
        {t('auth.clerkConnecting')}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {PROVIDERS.map((p) => (
          <button
            key={p.strategy}
            type="button"
            disabled={!signInLoaded}
            onClick={() => start(p.strategy)}
            aria-label={t('auth.signInWith', { provider: p.label })}
            title={p.label}
            className="flex h-14 items-center md:h-12 justify-center rounded-2xl border border-white/80 bg-white/70 shadow-[0_8px_20px_rgba(30,60,140,0.10)] backdrop-blur transition hover:-translate-y-0.5 hover:bg-white disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
          >
            {p.icon}
          </button>
        ))}
      </div>
      {error && (
        <div className="mt-4 rounded-2xl bg-red-50/90 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
