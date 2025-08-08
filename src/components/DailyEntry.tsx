"use client";

import { useEffect, useMemo, useState } from "react";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
} from "firebase/firestore";

function todayKey() {
  return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
}

type DayDoc = {
  target: number;
  count: number;
};

export default function DailyEntry() {
  const [loading, setLoading] = useState(true);
  const [dayDoc, setDayDoc] = useState<DayDoc | null>(null);
  const [targetInput, setTargetInput] = useState<number>(10); // défaut 10
  const [toast, setToast] = useState<string>("");

  const dateStr = useMemo(() => {
    const d = new Date();
    return d.toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }, []);

  // Écoute du document du jour
  useEffect(() => {
    const u = auth.currentUser;
    if (!u) {
      setLoading(false);
      return;
    }

    const ref = doc(collection(db, "users", u.uid, "days"), todayKey());
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as DayDoc;
          setDayDoc({ target: Number(data.target) || 0, count: Number(data.count) || 0 });
        } else {
          setDayDoc(null);
        }
        setLoading(false);
      },
      () => setLoading(false)
    );

    return () => unsub();
  }, []);

  // Création du quota du jour (target verrouillé)
  const handleCreateTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    const u = auth.currentUser;
    if (!u) return;

    const target = Math.max(1, Math.min(30, Number(targetInput) || 0)); // borné 1..30
    const ref = doc(collection(db, "users", u.uid, "days"), todayKey());

    const exists = await getDoc(ref);
    if (exists.exists()) {
      setToast("Le quota du jour est déjà fixé.");
      return;
    }

    // ⚠️ N’écrire que les champs autorisés par les règles: target + count
    await setDoc(ref, {
      target,
      count: 0,
    });

    setToast("Quota du jour enregistré. Courage 💪");
  };

  // +1 cigarette (sans increment(), pour passer les règles strictes)
  const handleAddOne = async () => {
    const u = auth.currentUser;
    if (!u || !dayDoc) return;

    if (dayDoc.count >= dayDoc.target) {
      setToast("Tu as atteint ton quota du jour. Stop ici, tu peux le faire ✋");
      return;
    }

    const ref = doc(collection(db, "users", u.uid, "days"), todayKey());
    const next = dayDoc.count + 1;

    // ⚠️ N’écrire que count
    await updateDoc(ref, { count: next });

    const ratio = next / dayDoc.target;
    if (next === 1) setToast(`Bien vu ! 1/${dayDoc.target} — commence léger 🙌`);
    else if (ratio <= 0.33) setToast(`${next}/${dayDoc.target} — Tu es largement dans l'objectif ✅`);
    else if (ratio <= 0.66) setToast(`${next}/${dayDoc.target} — Respire, tu gères. Garde le rythme 🧘`);
    else if (ratio < 1) setToast(`${next}/${dayDoc.target} — Attention, ralentis maintenant ⚠️`);
    else setToast(`${next}/${dayDoc.target} — Quota atteint, stop pour aujourd'hui 💡`);
  };

  if (loading) return <div className="p-6">Chargement…</div>;

  return (
    <section className="space-y-6">
      <div className="card card-p">
        <div>
          <h2 className="text-2xl font-bold">Saisie du jour</h2>
          <p className="text-sm text-gray-500">{dateStr}</p>
        </div>
      </div>

      {!dayDoc && (
        <form onSubmit={handleCreateTarget} className="card card-p space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Fixe ton quota pour aujourd’hui (1 à 30)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={targetInput}
              onChange={(e) =>
                setTargetInput(parseInt(e.target.value || "0", 10))
              }
              className="w-full rounded-lg border border-gray-300 bg-white p-3 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
          <button className="btn btn-primary w-full">Valider le quota</button>
          <p className="text-xs text-gray-500">
            Le quota est verrouillé jusqu’à demain.
          </p>
        </form>
      )}

      {dayDoc && (
        <div className="card card-p space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Quota du jour</span>
            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold">
              {dayDoc.target}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Progression</span>
            <span className="badge badge-green">
              {dayDoc.count} / {dayDoc.target}
            </span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-3 rounded-full bg-orange-500 transition-all"
              style={{
                width: `${Math.min(
                  100,
                  (dayDoc.count / Math.max(1, dayDoc.target)) * 100
                )}%`,
              }}
            />
          </div>

          <button
            onClick={handleAddOne}
            disabled={dayDoc.count >= dayDoc.target}
            className={`btn w-full ${
              dayDoc.count >= dayDoc.target
                ? "btn-ghost cursor-not-allowed"
                : "btn-primary"
            }`}
          >
            + 1 cigarette
          </button>

          {toast && <p className="text-sm text-gray-700">{toast}</p>}
        </div>
      )}
    </section>
  );
}
