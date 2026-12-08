import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { LoginFormValues } from "../types";
import { apiRequest } from "@/service/api.request";
import type {
  BackendResponse,
  SuccessResponse,
} from "@/interface/api.interface";
import { HTTP_METHOD } from "@/shared/types";

export const authApi = {
  login: {
    apiRouteName: "/auth/login",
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
      }),
    meta: {
      disableSuccessToast: false,
    },
    onSuccess: async () => {
      // 1. Set the hint BEFORE fetching data
      localStorage.setItem("has_session", "true");

      const currentUser = await fetchCurrentUser();
      queryClient.setQueryData(authKeys.me(), currentUser);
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
      }),
    meta: {
      disableSuccessToast: false,
    },
    onSuccess: () => {
      // 2. Clear the hint immediately
      localStorage.removeItem("has_session");

      queryClient.setQueryData(authKeys.me(), null);
      queryClient.removeQueries({ queryKey: authKeys.all });
    },
  });
};

export const useGetMe = ({ enabled }: { enabled?: boolean }) => {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchCurrentUser,
    select: (res) => {
      return res?.data ?? null;
    },
    enabled: enabled ?? false,
    retry: false,
    gcTime: 0,
  });
};
