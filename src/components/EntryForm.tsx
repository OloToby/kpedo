"use client";

import { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

export default function EntryForm() {
  const [count, setCount] = useState<number>(0);
  const [feedback, setFeedback] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return alert("Connecte-toi d'abord.");

    let msg = "";
    if (count <= 10) msg = "✅ Bien joué !";
    else if (count <= 20) msg = "⚠️ Tu peux faire mieux !";
    else msg = "🚫 Attention, reste fort !";

    setFeedback(msg);

    await addDoc(collection(db, "users", auth.currentUser.uid, "entries"), {
      date: new Date().toISOString().split("T")[0],
      cigarettes: count,
      feedback: msg,
      createdAt: serverTimestamp(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto mt-10 flex max-w-md flex-col gap-4">
      <input
        type="number"
        min={0}
        value={Number.isNaN(count) ? 0 : count}
        onChange={(e) => setCount(parseInt(e.target.value || "0", 10))}
        className="rounded border p-3"
        placeholder="Nombre de cigarettes aujourd'hui"
      />
      <button className="rounded bg-green-600 p-3 text-white hover:bg-green-700">
        Enregistrer
      </button>
      {feedback && <p className="text-lg">{feedback}</p>}
    </form>
  );
}
