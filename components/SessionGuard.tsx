"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

/**
 * Sends the user to /auth when a session that existed disappears (e.g. the
 * cookie was deleted or expired). better-auth refetches the session on window
 * focus, so this fires without a manual reload.
 */
export default function SessionGuard() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const hadSession = useRef(false);

  useEffect(() => {
    if (isPending) return;
    if (data) {
      hadSession.current = true;
    } else if (hadSession.current) {
      hadSession.current = false;
      router.replace("/auth");
      router.refresh();
    }
  }, [data, isPending, router]);

  return null;
}
