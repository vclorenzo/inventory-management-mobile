import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    credentials: "include",
  }),
  reducerPath: "api",
  tagTypes: [
    "DashboardMetrics",
    "Products",
    "Users",
    "Expenses",
    "Auth",
    "Profile",
    "Reviews",
    "Cart",
    "Bids",
    "Purchases",
    "Auctions",
    "Bookmarks",
    "Notifications",
  ],
  endpoints: () => ({}),
});
