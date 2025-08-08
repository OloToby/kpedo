"use client";

import { useEffect, useMemo, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";
import { todayKey, toDate } from "@/lib/dates";

type DayDoc = { count: number; target: number };
type Badge = "bronze" | "argent" | "or";

// Type pour les données que l'on attend de Firestore
type FirestoreDayData = {
  count?: number;
  target?: number;
};

function computeStreak(daysMap: Map<string, DayDoc>): number {
  let streak = 0;
  // La variable 'cursor' n'est jamais réassignée, donc on peut utiliser 'const'.
  const cursor = toDate(todayKey());
  for (;;) {
    const key = cursor.toISOString().split("T")[0];
    const d = daysMap.get(key);
    // Vérification de l'existence des propriétés avant l'accès
    if (!d || (d.count ?? 0) > (d.target ?? 0)) {
      break;
    }
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function BadgesDisplay() {
  const [badges, setBadges] = useState<Badge[]>([]);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const unsub = onSnapshot(collection(db, "users", user.uid, "days"), (snap) => {
      const map = new Map<string, DayDoc>();
      snap.docs.forEach((d) => {
        // Utilisation du type défini pour les données de Firestore
        const x = d.data() as FirestoreDayData;
        map.set(d.id, { count: Number(x.count) || 0, target: Number(x.target) || 0 });
      });

      const s = computeStreak(map);
      setStreak(s);

      const achieved: Badge[] = [];
      if (s >= 3) achieved.push("bronze");
      if (s >= 7) achieved.push("argent");
      if (s >= 30) achieved.push("or");
      setBadges(achieved);

      setDoc(
        doc(db, "users", user.uid, "meta", "achievements"),
        { badges: achieved, streak: s },
        { merge: true }
      ).catch(console.error);
    });

    return () => unsub();
  }, []);

  const chips = useMemo(() => {
    if (!badges.length) {
      return (
        <span className="text-sm text-gray-600">
          Encore aucun badge. Tu y es presque ! 💪
        </span>
      );
    }
    return (
      <div className="flex flex-wrap gap-2">
        {badges.includes("bronze") && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
            🥉 Bronze
          </span>
        )}
        {badges.includes("argent") && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-900">
            🥈 Argent
          </span>
        )}
        {badges.includes("or") && (
          <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-2.5 py-1 text-xs font-medium text-yellow-900">
            🥇 Or
          </span>
        )}
      </div>
    );
  }, [badges]);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Badges & Streak</h2>
        <div className="inline-flex items-center gap-2 rounded-lg border bg-white px-3 py-1.5">
          <span className="text-sm text-gray-600">Série actuelle</span>
          <span className="rounded-md bg-orange-600 px-2 py-0.5 text-sm font-semibold text-white">
            {streak} j
          </span>
        </div>
      </div>

      {chips}

      <div className="text-xs text-gray-500">
        Objectifs badges : 🥉 3 jours • 🥈 7 jours • 🥇 30 jours consécutifs sous l’objectif.
      </div>
    </section>
  );
}