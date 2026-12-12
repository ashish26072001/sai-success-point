import { useState } from "react";
import AuthPage from "./components/AuthPage.jsx";
import LandingPage from "./components/LandingPage.jsx";
import PdfDashboard from "./components/PdfDashboard.jsx";
import { PDF_UPLOAD_ADMIN_EMAIL } from "./api.js";

const TOKEN_KEY = "ssp_access_token";
const USER_KEY = "ssp_user";

const readStoredSession = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    return token && user ? { token, user } : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState(readStoredSession);
  const [page, setPage] = useState(() => (readStoredSession() ? "dashboard" : "home"));
  const [authMode, setAuthMode] = useState("signin");
  const [signupClass, setSignupClass] = useState("");

  const openAuth = (mode, className = "") => {
    if (session) {
      setPage("dashboard");
      return;
    }
    setAuthMode(mode);
    setSignupClass(mode === "signup" ? className : "");
    setPage("auth");
  };

  const handleAuth = (result) => {
    const nextSession = { token: result.token, user: result.user };
    localStorage.setItem(TOKEN_KEY, result.token);
    localStorage.setItem(USER_KEY, JSON.stringify(result.user));
    setSession(nextSession);
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setSession(null);
    setAuthMode("signin");
    setPage("home");
  };

  if (session && page === "dashboard") {
    return (
      <PdfDashboard
        token={session.token}
        user={session.user}
        isAdmin={session.user.emailId?.toLowerCase() === PDF_UPLOAD_ADMIN_EMAIL}
        onLogout={handleLogout}
        onHome={() => setPage("home")}
      />
    );
  }

  if (page === "auth") {
    return (
      <AuthPage
        mode={authMode}
        setMode={setAuthMode}
        initialClass={signupClass}
        onAuth={handleAuth}
        onBack={() => setPage("home")}
      />
    );
  }

  return (
    <LandingPage
      user={session?.user}
      onDashboard={() => session && setPage("dashboard")}
      onSignIn={() => openAuth("signin")}
      onSignUp={(className) => openAuth("signup", className)}
    />
  );
}
