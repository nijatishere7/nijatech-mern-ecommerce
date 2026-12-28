// React
import { createRoot } from "react-dom/client";

// Redux
import { Provider } from "react-redux";
import { store } from "./redux/store";

//Components
import { App } from "./App.jsx";

// Routes
import { preloadPage } from "./routes/pages";

const showSite = () =>
  createRoot(document.getElementById("root")).render(
    <Provider store={store}>
      <App />
    </Provider>,
  );

// The first page appears without a loading text. When its file is missing, the
// site shows the error page.
preloadPage(window.location.pathname).then(showSite, showSite);
