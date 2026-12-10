import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./context/themeContext.tsx";
import "./index.css";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.tsx";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n/i18n.ts";
import { QueryProvider } from "./context/query-provider.tsx";
import App from "./App.tsx";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <I18nextProvider i18n={i18n} defaultNS={"common"}>
      <BrowserRouter>
        <QueryProvider>
          <ThemeProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ThemeProvider>
          <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={10}
            toastOptions={{
              duration: 4000,

              style: {
                background: "var(--popover)",
                color: "var(--popover-foreground)",
                fontSize: "13px",
                fontWeight: "400",
                padding: "14px 16px",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                boxShadow: "0 4px 12px var(--card-shadow)",
                maxWidth: "380px",
              },

              success: {
                duration: 3500,
                style: {
                  background: "var(--popover)",
                  color: "var(--success)",
                  border: "1px solid var(--border)",
                  fontWeight: "400",
                },
                iconTheme: {
                  primary: "var(--success)",
                  secondary: "var(--popover)",
                },
              },

              error: {
                duration: 5000,
                style: {
                  background: "var(--popover)",
                  color: "var(--danger)",
                  border: "1px solid var(--border)",
                  fontWeight: "400",
                },
                iconTheme: {
                  primary: "var(--danger)",
                  secondary: "var(--popover)",
                },
              },
            }}
          />
        </QueryProvider>
      </BrowserRouter>
    </I18nextProvider>
  </StrictMode>,
);
