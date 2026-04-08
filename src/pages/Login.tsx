import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useAuth, type UserRole } from "@/context/AuthContext";
import { apiAuth } from "@/lib/api";
import { GoogleLogin } from "@react-oauth/google";
import type { CredentialResponse } from "@react-oauth/google";

const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const ADMIN_EMAIL = "ahamedirfan094@gmail.com";
const ADMIN_PASSWORD = "irfan163";

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "";

function decodeJwtPayload(token: string): { email?: string } {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return {};
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as { email?: string };
  } catch {
    return {};
  }
}

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailError(null);
    setPasswordError(null);

    let hasError = false;
    if (!emailRegex.test(email)) {
      setEmailError("Please enter a valid email address.");
      hasError = true;
    }
    if (!password || password.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      hasError = true;
    }

    if (hasError) return;

    setSubmitting(true);
    try {
      const { user, token } = await apiAuth.login(email, password);
      const userRole = (user.role || "user") as UserRole;
      login(email, userRole, token);
      const defaultTarget = userRole === "admin" ? "/planners-space" : "/dashboard";
      const redirectTo =
        (location.state as { from?: Location })?.from?.pathname ?? defaultTarget;
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    console.log("Google login response received");
    setSubmitting(true);
    try {
      const credential = credentialResponse.credential;
      if (!credential) {
        console.error("No credential in response");
        setEmailError("Google sign-in failed: No credential received");
        setSubmitting(false);
        return;
      }
      
      const payload = decodeJwtPayload(credential);
      console.log("Decoded JWT payload:", payload);
      
      const googleEmail = payload.email;
      if (!googleEmail) {
        console.error("No email in credential");
        setEmailError("Google sign-in failed: No email in credential");
        setSubmitting(false);
        return;
      }

      console.log("Sending to backend for user:", googleEmail);
      const { user, token } = await apiAuth.google(googleEmail);
      
      console.log("Backend response:", { user, token: token ? "received" : "missing" });
      const userRole = (user.role || "user") as UserRole;
      login(googleEmail, userRole, token);
      const defaultTarget = userRole === "admin" ? "/planners-space" : "/dashboard";
      const redirectTo =
        (location.state as { from?: Location })?.from?.pathname ?? defaultTarget;
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error("Google sign-in backend error:", errorMsg);
      setEmailError(`Google sign-in failed: ${errorMsg}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleError = () => {
    console.error("Google OAuth error - check Google Cloud Console configuration");
    console.info("Expected origin: http://localhost:8080");
    console.info("Check Google Cloud Console > APIs & Credentials > OAuth 2.0 Client IDs");
    setEmailError("Google sign-in failed. Check browser console for details.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Plane className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              TravelMate
            </span>
          </div>
          <CardTitle className="text-2xl">Trip Planner Login</CardTitle>
          <CardDescription>Sign in to access your planners space</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {emailError && <p className="text-xs text-red-600">{emailError}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              {passwordError && <p className="text-xs text-red-600">{passwordError}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? "Logging in..." : "Login"}
            </Button>

            {googleClientId && (
              <>
                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">or</span>
                  </div>
                </div>
                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    useOneTap={false}
                    theme="filled_black"
                    size="large"
                    text="continue_with"
                    shape="rectangular"
                  />
                </div>
              </>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;
