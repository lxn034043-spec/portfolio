import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { apiUrl } from "../api";
import { useAuth } from "../authContext";

export default function AuthForm({ isSignUp = false }) {
  const { session, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const destination = location.state?.from || "/admin";
  const label = isSignUp ? "Sign Up" : "Sign In";

  if (session) return <Navigate to={destination} replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const fields = Object.fromEntries(new FormData(event.currentTarget));
      const response = await fetch(apiUrl(isSignUp ? "users" : "users/signin"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);

      if (isSignUp) {
        navigate("/signin", { replace: true, state: { registered: true, from: destination } });
      } else {
        signIn(result.token, result.data.id);
        navigate(destination, { replace: true });
      }
    } catch (error) {
      setError(error.message || "Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <h1>{label}</h1>
      {location.state?.registered && !isSignUp && (
        <p role="status">Account created. You can now sign in.</p>
      )}
      <form onSubmit={submit}>
        {isSignUp && (
          <>
            <label>First Name<input name="firstname" autoComplete="given-name" required /></label>
            <label>Last Name<input name="lastname" autoComplete="family-name" required /></label>
          </>
        )}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? 8 : undefined}
            required
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={pending}>{label}</button>
      </form>
      <p>
        <Link to={isSignUp ? "/signin" : "/signup"} state={{ from: destination }}>
          {isSignUp ? "Already have an account? Sign In" : "Create an account"}
        </Link>
      </p>
    </main>
  );
}
