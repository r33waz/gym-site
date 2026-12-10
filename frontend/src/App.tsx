import { Suspense } from "react";
import { AppRouter } from "./routes/app-router";
import { LoadingFallback } from "./components/common/LoadingFallback";

function App() {
  return (
    <Suspense
      fallback={
        <LoadingFallback className="fixed inset-0 min-h-screen bg-background" />
      }
    >
      <AppRouter />
    </Suspense>
  );
}

export default App;
