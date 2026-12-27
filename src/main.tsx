import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/berkshire-swash/latin.css";
import "@fontsource-variable/nunito-sans/wght.css";
import App from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);

// Keeps artwork from public/dragons available after its first load.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
