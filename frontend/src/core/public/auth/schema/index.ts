import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .email("auth:form.validEmail")
    .required("auth:form.emailrequired"),
  password: yup.string().required("auth:form.passwordRequired"),
});

export const registerSchema = yup.object({
  email: yup
    .string()
    .email("auth:form.validEmail")
    .required("auth:form.emailrequired"),
  firstName: yup.string().required("auth:form.firstNameRequired"),
  middleName: yup.string().nullable().notRequired(),
  lastName: yup.string().required("auth:form.lastNameRequired"),
  phoneNumber: yup
    .string()
    .nullable()
    .notRequired()
    .matches(/^9\d{9}$/, {
      message: "auth:form.validPhone",
      excludeEmptyString: true,
    }),
  password: yup
    .string()
    .required("auth:form.passwordRequired")
    .min(8, "auth:form.passwordRequired")
    .matches(/[a-z]/, "auth:form.passwordLowercase")
    .matches(/[A-Z]/, "auth:form.passwordUppercase")
    .matches(/\d/, "auth:form.passwordNumber")
    .matches(
      /[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/,
      "auth:form.passwordSpecialChar",
    ),

  confirmPassword: yup
    .string()
    .nullable()
    .notRequired()
    .oneOf([yup.ref("password")], "auth:form.matchPassword"),
});

export const forgetPasswordSchema = yup.object({
  email: yup
    .string()
    .email("auth:form.validEmail")
    .required("auth:form.emailrequired"),
});

export const resetPasswordSchema = yup.object({
  password: yup
    .string()
    .required("auth:form.passwordRequired")
    .min(8, "auth:form.passwordRequired")
    .matches(/[a-z]/, "auth:form.passwordLowercase")
    .matches(/[A-Z]/, "auth:form.passwordUppercase")
    .matches(/\d/, "auth:form.passwordNumber")
    .matches(
      /[@$!%*?&#^()_+\-=[\]{};':"\\|,.<>/?]/,
      "auth:form.passwordSpecialChar",
    ),

  confirmPassword: yup
    .string()
    .nullable()
    .notRequired()
    .oneOf([yup.ref("password")], "auth:form.matchPassword"),
});
