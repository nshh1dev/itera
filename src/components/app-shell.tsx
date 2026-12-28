"use client";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { AccountMenu } from "./accounts/account-menu";
import { ShellFrame, type ShellUser } from "./shell-frame";

export type { ShellUser };

export function AppShell(props: { children: React.ReactNode; user: ShellUser | null; workspace?: boolean; header?: React.ReactNode }) {
  const { user } = props;
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);

  async function signOut() {
    setSigningOut(true); setLogoutError(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error();
      window.location.replace("/inicio");
    } catch { setLogoutError(true); }
    finally { setSigningOut(false); }
  }

  return <ShellFrame {...props} logoutError={logoutError}
    account={user && <AccountMenu user={user} signingOut={signingOut} onSignOut={signOut} />} />;
}
