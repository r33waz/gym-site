import { Link, useNavigate } from "react-router-dom";
import { useMemo, useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import { getTextByLanguage } from "@/i18n/i18n";
import { useForm } from "react-hook-form";
import type { LoginFormValues } from "../types";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginSchema } from "../schema";
import type { FieldConfig } from "@/components/form/types";
import { DynamicForm } from "@/components/form/DynamicForm";
import { useTranslation } from "react-i18next";
import { useLogin } from "../service";
import toast from "react-hot-toast";
import AuthShell from "../components/AuthShell";
import { publicRoutesPath } from "@/routes/route.list";

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { mutate: loginUser, isPending } = useLogin();

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [isVerifyingCaptcha, setIsVerifyingCaptcha] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const turnstileRef = useRef<TurnstileInstance>(null);

  const loginForm = useForm<LoginFormValues>({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginFormConfig: FieldConfig<LoginFormValues>[] = useMemo(
    () => [
      {
        name: "email",
        label: getTextByLanguage("Email", "इमेल"),
        type: "text",
        placeholder: getTextByLanguage(
          "Enter your email",
          "आफ्नो इमेल प्रविष्ट गर्नुहोस्",
        ),
        colSpan: 3,
      },
      {
        name: "password",
        label: getTextByLanguage("Password", "पासवर्ड"),
        type: "password",
        placeholder: getTextByLanguage(
          "Enter your password",
          "आफ्नो पासवर्ड प्रविष्ट गर्नुहोस्",
        ),
        colSpan: 3,
      },
    ],
    [t],
  );

  const handleLogin = async (data: LoginFormValues) => {
    setErrorMessage(null);

    if (!turnstileToken) {
      setErrorMessage(
        getTextByLanguage(
          "Please complete the security check before logging in.",
          "लगइन गर्नु अघि सुरक्षा जाँच पूरा गर्नुहोस्।",
        ),
      );
      return;
    }

    const payload = {
      ...data,
      "cf-turnstile-response": turnstileToken,
    };

    loginUser(payload, {
      onSuccess() {
        navigate("/dashboard");
      },
      onError(error: any) {
        setErrorMessage(error?.message || "Login authentication failed.");
        turnstileRef.current?.reset();
        setTurnstileToken(null);
      },
    });
  };

  return (
    <AuthShell
      heading={getTextByLanguage(
        "Everything your gym runs on, in one place",
        "तपाईंको जिम चलाउन चाहिने सबै कुरा, एकै ठाउँमा",
      )}
      description={getTextByLanguage(
        "Track attendance, manage memberships and keep an eye on payments without switching between tools.",
        "उपस्थिति ट्र्याक गर्नुहोस्, सदस्यता व्यवस्थापन गर्नुहोस् र भुक्तानी हेर्नुहोस्, अरू टुल नबदली।",
      )}
      title={getTextByLanguage(
        "Log in to your account",
        "आफ्नो खातामा लगइन गर्नुहोस्",
      )}
      subtitle={getTextByLanguage(
        "Enter your credentials to continue.",
        "जारी राख्न आफ्नो विवरण प्रविष्ट गर्नुहोस्।",
      )}
      footer={
        <>
          {getTextByLanguage(
            "New to Gym Manager?",
            "जिम म्यानेजरमा नयाँ हुनुहुन्छ?",
          )}{" "}
          <Link
            to={publicRoutesPath.signup}
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {getTextByLanguage("Create an account", "खाता सिर्जना गर्नुहोस्")}
          </Link>
        </>
      }
    >
      {errorMessage && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {errorMessage}
        </div>
      )}

      <DynamicForm
        config={loginFormConfig}
        form={loginForm}
        onSubmit={handleLogin}
        submitButtonText={getTextByLanguage("Log in", "लगइन")}
        loading={isPending || isVerifyingCaptcha}
        disabled={
          isPending || isVerifyingCaptcha || !turnstileToken || !!errorMessage
        }
        btnclass="w-full"
      />

      <div className="mt-4 flex justify-end">
        <Link
          to="/forgot-password"
          className="rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {getTextByLanguage("Forgot password?", "पासवर्ड बिर्सनुभयो?")}
        </Link>
      </div>

      <div className="mt-6">
        {turnstileSiteKey ? (
          <div className="flex justify-center">
            <Turnstile
              ref={turnstileRef}
              siteKey={turnstileSiteKey}
              onSuccess={(capturedToken: string) => {
                setTurnstileToken(capturedToken);
                setIsVerifyingCaptcha(false);
                setErrorMessage(null);
              }}
              onExpire={() => {
                setTurnstileToken(null);
                setIsVerifyingCaptcha(true);
              }}
              onError={() => {
                setTurnstileToken(null);
                setIsVerifyingCaptcha(false);
                toast.error(
                  getTextByLanguage(
                    "Security check could not load. Please refresh and try again.",
                    "सुरक्षा जाँच लोड हुन सकेन। कृपया रिफ्रेस गरेर पुनः प्रयास गर्नुहोस्।",
                  ),
                );
              }}
              options={{
                appearance: "always",
                execution: "render",
                theme: "auto",
              }}
            />
          </div>
        ) : (
          <p className="text-center text-sm text-destructive" role="alert">
            {getTextByLanguage(
              "Security check is not configured.",
              "सुरक्षा जाँच कन्फिगर गरिएको छैन।",
            )}
          </p>
        )}
      </div>
    </AuthShell>
  );
};

export default Login;
