import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./context/themeContext.tsx";
import "./index.css";
import { Toaster } from "react-hot-toast";
import { BrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.tsx";
import { I18nextProvider } from "react-i18next";
import i18n from "./i18n/i18n.ts";
import { QueryProvider } from "./provider/query-provider.tsx";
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
                background: "#ffffff",
                color: "#52525b",
                fontSize: "13px",
                fontWeight: "400",
                padding: "14px 16px",
                borderRadius: "10px",
                border: "1px solid #e4e4e7",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                maxWidth: "380px",
              },

              success: {
                duration: 3500,
                style: {
                  background: "#ffffff",
                  color: "#16a34a",
                  border: "1px solid #bbf7d0",
                  fontWeight: "400",
                },
                iconTheme: {
                  primary: "#16a34a",
                  secondary: "#ffffff",
                },
              },

              error: {
                duration: 5000,
                style: {
                  background: "#ffffff",
                  color: "#dc2626",
                  border: "1px solid #fecaca",
                  fontWeight: "400",
                },
                iconTheme: {
                  primary: "#dc2626",
                  secondary: "#ffffff",
                },
              },
            }}
          />
        </QueryProvider>
      </BrowserRouter>
    </I18nextProvider>
  </StrictMode>,
);
