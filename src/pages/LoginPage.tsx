import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, Moon, Sun, User } from 'lucide-react';
import { authApi } from '@/api/endpoints';
import { errorMessage } from '@/api/client';
import { useAuthStore } from '@/store/authStore';
import { Spinner } from '@/components/ui/Spinner';
import { EASE_OUT } from '@/lib/motion';
import { clerkEnabled } from '@/lib/clerk';
import { useThemeStore } from '@/store/themeStore';
import { ClerkSocialLogin } from '@/components/auth/ClerkSocialLogin';

interface LoginForm {
  email: string;
  lastName: string;
  password: string;
  totpCode?: string;
}

type LoginMode = 'email' | 'name';

const BRAND_LETTERS = 'SOGECO SARL'.split('');
const SPLASH_HOLD_MS = 2400;

// Champs "en creux" : relief doux, fond translucide, coins tres arrondis.
const FIELD =
  'h-14 w-full rounded-2xl border border-white/80 bg-white/60 pl-12 pr-4 text-base text-slate-800 md:h-11 md:pl-11 md:text-sm ' +
  'shadow-[inset_0_2px_4px_rgba(30,60,140,0.10),0_6px_16px_rgba(30,60,140,0.07)] outline-none ' +
  'transition placeholder:text-slate-400 focus:border-accent/60 focus:ring-2 focus:ring-accent/30 ' +
  'dark:border-white/10 dark:bg-white/5 dark:text-slate-100 dark:placeholder:text-slate-500 ' +
  'dark:shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)]';
const FIELD_ICON =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500';
const ERROR_TEXT = 'mt-1.5 pl-2 text-xs text-red-600 dark:text-red-400';

/**
 * Ecran d'accueil de marque, joue une fois avant le formulaire — le logo
 * apparait puis "SOGECO SARL" s'ecrit lettre par lettre. Le formulaire
 * reste monte en dessous pendant toute la duree (voir LoginPage) : au
 * moment ou cet ecran s'efface, la page de connexion est deja prete,
 * sans flash ni decalage de mise en page.
 */
function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, SPLASH_HOLD_MS);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <motion.div
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-navy-900"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.75 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-white p-2.5 shadow-2xl"
      >
        <img src="/logo.jpeg" alt="SOGECO" className="h-full w-full object-contain" />
      </motion.div>

      <div className="flex text-2xl font-semibold tracking-[0.2em] text-white sm:text-3xl">
        {BRAND_LETTERS.map((char, i) => (
          <motion.span
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 + i * 0.055, duration: 0.35, ease: EASE_OUT }}
          >
            {char === ' ' ? ' ' : char}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
}

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [showIntro, setShowIntro] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsTotp, setNeedsTotp] = useState(false);
  // Nom et prenom privilegie sur l'email : c'est ce que les chauffeurs et
  // gestionnaires utilisent au quotidien, l'email restant une option de
  // secours (bascule disponible juste en dessous).
  const [mode, setMode] = useState<LoginMode>('name');
  const [showPassword, setShowPassword] = useState(false);
  const { theme, toggle: toggleTheme } = useThemeStore();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>();

  const onSubmit = async (values: LoginForm) => {
    setError(null);
    try {
      const credentials = mode === 'email'
        ? { email: values.email }
        : { lastName: values.lastName };
      const response = await authApi.login(credentials, values.password, values.totpCode);
      login(response);
      navigate('/');
    } catch (e) {
      const message = errorMessage(e);
      // Le backend n'est pas bilingue : ce message vient toujours du
      // serveur en francais, quelle que soit la langue choisie dans
      // l'interface. La detection ci-dessous compare donc un texte
      // francais fixe, jamais une cle traduite — c'est intentionnel,
      // pas un oubli de traduction.
      if (message.toLowerCase().includes('double authentification requis')) {
        setNeedsTotp(true);
        setError(t('auth.totpRequiredMessage'));
      } else {
        setError(message);
      }
    }
  };

  return (
    <>
      <AnimatePresence>
        {showIntro && <SplashScreen onDone={() => setShowIntro(false)} />}
      </AnimatePresence>

      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-[#EEF3FF] to-[#D9E4FA] px-5 py-8 md:px-6 md:py-5 dark:from-navy-900 dark:to-slate-950">
        {/* Formes decoratives */}
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border-[26px] border-accent/25 dark:border-accent/15" />
        <div aria-hidden className="pointer-events-none absolute -right-16 top-1/3 h-40 w-40 rounded-full bg-gradient-to-br from-white/80 to-accent/25 shadow-[0_20px_40px_rgba(30,94,255,0.15)] dark:from-white/10 dark:to-accent/20" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full border-[30px] border-accent/20 dark:border-accent/10" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-gradient-to-tr from-accent/20 to-white/60 dark:from-accent/15 dark:to-white/5" />

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={t('auth.toggleTheme')}
          className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 text-navy-900 shadow-[0_8px_20px_rgba(30,60,140,0.15)] backdrop-blur transition hover:bg-white dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/20"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative z-10 w-full max-w-sm">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl md:h-20 md:w-20 border border-white/80 bg-white/70 p-3.5 md:p-3 shadow-[0_18px_40px_rgba(30,60,140,0.18),inset_0_2px_6px_rgba(255,255,255,0.9)] backdrop-blur dark:border-white/10 dark:bg-white/10">
            <img src="/logo.jpeg" alt="SOGECO" className="h-full w-full rounded-xl object-contain" />
          </div>

          <h1 className="mt-8 text-center text-3xl font-bold md:mt-4 md:text-2xl tracking-tight text-navy-900 dark:text-white">
            {t('auth.welcomeBack')}
          </h1>
          <p className="mt-2 text-center text-sm tracking-wide md:mt-1 text-slate-500 dark:text-slate-400">
            {t('auth.loginSubtitle')}
          </p>

          <>
              <div className="mx-auto mt-7 flex w-fit md:mt-4 rounded-full bg-white/60 p-1 shadow-[inset_0_1px_3px_rgba(30,60,140,0.12)] dark:bg-white/5">
                {(['name', 'email'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`rounded-full px-5 py-2 text-xs font-medium md:px-4 md:py-1.5 transition-all ${
                      mode === m
                        ? 'bg-white text-accent shadow-[0_4px_10px_rgba(30,60,140,0.15)] dark:bg-accent/20'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {t(m === 'name' ? 'auth.modeName' : 'auth.modeEmail')}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-4 md:mt-4 md:space-y-3">
                {mode === 'email' ? (
                  <div>
                    <div className="relative">
                      <Mail size={18} className={FIELD_ICON} />
                      <input
                        id="email"
                        type="email"
                        autoComplete="username"
                        aria-label={t('auth.emailLabel')}
                        placeholder={t('auth.emailPlaceholder')}
                        className={FIELD}
                        {...register('email', { required: t('auth.emailRequired') })}
                      />
                    </div>
                    {errors.email && <p className={ERROR_TEXT}>{errors.email.message}</p>}
                  </div>
                ) : (
                  <div>
                    <div className="relative">
                      <User size={18} className={FIELD_ICON} />
                      <input
                        id="lastName"
                        autoComplete="family-name"
                        aria-label={t('auth.lastNameLabel')}
                        placeholder={t('auth.lastNameLabel')}
                        className={FIELD}
                        {...register('lastName', { required: t('auth.lastNameRequired') })}
                      />
                    </div>
                    {errors.lastName && <p className={ERROR_TEXT}>{errors.lastName.message}</p>}
                  </div>
                )}

                <div>
                  <div className="relative">
                    <Lock size={18} className={FIELD_ICON} />
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      aria-label={t('auth.passwordLabel')}
                      placeholder={t('auth.passwordLabel')}
                      className={`${FIELD} pr-12`}
                      {...register('password', { required: t('auth.passwordRequired') })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      className="absolute inset-y-0 right-0 flex items-center px-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.password && <p className={ERROR_TEXT}>{errors.password.message}</p>}
                </div>

                {needsTotp && (
                  <div>
                    <div className="relative">
                      <KeyRound size={18} className={FIELD_ICON} />
                      <input
                        id="totpCode"
                        inputMode="numeric"
                        maxLength={6}
                        aria-label={t('auth.totpLabel')}
                        placeholder="123456"
                        className={`${FIELD} tabular tracking-[0.3em]`}
                        {...register('totpCode')}
                      />
                    </div>
                    <p className="mt-1.5 pl-2 text-xs text-slate-500 dark:text-slate-400">{t('auth.totpHint')}</p>
                  </div>
                )}

                {error && (
                  <div className="rounded-2xl bg-red-50/90 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="relative flex h-14 w-full items-center justify-center rounded-full md:h-11 bg-gradient-to-b from-[#4B86FF] to-[#1E5EFF] text-base font-semibold text-white shadow-[0_12px_28px_rgba(30,94,255,0.45)] transition hover:brightness-110 active:scale-[0.99] disabled:opacity-70"
                >
                  {isSubmitting && <Spinner className="mr-2 text-white" />}
                  {t('auth.submit')}
                  {!isSubmitting && (
                    <span className="absolute right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
                      <ArrowRight size={18} />
                    </span>
                  )}
                </button>
              </form>

              {clerkEnabled && (
                <div className="mt-9 md:mt-5">
                  <div className="mb-5 flex md:mb-3 items-center gap-3 text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
                    <span className="h-px flex-1 bg-slate-300/70 dark:bg-white/10" />
                    {t('auth.orContinueWith')}
                    <span className="h-px flex-1 bg-slate-300/70 dark:bg-white/10" />
                  </div>
                  <ClerkSocialLogin />
                </div>
              )}
          </>

          <p className="mt-9 text-center text-xs text-slate-500 md:mt-5 dark:text-slate-400">
            {t('auth.forgotPassword')}
          </p>
        </div>
      </div>
    </>
  );
}
