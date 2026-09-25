import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { headers } from "next/headers";
import { getDb } from "@/lib/db";

export const auth = betterAuth({
  database: getDb(),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  plugins: [nextCookies()], // must be last
});

/** Current session (or null) for server components and route handlers. */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Current user (or null). */
export async function getCurrentUser() {
  return (await getSession())?.user ?? null;
}
