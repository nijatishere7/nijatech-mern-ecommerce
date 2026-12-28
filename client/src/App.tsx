// CSS
import "./App.css";

// Routers
import { AppRouter } from "./routes/AppRouter";

// Components
import { ErrorBoundary } from "./components/shared";

export const App = () => {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
};
