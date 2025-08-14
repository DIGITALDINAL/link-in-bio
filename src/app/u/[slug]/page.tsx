"use client";
import { db } from "@/lib/firestore";
import {
  collection,
  getDocs,
  doc,
  getDoc,
  orderBy,
  query,
  where,
  DocumentData,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";

type UserData = {
  name: string;
  photoURL: string;
};

type LinkData = {
  title: string;
  url: string;
};

export default function UserLinksPage() {
  const params = useParams<{ slug: string }>();
  const [user, setUser] = useState<UserData | null>(null);
  const [links, setLinks] = useState<LinkData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!params?.slug) return;

      // Cek apakah slug adalah uid atau username
      let userRef = doc(db, "users", params.slug);
      let userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        // Coba cari berdasarkan username
        const q = query(
          collection(db, "users"),
          where("username", "==", params.slug)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          userRef = doc(db, "users", snap.docs[0].id);
          userSnap = snap.docs[0] as QueryDocumentSnapshot<DocumentData>;
        }
      }

      if (!userSnap.exists && !userSnap.data) {
        setUser(null);
        setLoading(false);
        return;
      }

      const userData = userSnap.data() as UserData;
      setUser(userData);

      // Tambahkan orderBy("order", "asc") di sini!
      const linksQuery = query(
        collection(db, "users", userRef.id, "links"),
        orderBy("order", "asc")
      );
      const linksSnap = await getDocs(linksQuery);
      setLinks(linksSnap.docs.map((doc) => doc.data() as LinkData));
      setLoading(false);
    };
    fetchData();
  }, [params?.slug]);

  if (loading) return <div className="text-center mt-10">Loading...</div>;
  if (!user)
    return <div className="text-center mt-10">User tidak ditemukan.</div>;

  return (
    <main className="flex flex-col items-center mt-10">
      <Image
        src={user.photoURL}
        alt={user.name}
        width={80}
        height={80}
        className="w-20 h-20 rounded-full mb-2 object-cover"
      />
      <h2 className="text-xl font-bold mb-4">{user.name}</h2>
      <ul className="w-full max-w-xs space-y-3">
        {links.map((link, i) => (
          <li key={i}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full px-4 py-2 bg-blue-600 text-white rounded text-center"
            >
              {link.title}
            </a>
          </li>
        ))}
        {links.length === 0 && (
          <li className="text-gray-500 text-center">Belum ada link.</li>
        )}
      </ul>
    </main>
  );
}
