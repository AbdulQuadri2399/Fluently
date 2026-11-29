"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { parseAuthHash } from "@/lib/auth/hash";
import { createClient } from "@/lib/supabase/client";
import { AuthCard } from "./AuthForms";
import { authCopy as c } from "./copy";

/**
 * Finishes a password-reset link in whatever browser it was opened in. The link's proof is in the
 * address after the "#"; this signs the person in with it, then sends them to choose a new password.
 */
export function FinishLink() {
  const router = useRouter();
  useEffect(() => {
    let live = true;
    (async () => {
      const found = parseAuthHash(window.location.hash);
      if (found.kind === "session" && found.type === "recovery") {
        const { error } = await createClient().auth.setSession({
          access_token: found.accessToken,
          refresh_token: found.refreshToken,
        });
        if (live) router.replace(error ? "/auth/expired?type=recovery" : "/reset/update");
        return;
      }
      if (live)
        router.replace(
          found.kind === "none" ? "/auth/expired?type=signup" : "/auth/expired?type=recovery",
        );
    })();
    return () => {
      live = false;
    };
  }, [router]);
  return (
    <AuthCard title={c.resetTitle}>
      <p role="status" className="text-body">
        {c.checkingLink}
      </p>
    </AuthCard>
  );
}
