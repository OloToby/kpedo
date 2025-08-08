"use client";

import { useEffect, useMemo, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { endOfISOWeek, isWithin, startOfISOWeek, weekIdFor } from "@/lib/dates";

type Day = { id: string; count: number; target: number };

// Type pour les données que l'on attend de Firestore
type FirestoreDayData = {
  count?: number;
  target?: number;
};

// Type pour les données de challenge
type ChallengeData = {
  goal?: number;
};

export default function WeeklyChallenge() {
  const [goalInput, setGoalInput] = useState<number>(70);
  const [weekId, setWeekId] = useState<string>("");
  const [days, setDays] = useState<Day[]>([]);
  const [goal, setGoal] = useState<number | null>(null);

  useEffect(() => setWeekId(weekIdFor(new Date())), []);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user || !weekId) return;

    const unsub = onSnapshot(collection(db, "users", user.uid, "days"), (snap) => {
      const list: Day[] = snap.docs.map((d) => {
        // Utilisation du type FirestoreDayData au lieu de 'any'
        const x = d.data() as FirestoreDayData;
        return { id: d.id, count: Number(x.count) || 0, target: Number(x.target) || 0 };
      });
      setDays(list);
    });

    getDoc(doc(db, "users", user.uid, "challenges", weekId)).then((d) => {
      // Utilisation du type ChallengeData au lieu de 'any'
      setGoal(d.exists() ? Number((d.data() as ChallengeData).goal) || null : null);
    });

    return () => unsub();
  }, [weekId]);

  const period = useMemo(() => {
    const now = new Date();
    return { start: startOfISOWeek(now), end: endOfISOWeek(now) };
  }, []);

  const progress = useMemo(() => {
    const filtered = days.filter((d) => isWithin(d.id, period.start, period.end));
    return filtered.reduce((sum, d) => sum + d.count, 0);
  }, [days, period]);

  const status = useMemo<"en_cours" | "reussi" | "rate">(() => {
    if (!goal) return "en_cours";
    const finished = +new Date() > +period.end;
    if (finished) return progress <= goal ? "reussi" : "rate";
    return progress <= goal ? "en_cours" : "rate";
  }, [goal, progress, period]);

  const saveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser || !weekId) return;
    const g = Math.max(1, Math.min(210, Number(goalInput) || 0));
    await setDoc(
      doc(db, "users", auth.currentUser.uid, "challenges", weekId),
      { weekId, goal: g, progress, status, updatedAt: new Date() },
      { merge: true }
    );
    setGoal(g);
  };

  useEffect(() => {
    // Ajout de vérifications pour éviter les erreurs d'exécution
    if (!auth.currentUser || !weekId || goal === null) return;
    setDoc(
      doc(db, "users", auth.currentUser.uid, "challenges", weekId),
      { weekId, goal, progress, status, updatedAt: new Date() },
      { merge: true }
    ).catch(console.error);
  }, [progress, goal, status, weekId]);

  const statusChip =
    status === "reussi"
      ? "bg-green-100 text-green-700"
      : status === "rate"
      ? "bg-red-100 text-red-700"
      : "bg-gray-100 text-gray-700";

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Défi hebdomadaire</h2>
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusChip}`}>
          {status === "reussi" ? "Réussi" : status === "rate" ? "Au‑dessus de l’objectif" : "En cours"}
        </span>
      </div>

      <p className="text-sm text-gray-600">
        Semaine <strong>{weekId}</strong> — {period.start.toLocaleDateString("fr-FR")} →{" "}
        {period.end.toLocaleDateString("fr-FR")}
      </p>

      {goal === null ? (
        <form onSubmit={saveGoal} className="flex items-end gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Objectif (total semaine)</label>
            <input
              type="number"
              min={1}
              max={210}
              value={goalInput}
              onChange={(e) => setGoalInput(parseInt(e.target.value || "0", 10))}
              className="w-28 rounded-md border border-gray-300 bg-white p-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <button className="btn btn-primary">Fixer l’objectif</button>
          <span className="text-xs text-gray-500">Ex : 70 ≈ 10/jour</span>
        </form>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Objectif</span>
            <span className="font-semibold">{goal}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Progression</span>
            <span className="font-semibold">{progress}</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className={`h-3 ${progress <= (goal ?? 0) ? "bg-green-600" : "bg-red-500"}`}
              // Ajout d'une vérification pour la division par zéro
              style={{ width: `${Math.min(100, ((progress / (goal || 1)) * 100))}%` }}
            />
          </div>
          <p className="text-xs text-gray-500">
            Ton total hebdo doit rester ≤ à l’objectif pour valider la semaine.
          </p>
        </div>
      )}
    </section>
  );
}