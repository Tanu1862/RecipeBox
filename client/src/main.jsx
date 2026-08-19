import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import App from "./App";
import store from "./app/store";
import "./index.css";
import Loader from "./components/common/Loader";

createRoot(document.getElementById("root")).render(<StrictMode><Provider store={store}><BrowserRouter><Suspense fallback={<Loader fullPage />}><App /></Suspense><ToastContainer position="bottom-right" autoClose={3000} /></BrowserRouter></Provider></StrictMode>);
