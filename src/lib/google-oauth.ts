import { supabase } from "@/integrations/supabase/client";

/** Restrict sign-in return paths to this application's relative routes. */
export function safeAccountRedirect(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") ||
      value.includes("\\") || value.includes("\r") || value.includes("\n")) {
    return "/account";
  }
  return value;
}

/**
 * Standard Supabase Auth authorization-code flow; no Lovable OAuth broker.
 * Configure the Google provider and this site's return URLs in Supabase first.
 */
export async function getGoogleOAuthUrl(returnPath: string): Promise<string> {
  if (typeof window === "undefined") throw new Error("Connexion Google disponible dans le navigateur.");
  const path = safeAccountRedirect(returnPath);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: new URL(path, window.location.origin).toString(),
      skipBrowserRedirect: true,
    },
  });
  if (error) throw error;
  if (!data?.url) throw new Error("Le fournisseur Google ne permet pas la connexion pour le moment.");
  return data.url;
}
