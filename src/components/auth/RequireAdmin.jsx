import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { checkAdminAccess } from "../../lib/adminAuth";
import "./RequireAdmin.css";

export default function RequireAdmin() {
  const location = useLocation();
  const navigate = useNavigate();
  const [access, setAccess] = useState(supabase ? "checking" : "denied");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    if (!supabase) return;

    let active = true;

    const verifyAdmin = async () => {
      try {
        const { data: sessionData, error: sessionError } =
          await supabase.auth.getSession();
        if (sessionError) throw sessionError;
        if (!sessionData.session) {
          setAccess("denied");
          return;
        }

        const isAdmin = await checkAdminAccess();
        if (!isAdmin) {
          const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
          if (signOutError) throw signOutError;
          if (active) setAccess("denied");
          return;
        }

        if (active) setAccess("allowed");
      } catch (error) {
        console.error("Admin access verification failed:", error);
        if (active) setAccess("error");
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        if (active) setAccess("denied");
      } else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        if (active) setAccess("checking");
        window.setTimeout(() => {
          if (active) void verifyAdmin();
        }, 0);
      }
    });

    void verifyAdmin();
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  if (access === "checking") {
    return <p role="status">Checking administrator access...</p>;
  }

  if (access === "denied") {
    return (
      <Navigate
        to="/login"
        replace
        state={{ accessDenied: true, from: location.pathname }}
      />
    );
  }

  if (access === "error") {
    return (
      <p role="alert">
        Administrator access could not be verified. No management access was
        granted. Please contact the site owner.
      </p>
    );
  }

  const signOut = async () => {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Administrator sign-out failed:", error);
      setLogoutError("Sign-out could not be completed. Please try again.");
      setLoggingOut(false);
    }
  };

  return (
    <>
      <div className="admin-access-bar">
        {logoutError && <p role="alert">{logoutError}</p>}
        <button onClick={signOut} disabled={loggingOut}>
          {loggingOut ? "Signing out..." : "Sign out"}
        </button>
      </div>
      <Outlet />
    </>
  );
}
