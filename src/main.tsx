import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { loadCatalogue } from "./shop/catalogueStore";
import { ShopProvider } from "./shop/ShopProvider";
import "./styles/index.css";

const render = () =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter>
        <ShopProvider>
          <App />
        </ShopProvider>
      </BrowserRouter>
    </StrictMode>
  );

/* Wait briefly for admin product changes so first paint shows the live catalogue. */
Promise.race([loadCatalogue(), new Promise((r) => setTimeout(r, 1500))]).finally(render);
