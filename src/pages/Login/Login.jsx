import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { checkAdminAccess } from "../../lib/adminAuth";
import "./Login.css";

export default function Login() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!supabase) {
      setMessage("Administrator sign-in is not configured. Please contact the site owner.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        console.error("Administrator sign-in failed:", error.message);
        setMessage("Email or password is incorrect, or sign-in is unavailable.");
        return;
      }

      if (!data.user || !data.session) {
        setMessage("Sign-in did not create an administrator session.");
        return;
      }

      let isAdmin = false;
      let verificationError;
      try {
        isAdmin = await checkAdminAccess();
      } catch (error) {
        console.error("Administrator access verification failed:", error);
        verificationError = error;
      }

      if (verificationError || !isAdmin) {
        let signOutError;
        try {
          ({ error: signOutError } = await supabase.auth.signOut({ scope: "local" }));
        } catch (error) {
          signOutError = error;
        }
        if (signOutError) {
          console.error("Could not clear the unapproved session:", signOutError);
          setMessage(
            "Administrator access could not be confirmed and sign-out failed. Close this browser session and contact the site owner.",
          );
        } else {
          let failureMessage = "This account is not enabled for administrator access.";
          if (verificationError) {
            const missingDatabaseObject = ["PGRST202", "42P01"].includes(
              verificationError.code,
            );
            failureMessage = missingDatabaseObject
              ? "Supabase setup is incomplete: the admin database function or table is missing. The site owner must apply every SQL file in supabase/migrations/ to the configured Supabase project, in order, then retry."
              : "Administrator access could not be verified. Check the Supabase project setup and contact the site owner.";
          }
          setMessage(failureMessage);
        }
        return;
      }

      const requestedPath = location.state?.from;
      const destination =
        typeof requestedPath === "string" && requestedPath.startsWith("/admin")
          ? requestedPath
          : "/admin";
      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Administrator sign-in failed:", error);
      setMessage("Sign-in could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="login">
      <h1 className="login_title">Administrator Login</h1>

      {location.state?.accessDenied && (
        <p className="login_notice" role="alert">
          Administrator access is restricted to authorized members.
        </p>
      )}

      <form onSubmit={signIn} className="login_form">
        <label htmlFor="admin-email">Administrator email</label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <p>Only administrator accounts approved by the site owner can sign in.</p>
        {message && <p role="status">{message}</p>}
      </form>
    </section>
  );
}
