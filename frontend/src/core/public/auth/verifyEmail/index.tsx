import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, MailWarning, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getTextByLanguage } from "@/i18n/i18n";

import AuthShell from "../components/AuthShell";
import { useVerifyEmail } from "../service";
import { publicRoutesPath } from "@/routes/route.list";
import { useAuth } from "@/context/AuthContext";

type Status = "missing" | "pending" | "success" | "error";

const STATUS_STYLES: Record<Status, string> = {
  pending: "bg-primary/10 text-primary",
  success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  error: "bg-destructive/10 text-destructive",
  missing: "bg-destructive/10 text-destructive",
};

export default function VerifyEmailPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const hasFired = useRef(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const {
    mutate: verifyMutation,
    isPending,
    isError,
    isSuccess,
  } = useVerifyEmail();

  useEffect(() => {
    if (!token || hasFired.current) return;
    hasFired.current = true;
    verifyMutation(token, {
      onSuccess() {
        redirectTimer.current = setTimeout(() => {
          if (isAuthenticated) {
            navigate("/dashboard", { replace: true });
          }
          navigate(publicRoutesPath.login);
        }, 1500);
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Don't navigate after the page has been left
  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const status: Status = !token
    ? "missing"
    : isSuccess
      ? "success"
      : isError
        ? "error"
        : "pending";

  const content = {
    pending: {
      title: getTextByLanguage(
        "Verifying your email…",
        "तपाईंको इमेल प्रमाणित गर्दै…",
      ),
      text: getTextByLanguage(
        "Please wait a moment.",
        "कृपया केही क्षण पर्खनुहोस्।",
      ),
      icon: <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />,
    },
    success: {
      title: getTextByLanguage("Email verified", "इमेल प्रमाणित भयो"),
      text: getTextByLanguage(
        "Your account is ready. Redirecting you now…",
        "तपाईंको खाता तयार छ। तपाईंलाई पठाइँदैछ…",
      ),
      icon: <CheckCircle2 className="h-7 w-7" aria-hidden="true" />,
    },
    error: {
      title: getTextByLanguage("Verification failed", "प्रमाणीकरण असफल भयो"),
      text: getTextByLanguage(
        "This link is invalid or has expired. You can request a new verification email.",
        "यो लिङ्क अमान्य छ वा म्याद सकिएको छ। तपाईं नयाँ प्रमाणीकरण इमेल माग्न सक्नुहुन्छ।",
      ),
      icon: <XCircle className="h-7 w-7" aria-hidden="true" />,
    },
    missing: {
      title: getTextByLanguage("Invalid link", "अमान्य लिङ्क"),
      text: getTextByLanguage(
        "The verification token is missing. Please use the link from your email.",
        "प्रमाणीकरण टोकन फेला परेन। कृपया इमेलमा आएको लिङ्क प्रयोग गर्नुहोस्।",
      ),
      icon: <MailWarning className="h-7 w-7" aria-hidden="true" />,
    },
  }[status];

  return (
    <AuthShell
      heading={getTextByLanguage("Almost there", "लगभग सकियो")}
      description={getTextByLanguage(
        "Confirming your email keeps your gym account secure and lets us send you receipts and alerts.",
        "इमेल पुष्टि गर्दा तपाईंको जिम खाता सुरक्षित रहन्छ र हामी तपाईंलाई रसिद तथा सूचना पठाउन सक्छौं।",
      )}
      title={getTextByLanguage("Email verification", "इमेल प्रमाणीकरण")}
      subtitle={getTextByLanguage(
        "We're confirming your email address.",
        "हामी तपाईंको इमेल ठेगाना पुष्टि गर्दैछौं।",
      )}
    >
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-10 text-center"
      >
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-full ${STATUS_STYLES[status]}`}
        >
          {content.icon}
        </span>
        <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
          {content.title}
        </h3>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
          {content.text}
        </p>

        {status === "success" && (
          <Button
            type="button"
            className="mt-6 w-full"
            onClick={() => {
              clearTimeout(redirectTimer.current);
              navigate("/dashboard", { replace: true });
            }}
          >
            {getTextByLanguage(
              "Continue to dashboard",
              "ड्यासबोर्डमा जानुहोस्",
            )}
          </Button>
        )}

        {(status === "error" || status === "missing") && (
          <Button
            type="button"
            className="mt-6 w-full"
            onClick={() => navigate(publicRoutesPath.checkEmail)}
          >
            {getTextByLanguage(
              "Request a new verification email",
              "नयाँ प्रमाणीकरण इमेल माग्नुहोस्",
            )}
          </Button>
        )}
      </div>
    </AuthShell>
  );
}
