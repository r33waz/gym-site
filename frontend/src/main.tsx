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
            <Toaster position="top-right" reverseOrder={false} gutter={8} />
          </ThemeProvider>
        </QueryProvider>
      </BrowserRouter>
    </I18nextProvider>
  </StrictMode>,
);
