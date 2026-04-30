"use client";

import { useRouter } from "next/navigation";
import { clearAuthSession } from "@/lib/session";

export function LogoutButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline"
      onClick={() => {
        clearAuthSession();
        router.push("/login");
      }}
    >
      Sair
    </button>
  );
}
