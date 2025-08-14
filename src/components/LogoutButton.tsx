"use client";
import { logout } from "@/lib/firebaseAuth";

export default function LogoutButton() {
  return (
    <button
      className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-sm"
      onClick={() => logout()}
    >
      Logout
    </button>
  );
}
