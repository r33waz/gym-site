import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";

import { getTextByLanguage } from "@/i18n/i18n";

import AuthShell from "../components/AuthShell";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { resetPasswordSchema } from "../schema";
import type { FieldConfig } from "@/components/form/types";
import type { ResetPasswordFormValues } from "../types";
import { useMemo } from "react";
import { DynamicForm } from "@/components/form/DynamicForm";
import { useResetPassword } from "../service";
import { publicRoutesPath } from "@/routes/route.list";
import { useAuth } from "@/context/AuthContext";
import { queryClient } from "@/lib/query-client";

const ResetPassword = () => {
  const [searchparams] = useSearchParams();
  const token = searchparams.get("token");
  const { isAuthenticated } = useAuth();
  const t = useTranslation();
  const navigate = useNavigate();
  const resetPasswordForm = useForm<ResetPasswordFormValues>({
    resolver: yupResolver(resetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const requirements = [
    getTextByLanguage("At least 8 characters", "कम्तीमा ८ वर्ण"),
    getTextByLanguage(
      "One uppercase and one lowercase letter",
      "एउटा ठूलो र एउटा सानो अक्षर",
    ),
    getTextByLanguage(
      "One number and one special character",
      "एउटा अङ्क र एउटा विशेष क्यारेक्टर",
    ),
  ];

  const resetPasswordFormSchema: FieldConfig<ResetPasswordFormValues>[] =
    useMemo(
      () => [
        {
          name: "password",
          label: getTextByLanguage("Password", "पासवर्ड"),
          type: "password",
          placeholder: getTextByLanguage(
            "At least 8 characters",
            "कम्तीमा ८ वर्ण",
          ),
          required: true,
          colSpan: 4,
        },
        {
          name: "confirmPassword",
          colSpan: 4,
          label: getTextByLanguage("Confirm password", "पासवर्ड पुष्टि"),
          type: "password",
          placeholder: getTextByLanguage(
            "Re-enter your password",
            "पासवर्ड फेरि लेख्नुहोस्",
          ),
          required: true,
        },
      ],
      [t],
    );

  const { mutate: resetPassword, isPending } = useResetPassword();

  const handleResetPassword = (value: ResetPasswordFormValues) => {
    if (!token) return;
    const { password } = value;
    resetPassword(
      { password, token },
      {
        onSuccess() {
          queryClient.clear();
          navigate(publicRoutesPath.login);
        },
      },
    );
  };

  return (
    <AuthShell
      heading={getTextByLanguage(
        "A fresh start for your account",
        "तपाईंको खाताका लागि नयाँ सुरुवात",
      )}
      description={getTextByLanguage(
        "Choose a strong password to keep your gym's members, attendance and payments safe.",
        "आफ्नो जिमका सदस्य, उपस्थिति र भुक्तानी सुरक्षित राख्न बलियो पासवर्ड रोज्नुहोस्।",
      )}
      title={getTextByLanguage(
        "Set a new password",
        "नयाँ पासवर्ड सेट गर्नुहोस्",
      )}
      subtitle={getTextByLanguage(
        "Your new password must be different from the one you used before.",
        "तपाईंको नयाँ पासवर्ड पहिले प्रयोग गरेको भन्दा फरक हुनुपर्छ।",
      )}
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {getTextByLanguage("Back to log in", "लगइनमा फर्कनुहोस्")}
        </Link>
      }
    >
      <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <ShieldCheck className="h-6 w-6" aria-hidden="true" />
      </div>
      <DynamicForm
        config={resetPasswordFormSchema}
        form={resetPasswordForm}
        onSubmit={handleResetPassword}
        submitButtonText={getTextByLanguage(
          "Reset Password",
          "पासवर्ड रिसेट गर्नुहोस्",
        )}
        loading={isPending}
        btnclass="w-full"
        columns={4}
      />
      <div className="mt-6 rounded-xl border border-border bg-card p-4">
        <p className="text-xs font-medium text-foreground">
          {getTextByLanguage(
            "Your password must include",
            "तपाईंको पासवर्डमा हुनुपर्छ",
          )}
        </p>
        <ul className="mt-3 space-y-2">
          {requirements.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 text-sm text-muted-foreground"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </AuthShell>
  );
};

export default ResetPassword;
