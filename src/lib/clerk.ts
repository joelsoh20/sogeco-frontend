/** Cle publique de l'application Clerk (variable VITE_CLERK_PUBLISHABLE_KEY) ; absente : Clerk est desactive. */
export const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined;
export const clerkEnabled = Boolean(CLERK_PUBLISHABLE_KEY);

/** Ferme la session Clerk (si elle existe) : sans cela, la page de connexion reconnecterait aussitot l'utilisateur. */
export function clerkSignOut(): void {
  (window as unknown as { Clerk?: { signOut?: () => Promise<void> } }).Clerk?.signOut?.().catch(() => undefined);
}
