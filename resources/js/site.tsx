import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { EstimateModalProvider } from "@/contexts/EstimateModalContext";
import { WarrantyModalProvider } from "@/contexts/WarrantyModalContext";
import { SiteContentProvider } from "@/contexts/SiteContentContext";
import { SiteRouterProvider } from "@/router/SiteRouter";
import "../css/site.css";

const rootEl = document.getElementById("app");

if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <SiteContentProvider>
        <EstimateModalProvider>
          <WarrantyModalProvider>
            <SiteRouterProvider />
          </WarrantyModalProvider>
        </EstimateModalProvider>
      </SiteContentProvider>
    </StrictMode>,
  );

  // Remove the static LCP shell once React has mounted successfully.
  requestAnimationFrame(() => {
    document.getElementById("ssr-hero")?.remove();
  });
}
