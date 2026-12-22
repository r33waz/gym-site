export interface LoginFormValues {
  email: string;
  password: string;
  turnstileToken?: string;
}
export interface RegisterValues {
  email: string;
  firstName: string;
  middleName?: string | null;
  lastName: string;
  phoneNumber?: string | null;
  password: string;
  confirmPassword?: string | null;
}

export type RegisterPayload = Omit<RegisterValues, "confirmPassword">;

export type ForgotPasswordValues = { email: string };

export type ResetPasswordFormValues = Pick<
  RegisterValues,
  "password" | "confirmPassword"
>;

export type ResetPasswordPayload = Pick<RegisterValues, "password"> & {
  token: string;
};
