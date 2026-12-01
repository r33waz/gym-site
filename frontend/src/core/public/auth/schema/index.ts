import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup.string().required("auth:form.emailrequired"),
  password: yup.string().required("auth:form.passwordRequired"),
});
