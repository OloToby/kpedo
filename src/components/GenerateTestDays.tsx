"use client";

import { auth, db } from "@/lib/firebase";
import { collection, doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { useState } from "react";

function dateKeyMinus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split("T")[0]; // YYYY-MM-DD
}

export default function GenerateTestDays() {
  const [status, setStatus] = useState<string>("");

  const generate = async () => {
    const user = auth.currentUser;
    if (!user) {
      setStatus("Connecte-toi d’abord.");
      return;
    }

    try {
      const uid = user.uid;
      const days = [1, 2]; // hier & avant-hier
      for (const delta of days) {
        const key = dateKeyMinus(delta);
        const ref = doc(collection(db, "users", uid, "days"), key);

        // si un doc existe déjà, on ne l’écrase pas
        const snap = await getDoc(ref);
        if (snap.exists()) continue;

        // valeurs de test
        await setDoc(ref, {
          target: 10,
          count: 5,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setStatus("✅ Deux jours de test ajoutés. Va sur /profil pour voir les badges !");
    } catch (e) {
      console.error(e);
      setStatus("❌ Erreur lors de la génération.");
    }
  };

  const reset = async () => {
    const user = auth.currentUser;
    if (!user) {
      setStatus("Connecte-toi d’abord.");
      return;
    }

    try {
      const uid = user.uid;
      const days = [1, 2];
      for (const delta of days) {
        const key = dateKeyMinus(delta);
        const ref = doc(collection(db, "users", uid, "days"), key);
        await deleteDoc(ref);
      }
      setStatus("♻️ Jours de test supprimés.");
    } catch (e) {
      console.error(e);
      setStatus("❌ Erreur lors de la suppression.");
    }
  };

  return (
    <div className="rounded border p-4 space-y-2">
      <p className="text-sm text-gray-600">
        Ajoute <strong>hier</strong> et <strong>avant-hier</strong> avec des valeurs sous l’objectif (5/10).
      </p>
      <div className="flex gap-3">
        <button
          onClick={generate}
          className="rounded bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700"
        >
          Générer 2 jours de test
        </button>
        <button
          onClick={reset}
          className="rounded bg-red-600 px-3 py-2 text-white hover:bg-red-700"
        >
          Supprimer jours de test
        </button>
      </div>
      {status && <p className="text-sm">{status}</p>}
    </div>
  );
}
