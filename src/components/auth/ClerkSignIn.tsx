import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SignIn, useAuth } from '@clerk/clerk-react';
import { authApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { clerkSignOut } from '@/lib/clerk';
import { Spinner } from '@/components/ui/Spinner';

/**
 * Connexion par Clerk (formulaire pret a l'emploi, mot de passe oublie, double authentification, etc.).
 * Une fois la session Clerk ouverte, son jeton est echange contre les jetons de l'application : le
 * reste de l'interface (droits, WebSocket, notifications) fonctionne comme apres une connexion classique.
 */
export function ClerkSignIn() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [exchanging, setExchanging] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || started.current) return;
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
  }, [isLoaded, isSignedIn, getToken, login, navigate, t]);

  return (
    <div className="mt-6 space-y-4">
      {exchanging ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500 dark:text-slate-400">
          <Spinner />
          {t('auth.clerkConnecting')}
        </div>
      ) : (
        <SignIn
          routing="hash"
          appearance={{
            variables: { colorPrimary: '#1E5EFF' },
            elements: {
              rootBox: 'w-full',
              cardBox: 'w-full shadow-none',
              card: 'w-full shadow-none border border-surface-border bg-transparent p-4',
            },
          }}
        />
      )}
      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </div>
      )}
    </div>
  );
}
