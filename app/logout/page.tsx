"use client";

import { useEffect } from "react";
import { logout } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        await logout();
      } catch {}
      router.replace("/");
    })();
  }, [router]);

  return null;
}


