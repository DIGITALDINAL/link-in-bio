"use client";
import { signInWithGoogle } from "@/lib/firebaseAuth";

export default function LoginButton() {
  return (
    <button
      className="px-4 py-2 bg-blue-600 text-white rounded"
      onClick={() => signInWithGoogle()}
    >
      Login with Google
    </button>
  );
}