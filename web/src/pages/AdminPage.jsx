import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../utils/api";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";

/**
 * Admin surface (`#/admin`). The backend is the source of truth for access:
 * this page only decides what to render based on the session it returns.
 */
export default function AdminPage() {
  const [session, setSession] = useState({ loading: true, user: null });

  useEffect(() => {
    let active = true;
    api
      .session()
      .then((body) => {
        if (active) setSession({ loading: false, user: body?.user ?? null });
      })
      .catch(() => {
        if (active) setSession({ loading: false, user: null });
      });
    return () => {
      active = false;
    };
  }, []);

  if (session.loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-shell px-4">
        <div className="shell grid place-items-center gap-4 py-24 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-coral-deep" aria-hidden="true" />
          <p className="text-[14px] text-ink-soft" role="status" aria-live="polite">
            Memuat dashboard…
          </p>
        </div>
      </div>
    );
  }

  if (!session.user || session.user.role !== "admin") {
    return <AdminLogin onSignedIn={(user) => setSession({ loading: false, user })} />;
  }

  return <AdminDashboard user={session.user} onSignedOut={() => setSession({ loading: false, user: null })} />;
}
