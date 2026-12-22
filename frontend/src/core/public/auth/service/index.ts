import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  LoginFormValues,
  RegisterPayload,
  RegisterValues,
  ResetPasswordPayload,
} from "../types";
import { apiRequest } from "@/service/api.request";
import type {
  BackendResponse,
  SuccessResponse,
} from "@/interface/api.interface";
import { HTTP_METHOD } from "@/shared/types";
import { updateSystemSignal } from "@/utils/session";

export const authApi = {
  login: {
    apiRouteName: "/auth/login",
    actionName: "AUTH_LOGIN",
    requestMethod: HTTP_METHOD.POST,
  },
  signup: {
    apiRouteName: "/auth/signup",
    actionName: "AUTH_LOGIN",
    requestMethod: HTTP_METHOD.POST,
  },
  me: {
    apiRouteName: "/user/me",
    actionName: "USER_ME_DETAILS",
    requestMethod: HTTP_METHOD.GET,
  },
  logout: {
    apiRouteName: "/auth/logout",
    actionName: "AUTH_LOGOUT",
    requestMethod: HTTP_METHOD.POST,
  },
  verifyEmail: {
    apiRouteName: "/auth/verify-email",
    actionName: "AUTH_VERIFY_EMMAIL",
    requestMethod: HTTP_METHOD.POST,
  },
  resendVerification: {
    apiRouteName: "/auth/resend-verification",
    actionName: "AUTH_RESEND_VERIFICATION",
    requestMethod: HTTP_METHOD.POST,
  },
  forgotPasswordMail: {
    apiRouteName: "/auth/forgot-password",
    actionName: "AUTH_VERIFY_EMMAIL",
    requestMethod: HTTP_METHOD.POST,
  },
  resetPassword: {
    apiRouteName: "/auth/reset-password",
    actionName: "AUTH_VERIFY_EMMAIL",
    requestMethod: HTTP_METHOD.POST,
  },
};

export const authKeys = {
  all: ["auth"] as const,
  session: () => [...authKeys.all, "session"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

const fetchCurrentUser = () =>
  apiRequest<BackendResponse<any>>({
    apiDetails: authApi.me,
  });

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [authApi.login.actionName],
    mutationFn: (payload: LoginFormValues) =>
      apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.login,
        requestData: payload,
        extraConfig: {
          skipAuthRefresh: true,
        },
      }),
    meta: {
      disableSuccessToast: false,
    },
    onSuccess: async () => {
      // Start the /me request through the query cache first, so it is already
      // in flight when useGetMe becomes enabled. Both then share ONE request.
      const userPromise = queryClient.fetchQuery({
        queryKey: authKeys.me(),
        queryFn: fetchCurrentUser,
        staleTime: 30_000,
      });

      // Set the hint flag; AuthProvider enables useGetMe, which joins the
      // request above instead of starting a new one.
      updateSystemSignal(true);

      try {
        // fetchQuery writes the result into the cache itself
        await userPromise;
      } catch (err) {
        // /me failed, so the session isn't usable; clear the hint
        updateSystemSignal(false);
        throw err;
      }
    },
  });
};

export const useSingup = () => {
  return useMutation({
    mutationKey: [authApi.signup.actionName],
    mutationFn: (requestData: RegisterPayload) => {
      return apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.signup,
        requestData: requestData,
        extraConfig: {
          skipAuthRefresh: true,
        },
      });
    },
    meta: {
      disableSuccessToast: false,
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: [authApi.logout.actionName],
    mutationFn: () =>
      apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.logout,
        extraConfig: {
          skipAuthRefresh: true,
        },
      }),
    meta: {
      disableSuccessToast: false,
    },
    onSuccess: () => {
      // Clear the hint immediately, then drop all cached auth data
      updateSystemSignal(false);
      queryClient.removeQueries({ queryKey: authKeys.all });
    },
  });
};

export const useGetMe = ({ enabled }: { enabled?: boolean }) => {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchCurrentUser,
    select: (res) => res?.data ?? null,
    enabled: enabled ?? false,
    retry: false,
    gcTime: 0,
    // Data fetched at login counts as fresh, so the hook doesn't refetch on mount
    staleTime: 30_000,
  });
};

export const useVerifyEmail = () => {
  return useMutation({
    mutationKey: [authApi.verifyEmail.actionName],
    throwOnError: false,
    mutationFn: (token: string) => {
      return apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.verifyEmail,
        requestData: { token },
        extraConfig: {
          skipAuthRefresh: true,
        },
      });
    },
    meta: {
      disableSuccessToast: false,
    },
  });
};

export const useResendVerification = () => {
  return useMutation({
    mutationKey: [authApi.resendVerification.actionName],
    mutationFn: (payload: { email: string }) =>
      apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.resendVerification,
        requestData: payload,
        extraConfig: {
          skipAuthRefresh: true,
        },
      }),
    meta: {
      disableSuccessToast: false,
    },
  });
};
export const useForgotPassword = () => {
  return useMutation({
    mutationKey: [authApi.forgotPasswordMail.actionName],
    mutationFn: (payload: { email: string }) =>
      apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.forgotPasswordMail,
        requestData: payload,
        extraConfig: {
          skipAuthRefresh: true,
        },
      }),
    meta: {
      disableSuccessToast: false,
    },
  });
};
export const useResetPassword = () => {
  return useMutation({
    mutationKey: [authApi.resetPassword.actionName],
    mutationFn: (payload: ResetPasswordPayload) =>
      apiRequest<BackendResponse<SuccessResponse>>({
        apiDetails: authApi.resetPassword,
        requestData: payload,
        extraConfig: {
          skipAuthRefresh: true,
        },
      }),
    meta: {
      disableSuccessToast: false,
    },
  });
};
