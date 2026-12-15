import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { getTextByLanguage } from "@/i18n/i18n";
import type { FieldConfig } from "@/components/form/types";
import { DynamicForm } from "@/components/form/DynamicForm";
import AuthShell from "../components/AuthShell";
import type { RegisterValues } from "../types";
import { registerSchema } from "../schema";
import { useSingup } from "../service";
import { publicRoutesPath } from "@/routes/route.list";

const RegisterForm = () => {
  const navigate = useNavigate();
  const signInForm = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      email: "",
      firstName: "",
      middleName: "",
      lastName: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
  });

  const signInFormConfig: FieldConfig<RegisterValues>[] = useMemo(
    () => [
      {
        name: "firstName",
        label: getTextByLanguage("First name", "पहिलो नाम"),
        type: "text",
        placeholder: getTextByLanguage("Sita", "सीता"),
        required: true,
        colSpan: 2,
      },
      {
        name: "lastName",
        label: getTextByLanguage("Last name", "थर"),
        type: "text",
        placeholder: getTextByLanguage("Sharma", "शर्मा"),
        required: true,
        colSpan: 2,
      },
      {
        name: "email",
        label: getTextByLanguage("Email address", "इमेल ठेगाना"),
        type: "text",
        placeholder: "you@example.com",
        required: true,
        colSpan: 4,
      },
      {
        name: "phoneNumber",
        label: getTextByLanguage("Mobile number", "मोबाइल नम्बर"),
        type: "text",
        placeholder: "98XXXXXXXX",
        colSpan: 4,
      },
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
    [],
  );

  const { mutate: signUp ,isPending } = useSingup();
  const handleRegister = async (values: RegisterValues) => {
    const { confirmPassword, ...payload } = values;
    await signUp(payload, {
      onSuccess() {
        navigate(publicRoutesPath.login);
      },
    });
  };

  return (
    <AuthShell
      heading={getTextByLanguage(
        "Set up your gym in minutes",
        "केही मिनेटमै आफ्नो जिम सेटअप गर्नुहोस्",
      )}
      description={getTextByLanguage(
        "Members, attendance and payments in one place, so you spend less time on paperwork and more time on the floor.",
        "सदस्य, उपस्थिति र भुक्तानी एकै ठाउँमा, ताकि कागजी काममा कम र जिममा बढी समय दिन सक्नुहोस्।",
      )}
      title={getTextByLanguage(
        "Create your account",
        "आफ्नो खाता सिर्जना गर्नुहोस्",
      )}
      subtitle={getTextByLanguage(
        "It takes less than a minute. No card required.",
        "एक मिनेटभन्दा कम लाग्छ। कार्ड आवश्यक छैन।",
      )}
      footer={
        <>
          {getTextByLanguage("Already have an account?", "पहिले नै खाता छ?")}{" "}
          <Link
            to="/login"
            className="rounded-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {getTextByLanguage("Log in", "लगइन गर्नुहोस्")}
          </Link>
        </>
      }
    >
      <DynamicForm
        config={signInFormConfig}
        form={signInForm}
        onSubmit={handleRegister}
        submitButtonText={getTextByLanguage(
          "Create account",
          "खाता सिर्जना गर्नुहोस्",
        )}
        loading={isPending}
        btnclass="w-full"
        columns={4}
      />

      <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
        {getTextByLanguage(
          "By creating an account you agree to our",
          "खाता सिर्जना गरेर तपाईं हाम्रो",
        )}{" "}
        <Link
          to="/terms"
          className="underline underline-offset-4 hover:text-foreground"
        >
          {getTextByLanguage("Terms of Service", "सेवाका सर्तहरू")}
        </Link>{" "}
        {getTextByLanguage("and", "र")}{" "}
        <Link
          to="/privacy"
          className="underline underline-offset-4 hover:text-foreground"
        >
          {getTextByLanguage("Privacy Policy", "गोपनीयता नीति")}
        </Link>
        {getTextByLanguage(".", " मा सहमत हुनुहुन्छ।")}
      </p>
    </AuthShell>
  );
};

export default RegisterForm;
