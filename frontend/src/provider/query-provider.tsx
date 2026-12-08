import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import type { ReactNode } from "react";
import { queryClient } from "@/lib/query-client";


interface Props {
  children: ReactNode;
}

export const QueryProvider = ({ children }: Props) => (
  <QueryClientProvider client={queryClient}>
    {children}
    
    {import.meta.env.DEV && (
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
    )}
  </QueryClientProvider>
);
