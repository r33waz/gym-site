import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getTextByLanguage } from "@/i18n/i18n";

import AuthShell from "../components/AuthShell";
import { useResendVerification } from "../service";

export default function CheckEmailPage() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const routeEmail = (location.state as { email?: unknown } | null)?.email;
  const signupEmail =
    navigationType !== "POP" && typeof routeEmail === "string"
      ? routeEmail
      : "";
  const [email, setEmail] = useState(signupEmail);
  const { mutate: resendVerification, isPending, isSuccess, reset } =
    useResendVerification();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    resendVerification({ email: email.trim() });
  };

  return (
    <AuthShell
      heading={getTextByLanguage(
        "One last step to get started",
        "सुरु गर्न अब अन्तिम चरण",
      )}
      description={getTextByLanguage(
        "Verify your email address to activate your gym account.",
        "आफ्नो जिम खाता सक्रिय गर्न इमेल ठेगाना प्रमाणित गर्नुहोस्।",
      )}
      title={getTextByLanguage("Check your email", "आफ्नो इमेल जाँच गर्नुहोस्")}
      subtitle={getTextByLanguage(
        "We sent you a verification link. Open it to finish creating your account.",
        "हामीले तपाईंलाई प्रमाणीकरण लिङ्क पठाएका छौं। खाता सिर्जना पूरा गर्न त्यो खोल्नुहोस्।",
      )}
      footer={
        <>
          {getTextByLanguage("Already verified?", "पहिले नै प्रमाणित गर्नुभयो?")}{" "}
          <Link
            to="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {getTextByLanguage("Log in", "लगइन गर्नुहोस्")}
          </Link>
        </>
      }
    >
      <div className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-8 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <MailCheck className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          {signupEmail
            ? getTextByLanguage(
                "A verification email was sent to",
                "प्रमाणीकरण इमेल पठाइएको ठेगाना:",
              )
            : getTextByLanguage(
                "Enter your email address and we'll send you a new verification link.",
                "आफ्नो इमेल ठेगाना लेख्नुहोस् र हामी नयाँ प्रमाणीकरण लिङ्क पठाउनेछौं।",
              )}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 w-full space-y-3">
          {signupEmail ? (
            <p className="break-all text-sm font-medium text-foreground">
              {signupEmail}
            </p>
          ) : (
            <Input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-label={getTextByLanguage("Email address", "इमेल ठेगाना")}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                reset();
              }}
              required
            />
          )}

          <Button
            type="submit"
            className="w-full"
            loading={isPending}
            disabled={!email.trim()}
          >
            {getTextByLanguage("Resend Email", "इमेल फेरि पठाउनुहोस्")}
          </Button>

          {isSuccess && (
            <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">
              {getTextByLanguage(
                "If an account exists for this email, a verification link has been sent.",
                "यो इमेलसँग खाता भएमा प्रमाणीकरण लिङ्क पठाइएको छ।",
              )}
            </p>
          )}
        </form>
      </div>
    </AuthShell>
  );
}
