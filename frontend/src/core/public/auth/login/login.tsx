import { Link, useNavigate } from "react-router-dom";
import { useRef, useState } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

import LanguageTrans from "@/components/common/LanguageTrans";
import { getTextByLanguage } from "@/i18n/i18n";
import { useForm } from "react-hook-form";
import type { LoginFormValues } from "../types";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginSchema } from "../schema";
import type { FieldConfig } from "@/components/form/types";
import { DynamicForm } from "@/components/form/DynamicForm";
import { useTranslation } from "react-i18next";
import { useLogin } from "../service";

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

  const loginFormConfig: FieldConfig<LoginFormValues>[] = [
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
  ];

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
    <div className="min-h-screen grid lg:grid-cols-2 bg-background">
      <div className="hidden lg:flex bg-background dark:bg-card border-r border-border p-12 xl:p-16 flex-col justify-center">
        <div className="max-w-lg mx-auto w-full">
          <h1 className="text-4xl xl:text-5xl font-bold text-foreground leading-tight">
            {getTextByLanguage("Welcome Back 💪", "फेरि स्वागत छ 💪")}
          </h1>

          <p className="mt-5 text-base xl:text-lg text-muted-foreground leading-relaxed">
            {getTextByLanguage(
              "Track your workouts, manage memberships, and stay consistent.",
              "आफ्नो अभ्यास ट्र्याक गर्नुहोस्, सदस्यता व्यवस्थापन गर्नुहोस्, र निरन्तर रहनुहोस्।",
            )}
          </p>

          <div className="mt-10 space-y-4 text-sm text-muted-foreground">
            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-primary">
                ✓
              </span>
              {getTextByLanguage(
                "Manage Members",
                "सदस्यहरू व्यवस्थापन गर्नुहोस्",
              )}
            </p>

            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-primary">
                ✓
              </span>
              {getTextByLanguage(
                "Track Attendance",
                "उपस्थिति ट्र्याक गर्नुहोस्",
              )}
            </p>

            <p className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-primary">
                ✓
              </span>
              {getTextByLanguage(
                "Monitor Payments",
                "भुक्तानी अनुगमन गर्नुहोस्",
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="flex min-h-screen items-center justify-center p-6 sm:p-10 lg:p-12 xl:p-16">
        <div className="w-full max-w-md">
          <div className="rounded-2xl p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                  {getTextByLanguage(
                    "Login to your account",
                    "आफ्नो खातामा लगइन गर्नुहोस्",
                  )}
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  {getTextByLanguage(
                    "Enter your credentials to continue",
                    "जारी राख्न आफ्नो प्रमाणहरू प्रविष्ट गर्नुहोस्",
                  )}
                </p>
              </div>

              <LanguageTrans />
            </div>

            <div className="mt-7">
              <DynamicForm
                config={loginFormConfig}
                form={loginForm}
                onSubmit={handleLogin}
                submitButtonText={getTextByLanguage("Login", "लगइन")}
                loading={isPending || isVerifyingCaptcha}
                disabled={
                  isPending ||
                  isVerifyingCaptcha ||
                  !turnstileToken ||
                  !!errorMessage
                }
                btnclass="w-full"
              />

              {turnstileSiteKey ? (
                <div className="mt-4 flex justify-center">
                  <Turnstile
                    ref={turnstileRef}
                    siteKey={turnstileSiteKey}
                    onSuccess={(capturedToken: string) => {
                      setTurnstileToken(capturedToken);
                      setIsVerifyingCaptcha(false); // Turnstile complete! Enable button.
                      setErrorMessage(null);
                    }}
                    onExpire={() => {
                      setTurnstileToken(null);
                      setIsVerifyingCaptcha(true); // Token expired! Disable button.
                    }}
                    onError={() => {
                      setTurnstileToken(null);
                      setIsVerifyingCaptcha(false); // Enable so they can try re-submitting to show error
                      setErrorMessage(
                        getTextByLanguage(
                          "Security check could not load. Please refresh and try again.",
                          "सुरक्षा जाँच लोड हुन सकेन। कृपया रिफ्रेस गरेर पुनः प्रयास गर्नुहोस्।",
                        ),
                      );
                    }}
                    options={{
                      // there are the options of the apperance
                      // "always" ,it always shows the captcha for the user to solve it
                      // "execute" , it executes the captcha in the background and only shows it if it suspects the user is a bot
                      // "interaction-only" , it only shows the captcha if the user interacts with the page in a way that is suspicious
                      appearance: "always",
                      execution: "render",
                      theme: "auto",
                    }}
                  />
                </div>
              ) : (
                <p className="mt-4 text-sm text-red-600" role="alert">
                  {getTextByLanguage(
                    "Security check is not configured.",
                    "सुरक्षा जाँच कन्फिगर गरिएको छैन।",
                  )}
                </p>
              )}

              {/* {errorMessage && (
                <p
                  className="mt-4 text-sm p-2 rounded text-red-600 bg-red-50 dark:bg-red-950/20 border border-red-200/40"
                  role="alert"
                >
                  {errorMessage}
                </p>
              )} */}
            </div>

            <div className="mt-5 flex justify-end">
              <Link
                to="/"
                className="text-sm font-medium text-primary transition-colors hover:underline"
              >
                {getTextByLanguage("Forgot password?", "पासवर्ड बिर्सनुभयो?")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
