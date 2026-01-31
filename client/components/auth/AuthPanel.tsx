import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Eye, EyeOff, Lock, Mail, ShieldCheck, Smartphone } from "lucide-react";

type AuthView = "login" | "mfa" | "forgot" | "reset";

interface LoginResponse {
  access_token?: string;
  expires_in?: number;
  expires_at?: string;
  mfa_required?: boolean;
  mfa_token?: string;
  detail?: string;
}

export default function AuthPanel({ showHeader = true }: { showHeader?: boolean }) {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [view, setView] = useState<AuthView>("login");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const [loginForm, setLoginForm] = useState({ email: "", password: "", remember: true });
  const [pendingMfa, setPendingMfa] = useState<{ token: string; remember: boolean } | null>(null);
  const [mfaCode, setMfaCode] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetForm, setResetForm] = useState({ token: "", password: "", confirm: "" });

  const clearMessage = () => setMessage(null);

  const storeSession = (accessToken: string, expiresIn?: number, expiresAt?: string) => {
    const ttlMs = expiresAt ? Math.max(0, new Date(expiresAt).getTime() - Date.now()) : (expiresIn ?? 3600) * 1000;
    const expirationIso = new Date(Date.now() + ttlMs).toISOString();
    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("token_expiration", expirationIso);
  };

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessage();

    if (!loginForm.email || !loginForm.password) {
      setMessage({ type: "error", text: "Email and password are required." });
      return;
    }

    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("username", loginForm.email.trim());
      params.append("password", loginForm.password);
      params.append("grant_type", "password");

      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });

      const data: LoginResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.detail || "Authentication failed. Check credentials.");
      }

      if (data.mfa_required && data.mfa_token) {
        setPendingMfa({ token: data.mfa_token, remember: loginForm.remember });
        setView("mfa");
        setMessage({
          type: "success",
          text: "Enter the 6-digit code from your authenticator app to continue.",
        });
        return;
      }

      if (!data.access_token) {
        throw new Error("Server did not return an access token.");
      }

      storeSession(data.access_token, data.expires_in, data.expires_at);
      toast({ title: "Welcome back", description: "Authenticated successfully." });
      navigate("/dashboard");
    } catch (error) {
      const text =
        error instanceof Error
          ? error.message.includes("Failed to fetch")
            ? "Cannot reach authentication service. Ensure the FastAPI backend is running."
            : error.message
          : "Unable to authenticate. Please try again.";
      setMessage({ type: "error", text });
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessage();

    if (!pendingMfa?.token) {
      setMessage({ type: "error", text: "MFA session expired. Please sign in again." });
      setView("login");
      return;
    }
    if (!mfaCode.trim()) {
      setMessage({ type: "error", text: "Enter the 6-digit code from your authenticator." });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth/mfa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: mfaCode.trim(), mfa_token: pendingMfa.token }),
      });

      const data: LoginResponse = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data?.detail || "Incorrect MFA code.");
      }

      if (!data.access_token) {
        throw new Error("MFA approved but no token issued.");
      }

      storeSession(data.access_token, data.expires_in, data.expires_at);
      toast({ title: "MFA Verified", description: "Session secured with multi-factor authentication." });
      navigate("/dashboard");
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to verify MFA code at the moment.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessage();

    if (!forgotEmail.trim()) {
      setMessage({ type: "error", text: "Enter your corporate email address." });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.detail || "Unable to start password reset.");
      }

      setMessage({
        type: "success",
        text: "If the account exists, a reset link has been emailed via the FastAPI service.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to process password reset request.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    clearMessage();

    if (!resetForm.token.trim() || !resetForm.password || !resetForm.confirm) {
      setMessage({ type: "error", text: "Token and both password fields are mandatory." });
      return;
    }
    if (resetForm.password !== resetForm.confirm) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }
    if (resetForm.password.length < 10) {
      setMessage({ type: "error", text: "Password must be at least 10 characters." });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: resetForm.token.trim(), password: resetForm.password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data?.detail || "Reset link invalid or expired.");
      }

      setMessage({ type: "success", text: "Password updated. You can sign in with your new credentials." });
      setView("login");
      setResetForm({ token: "", password: "", confirm: "" });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to reset password.",
      });
    } finally {
      setLoading(false);
    }
  };

  const renderNotice = () =>
    message && (
      <div
        className={`p-3 rounded-lg border text-sm ${
          message.type === "error"
            ? "border-destructive/30 bg-destructive/10 text-destructive"
            : "border-emerald-300 bg-emerald-50 text-emerald-800"
        }`}
      >
        {message.text}
      </div>
    );

  return (
    <div className="rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
      {showHeader && (
        <div className="bg-gradient-to-r from-primary via-primary/90 to-accent px-6 py-5 text-primary-foreground flex items-center gap-3">
          <ShieldCheck className="h-7 w-7" />
          <div>
            <p className="text-sm uppercase tracking-wide opacity-80">Authentication</p>
            <h3 className="text-xl font-semibold">Secure Access Control</h3>
          </div>
        </div>
      )}

      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-lg font-semibold text-foreground">
              {view === "login"
                ? "Sign in to WarehouseOS"
                : view === "mfa"
                  ? "Multi-factor Verification"
                  : view === "forgot"
                    ? "Forgot Password"
                    : "Reset Password"}
            </h4>
            <p className="text-sm text-muted-foreground">
              {view === "login"
                ? "Use your corporate credentials. MFA will be requested when required."
                : view === "mfa"
                  ? "Enter the one-time passcode from your authenticator or SMS device."
                  : view === "forgot"
                    ? "We’ll email reset instructions via the FastAPI notification service."
                    : "Paste the token from the reset email to create a new password."}
            </p>
          </div>
          {view !== "login" && (
            <button
              type="button"
              onClick={() => {
                clearMessage();
                setView("login");
              }}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Back to sign in
            </button>
          )}
        </div>

        {renderNotice()}

        {view === "login" && (
          <form className="space-y-5" onSubmit={handleLogin}>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => {
                    clearMessage();
                    setLoginForm((prev) => ({ ...prev, email: e.target.value }));
                  }}
                  placeholder="admin@warehouse.com"
                  className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={loginForm.password}
                  onChange={(e) => {
                    clearMessage();
                    setLoginForm((prev) => ({ ...prev, password: e.target.value }));
                  }}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-input bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-3 text-muted-foreground"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={loginForm.remember}
                  onChange={(e) => setLoginForm((prev) => ({ ...prev, remember: e.target.checked }))}
                  className="rounded border-input"
                />
                Remember this device
              </label>
              <button
                type="button"
                onClick={() => {
                  clearMessage();
                  setForgotEmail(loginForm.email);
                  setView("forgot");
                }}
                className="text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" disabled={loading} className="w-full h-11 text-base">
              {loading ? "Authenticating…" : "Sign in"}
            </Button>

            <div className="rounded-lg border border-border bg-secondary/30 p-3 text-xs text-muted-foreground">
              <p className="font-semibold text-foreground flex items-center gap-2">
                <Smartphone className="h-4 w-4" /> Optional MFA
              </p>
              <p>
                Enrolled accounts will be prompted for a one-time passcode after password verification.
              </p>
            </div>
          </form>
        )}

        {view === "mfa" && (
          <form className="space-y-4" onSubmit={handleMfaSubmit}>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">6-digit code</label>
              <input
                type="text"
                value={mfaCode}
                onChange={(e) => {
                  clearMessage();
                  setMfaCode(e.target.value);
                }}
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5 text-center tracking-widest text-lg"
                disabled={loading}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Verifying…" : "Verify code"}
            </Button>
          </form>
        )}

        {view === "forgot" && (
          <form className="space-y-4" onSubmit={handleForgotPassword}>
            <div>
              <label className="text-sm font-medium text-foreground mb-1 block">Corporate email</label>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => {
                  clearMessage();
                  setForgotEmail(e.target.value);
                }}
                placeholder="security@warehouse.com"
                className="w-full rounded-lg border border-input bg-background px-3 py-2.5"
                disabled={loading}
              />
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Sending…" : "Send reset link"}
            </Button>
            <button
              type="button"
              onClick={() => setView("reset")}
              className="w-full text-xs text-primary hover:underline"
            >
              Already have a reset token? Reset password
            </button>
          </form>
        )}

        {view === "reset" && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <div className="grid gap-3">
              <label className="text-sm font-medium text-foreground">
                Reset token
                <input
                  type="text"
                  value={resetForm.token}
                  onChange={(e) => {
                    clearMessage();
                    setResetForm((prev) => ({ ...prev, token: e.target.value }));
                  }}
                  placeholder="Paste token from email"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                  disabled={loading}
                />
              </label>
              <label className="text-sm font-medium text-foreground">
                New password
                <input
                  type="password"
                  value={resetForm.password}
                  onChange={(e) => {
                    clearMessage();
                    setResetForm((prev) => ({ ...prev, password: e.target.value }));
                  }}
                  placeholder="Minimum 10 characters"
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                  disabled={loading}
                />
              </label>
              <label className="text-sm font-medium text-foreground">
                Confirm password
                <input
                  type="password"
                  value={resetForm.confirm}
                  onChange={(e) => {
                    clearMessage();
                    setResetForm((prev) => ({ ...prev, confirm: e.target.value }));
                  }}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                  disabled={loading}
                />
              </label>
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Updating…" : "Update password"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
