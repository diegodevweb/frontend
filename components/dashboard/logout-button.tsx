"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="btn btn-sm btn-outline"
      onClick={() => router.push("/")}
    >
      Sair
    </button>
  );
}
