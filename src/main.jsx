import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import "./index.css";
import { Layout } from "@/components/site/Layout";
import { captureCampaign } from "@/lib/analytics";
import Home from "@/pages/Home";
import NotFound, { Broken } from "@/pages/NotFound";

/** Loads a page when it is first opened. The page transition waits for it. */
const page = (load, name = "default", { key, ...props } = {}) => ({
  lazy: async () => {
    const Page = (await load())[name];
    return { element: <Page key={key} {...props} /> };
  },
});
const shop = () => import("@/pages/Shop");
const info = () => import("@/pages/Info");
const services = () => import("@/pages/Services");
const order = () => import("@/pages/Order");

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <Broken />,
    hydrateFallbackElement: <div className="min-h-dvh bg-marigold" />,
    children: [
      { index: true, element: <Home /> },
      { path: "shop", ...page(shop, "default", { key: "shop" }) },
      { path: "offers", ...page(shop, "default", { key: "offers", offers: true }) },
      { path: "category/:slug", ...page(shop, "default", { key: "category" }) },
      { path: "brand/:slug", ...page(shop, "default", { key: "brand", brandPage: true }) },
      { path: "product/:slug", ...page(() => import("@/pages/Product")) },
      { path: "compare", ...page(() => import("@/pages/Compare")) },
      { path: "wishlist", ...page(() => import("@/pages/Compare"), "Wishlist") },
      { path: "cart", ...page(() => import("@/pages/Cart")) },
      { path: "checkout", ...page(() => import("@/pages/Checkout")) },
      { path: "order/:no", ...page(order, "OrderConfirmation") },
      { path: "track", ...page(order, "Track") },
      { path: "emi", ...page(services, "Emi") },
      { path: "support", ...page(services, "Support") },
      { path: "brands", ...page(info, "Brands") },
      { path: "branches", ...page(info, "Branches") },
      { path: "about", ...page(info, "About") },
      { path: "contact", ...page(info, "Contact") },
      { path: "faq", ...page(info, "Faq") },
      { path: "policy/:slug", ...page(info, "Policy") },
      { path: "credits", ...page(info, "Credits") },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

captureCampaign();
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <RouterProvider router={router} />
    </MotionConfig>
  </StrictMode>,
);
