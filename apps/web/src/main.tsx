import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { useAuthStore } from "./store/authStore.js";
import { initTheme } from "./lib/theme.js";

// Apply theme immediately before render to prevent flash of wrong theme
initTheme();

useAuthStore.getState().initAuth().finally(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
