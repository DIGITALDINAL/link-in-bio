"use client";
import { useUser } from "@/context/UserContext";
import { db } from "@/lib/firestore";
import {
  doc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { useState } from "react";

export default function UsernameForm() {
  const { user } = useUser();
  const [username, setUsername] = useState("");
  const [status, setStatus] = useState<null | string>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !username) return;
    setStatus("loading");

    // Cek apakah username sudah dipakai user lain
    const q = query(collection(db, "users"), where("username", "==", username));
    const snap = await getDocs(q);
    if (!snap.empty && snap.docs[0].id !== user.uid) {
      setStatus("taken");
      return;
    }

    // Simpan username ke dokumen user
    await updateDoc(doc(db, "users", user.uid), { username });
    setStatus("success");
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
      <input
        className="border px-2 py-1 rounded"
        placeholder="Username publik"
        value={username}
        onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
        minLength={3}
        maxLength={20}
        required
      />
      <button
        type="submit"
        className="bg-green-600 text-white px-3 py-1 rounded"
        disabled={!username || status === "loading"}
      >
        Simpan
      </button>
      {status === "taken" && (
        <span className="text-red-600 text-sm ml-2">
          Username sudah dipakai
        </span>
      )}
      {status === "success" && (
        <span className="text-green-600 text-sm ml-2">Tersimpan!</span>
      )}
    </form>
  );
}
