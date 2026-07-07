import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";
import { stripeClient } from "@better-auth/stripe/client";
import { ac, ADMIN, CUSTOMER, KITCHEN, MANAGER, STAFF } from "./permissions.js";

export const authClient = createAuthClient({
  baseURL: process.env.VITE_BACKEND_URL,
  plugins: [
    adminClient({
      ac: ac,
      roles: {
        ADMIN,
        MANAGER,
        STAFF,
        KITCHEN,
        CUSTOMER,
      },
    }),
    stripeClient(),
  ],
});