"use client";
import { useUser } from "@/context/UserContext";
import { db } from "@/lib/firestore";
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  updateDoc,
  writeBatch,
} from "firebase/firestore";
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from "@hello-pangea/dnd";

type Link = {
  id: string;
  title: string;
  url: string;
  order?: number;
};

export default function LinkList() {
  const { user } = useUser();
  const [links, setLinks] = useState<Link[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editUrl, setEditUrl] = useState("");

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "users", user.uid, "links"),
      orderBy("order", "asc")
    );
    const unsub = onSnapshot(q, (snap) => {
      setLinks(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Link, "id">),
        }))
      );
    });
    return () => unsub();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(db, "users", user.uid, "links", id));
  };

  const handleEdit = (link: Link) => {
    setEditId(link.id);
    setEditTitle(link.title);
    setEditUrl(link.url);
  };

  const handleUpdate = async (id: string) => {
    if (!user || !editTitle || !editUrl) return;
    await updateDoc(doc(db, "users", user.uid, "links", id), {
      title: editTitle,
      url: editUrl,
    });
    setEditId(null);
    setEditTitle("");
    setEditUrl("");
  };

  // Drag & Drop handler
  const onDragEnd = async (result: DropResult) => {
    if (!result.destination || !user) return;
    const reordered = Array.from(links);
    const [removed] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, removed);

    // Update order di Firestore
    const batch = writeBatch(db);
    reordered.forEach((link, idx) => {
      const ref = doc(db, "users", user.uid, "links", link.id);
      batch.update(ref, { order: idx });
    });
    await batch.commit();
  };

  if (!user) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <Droppable droppableId="links">
        {(provided) => (
          <ul
            className="space-y-2"
            {...provided.droppableProps}
            ref={provided.innerRef}
          >
            {links.map((link, idx) =>
              editId === link.id ? (
                // Edit mode: tetap render <Draggable> agar urutan tidak error
                <Draggable key={link.id} draggableId={link.id} index={idx}>
                  {(provided) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="flex items-center gap-2 border p-2 rounded bg-white"
                    >
                      <span className="cursor-move mr-2">☰</span>
                      <input
                        className="border px-2 py-1 rounded flex-1"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                      />
                      <input
                        className="border px-2 py-1 rounded flex-1"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                      />
                      <button
                        onClick={() => handleUpdate(link.id)}
                        className="text-green-600 px-2 py-1 rounded hover:bg-green-100"
                      >
                        Simpan
                      </button>
                      <button
                        onClick={() => setEditId(null)}
                        className="text-gray-600 px-2 py-1 rounded hover:bg-gray-100"
                      >
                        Batal
                      </button>
                    </li>
                  )}
                </Draggable>
              ) : (
                <Draggable key={link.id} draggableId={link.id} index={idx}>
                  {(provided) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="flex items-center gap-2 border p-2 rounded bg-white"
                    >
                      <span className="cursor-move mr-2">☰</span>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 underline"
                      >
                        {link.title}
                      </a>
                      <button
                        onClick={() => handleEdit(link)}
                        className="text-blue-600 px-2 py-1 rounded hover:bg-blue-100"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(link.id)}
                        className="text-red-600 px-2 py-1 rounded hover:bg-red-100"
                      >
                        Hapus
                      </button>
                    </li>
                  )}
                </Draggable>
              )
            )}
            {provided.placeholder}
          </ul>
        )}
      </Droppable>
      {links.length === 0 && (
        <div className="text-gray-500 mt-2">Belum ada link.</div>
      )}
    </DragDropContext>
  );
}
