"use client";
import { useState } from "react";
import { db } from "@/lib/firestore";
import { useUser } from "@/context/UserContext";
import { collection, addDoc, Timestamp } from "firebase/firestore";

export default function LinkForm({ onAdd }: { onAdd?: () => void }) {
  const { user } = useUser();
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title || !url) return;
    setLoading(true);
    await addDoc(collection(db, "users", user.uid, "links"), {
      title,
      url,
      createdAt: Timestamp.now(),
      order: Date.now(), // atau gunakan jumlah link + 1
    });
    setTitle("");
    setUrl("");
    setLoading(false);
    onAdd?.();
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6 flex flex-col gap-2">
      <input
        className="border px-3 py-2 rounded"
        placeholder="Judul"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <input
        className="border px-3 py-2 rounded"
        placeholder="URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        required
        type="url"
      />
      <button
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        type="submit"
        disabled={loading}
      >
        {loading ? "Menyimpan..." : "Tambah Link"}
      </button>
    </form>
  );
}
