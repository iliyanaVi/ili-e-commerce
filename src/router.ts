import App from "@/app/App";
import HomePage from "@/pages/HomePage/HomePage";
import InitialRouteFallback from "@/InitialRouteFallback";
import { createBrowserRouter } from "react-router";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: App,
      HydrateFallback: InitialRouteFallback,
      children: [
        {
          index: true,
          Component: HomePage,
        },
        {
          path: "shop",
          lazy: async () => ({
            Component: (await import("@/pages/ShopPage/ShopPage")).default,
          }),
        },
        {
          path: "categories/:categorySlug",
          lazy: async () => ({
            Component: (await import("@/pages/CategoryPage/CategoryPage"))
              .default,
          }),
        },
        {
          path: "products/:productId",
          lazy: async () => ({
            Component: (await import("@/pages/ProductPage/ProductPage"))
              .default,
          }),
        },
        {
          path: "shop/:productId",
          lazy: async () => ({
            Component: (await import("@/pages/ProductPage/ProductPage"))
              .default,
          }),
        },
        {
          path: "profile",
          lazy: async () => ({
            Component: (await import("@/pages/ProfilePage/ProfilePage"))
              .default,
          }),
        },
        {
          path: "wishlist",
          lazy: async () => ({
            Component: (await import("@/pages/WishlistPage/WishlistPage"))
              .default,
          }),
        },
        {
          path: "cart",
          lazy: async () => ({
            Component: (await import("@/pages/CartPage/CartPage")).default,
          }),
        },
        {
          path: "*",
          lazy: async () => ({
            Component: (await import("@/pages/NotFoundPage/NotFoundPage"))
              .default,
          }),
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
