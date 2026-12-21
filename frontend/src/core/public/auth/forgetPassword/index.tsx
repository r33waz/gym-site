import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/form/DynamicForm";
import type { FieldConfig } from "@/components/form/types";
import { getTextByLanguage } from "@/i18n/i18n";
import AuthShell from "../components/AuthShell";
import { forgetPasswordSchema } from "../schema";
import { formatCountdown } from "@/utils/date.utils";
import { useForgotPassword } from "../service";
import type { ForgotPasswordValues } from "../types";
import { useTranslation } from "react-i18next";

const RESEND_SECONDS = 60 * 5;

const BackToLogin = () => (
  <Link
    to="/login"
    className="inline-flex items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
  >
    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
    {getTextByLanguage("Back to log in", "लगइनमा फर्कनुहोस्")}
  </Link>
);

const ForgotPassword = () => {
  const { t } = useTranslation();

  const [sentTo, setSentTo] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const { mutate: forgotPassword, isPending } = useForgotPassword();

  const form = useForm<ForgotPasswordValues>({
    resolver: yupResolver(forgetPasswordSchema),
    mode: "onSubmit",
    defaultValues: { email: "" },
  });

  const config: FieldConfig<ForgotPasswordValues>[] = useMemo(
    () => [
      {
        name: "email",
        label: getTextByLanguage("Email address", "इमेल ठेगाना"),
        type: "text",
        placeholder: "you@example.com",
        colSpan: 1,
      },
    ],
    [t],
  );

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);


  const handleSubmit = (values: ForgotPasswordValues) => {
    forgotPassword(values, {
      onSuccess() {
        setSentTo(values?.email);
        setSecondsLeft(RESEND_SECONDS);
      }
    });
  };

  const heading = getTextByLanguage(
    "Locked out? It happens.",
    "लक आउट हुनुभयो? यस्तो हुन्छ।",
  );
  const description = getTextByLanguage(
    "We'll email you a secure link so you can set a new password and get back to your gym.",
    "हामी तपाईंलाई सुरक्षित लिङ्क इमेल गर्छौं, जसबाट नयाँ पासवर्ड सेट गरेर जिममा फर्कन सक्नुहुन्छ।",
  );

  if (sentTo) {
    return (
      <AuthShell
        heading={heading}
        description={description}
        title={getTextByLanguage(
          "Check your email",
          "आफ्नो इमेल जाँच गर्नुहोस्",
        )}
        subtitle={getTextByLanguage(
          "If an account exists for this email, we've sent a password reset link.",
          "यो इमेलमा खाता भएमा हामीले पासवर्ड रिसेट लिङ्क पठाएका छौं।",
        )}
        footer={<BackToLogin />}
      >
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center rounded-xl border border-border bg-card px-6 py-8 text-center"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs text-muted-foreground">
            {getTextByLanguage("Link sent to", "लिङ्क पठाइएको ठेगाना")}
          </p>
          <p className="mt-1 max-w-full truncate text-sm font-medium text-foreground">
            {sentTo}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            {getTextByLanguage(
              "The link expires soon, so use it as soon as you can. Check your spam folder if you can't see it.",
              "लिङ्कको म्याद छिट्टै सकिन्छ, त्यसैले चाँडो प्रयोग गर्नुहोस्। नदेखिए स्प्याम फोल्डर जाँच गर्नुहोस्।",
            )}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          className="mt-6 w-full"
          loading={isPending}
          disabled={secondsLeft > 0 || isPending}
        >
          {secondsLeft > 0
            ? getTextByLanguage(
                `Resend email in ${formatCountdown(secondsLeft)}`,
                `${secondsLeft} सेकेन्डमा इमेल फेरि पठाउनुहोस्`,
              )
            : getTextByLanguage("Resend email", "इमेल फेरि पठाउनुहोस्")}
        </Button>

        <button
          type="button"
          onClick={() => {
            setSentTo(null);
            setSecondsLeft(0);
          }}
          className="mt-3 w-full rounded-sm text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {getTextByLanguage(
            "Use a different email",
            "अर्को इमेल प्रयोग गर्नुहोस्",
          )}
        </button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      heading={heading}
      description={description}
      title={getTextByLanguage("Forgot your password?", "पासवर्ड बिर्सनुभयो?")}
      subtitle={getTextByLanguage(
        "Enter the email linked to your account and we'll send you a reset link.",
        "आफ्नो खातासँग जोडिएको इमेल प्रविष्ट गर्नुहोस्, हामी रिसेट लिङ्क पठाउँछौं।",
      )}
      footer={<BackToLogin />}
    >
      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <KeyRound className="h-6 w-6" aria-hidden="true" />
      </div>

      <DynamicForm
        columns={1}
        config={config}
        form={form}
        onSubmit={handleSubmit}
        submitButtonText={getTextByLanguage(
          "Send reset link",
          "रिसेट लिङ्क पठाउनुहोस्",
        )}
        loading={isPending}
        btnclass="w-full"
      />
    </AuthShell>
  );
};

export default ForgotPassword;
