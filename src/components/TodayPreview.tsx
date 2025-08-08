"use client";

import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { todayKey } from "@/lib/dates";

type DayDoc = { target?: number; count?: number };

export default function TodayPreview() {
  const [data, setData] = useState<DayDoc | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = auth.currentUser;
    if (!u) {
      setReady(true);
      return;
    }

    const ref = doc(db, "users", u.uid, "days", todayKey());
    const unsub = onSnapshot(ref, (snap) => {
      // Correction de l'erreur : Utilisation du type DayDoc au lieu de 'any'
      setData(snap.exists() ? (snap.data() as DayDoc) : null);
      setReady(true);
    });

    return () => unsub();
  }, []);

  if (!ready) {
    return <div className="card card-p">Chargement…</div>;
  }

  if (!auth.currentUser) {
    return (
      <div className="card card-p">
        <div className="mb-2 text-sm text-gray-600">Aperçu du jour</div>
        <p className="text-sm text-gray-600">
          Connecte‑toi pour voir tes stats du jour.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card card-p">
        <div className="mb-2 text-sm text-gray-600">Aperçu du jour</div>
        <p className="text-sm text-gray-600">
          Aucun quota défini aujourd’hui. Va sur <b>Saisie</b> pour fixer ton objectif.
        </p>
      </div>
    );
  }

  const target = Number(data.target) || 0;
  const count = Number(data.count) || 0;
  const pct = target > 0 ? Math.min(100, (count / target) * 100) : 0;

  return (
    <div className="card card-p">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">Aperçu du jour</div>
        <span
          className={`rounded-full px-2 py-0.5 text-xs ${
            pct <= 100 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {pct <= 100 ? "Objectif en vue" : "Au‑dessus"}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border p-4">
          <div className="text-sm text-gray-600">Quota fixé</div>
          <div className="text-2xl font-bold">{target}</div>
        </div>
        <div className="rounded-xl border p-4">
          <div className="text-sm text-gray-600">Consommation</div>
          <div className="text-2xl font-bold">{count}</div>
        </div>
      </div>

      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-gray-200">
        <div className="h-3 rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-3 text-xs text-gray-500">
        Données en direct — basées sur ta saisie du jour.
      </p>
    </div>
  );
}