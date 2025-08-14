"use client";
import { useUser } from "@/context/UserContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import LinkForm from "@/components/LinkForm";
import LinkList from "@/components/LinkList";
import LogoutButton from "@/components/LogoutButton";
import Link from "next/link";
import UsernameForm from "@/components/UsernameForm";

export default function Dashboard() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/");
    }
  }, [user, loading, router]);

  if (loading) return <div className="text-center mt-10">Loading...</div>;
  if (!user) return null;

  return (
    <main className="max-w-xl mx-auto mt-10">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <LogoutButton />
      </div>
      <UsernameForm />
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm text-gray-500">
          Link publik:{" "}
          <span className="font-mono">
            {user?.username ? `/u/${user.username}` : `/u/${user?.uid}`}
          </span>
        </span>
        <Link
          href={`/u/${user?.username || user?.uid}`}
          target="_blank"
          className="px-2 py-1 bg-blue-600 text-white rounded text-xs"
        >
          Lihat Halaman Publik
        </Link>
      </div>
      <LinkForm onAdd={() => setRefresh((r) => r + 1)} />
      <LinkList key={refresh} />
    </main>
  );
}
