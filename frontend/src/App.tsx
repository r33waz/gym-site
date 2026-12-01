import { Suspense } from "react";
import PageNotFound from "./core/public/components/pageNotFound";
import { AppRouter } from "./routes/app-router";

function App() {
  return (
    <Suspense fallback={<div>Loading page...</div>}>
      <AppRouter />
    </Suspense>
  );
}

export default App;
