"use client";
import LoginButton from "@/components/LoginButton";
import { useUser } from "@/context/UserContext";
import Link from "next/link";

export default function Home() {
  const { user, loading } = useUser();

  if (loading) return <div className="text-center mt-10">Loading...</div>;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">Link in Bio</h1>
      {user ? (
        <Link
          href="/dashboard"
          className="px-4 py-2 bg-green-600 text-white rounded"
        >
          Go to Dashboard
        </Link>
      ) : (
        <LoginButton />
      )}
    </main>
  );
}
