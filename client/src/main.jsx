import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import store from "./app/store/store";
import { getCurrentUserApi } from "./features/auth/api/auth.api";
import { setCredentials, logout } from "./features/auth/store/authSlice";

window.addEventListener("session-expired", () => store.dispatch(logout()));
const root = createRoot(document.getElementById("root"));
root.render(<p role="status">Checking your session…</p>);
getCurrentUserApi()
  .then((data) => store.dispatch(setCredentials(data)))
  .catch(() => store.dispatch(logout()))
  .finally(() =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  );
