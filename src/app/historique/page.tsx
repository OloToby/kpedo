"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { auth, db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  documentId,
} from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import ProgressChart from "@/components/ProgressChart";
import AuthGuard from "@/components/AuthGuard";

type DayRow = {
  id: string;      // YYYY-MM-DD
  date: string;    // = id
  count: number;   // cigarettes consommées
  target: number;  // objectif du jour
};

// Type pour les données que l'on attend de Firestore
type FirestoreDayData = {
  count?: number;
  target?: number;
};

type WindowOpt = "7" | "30" | "all";

export default function HistoriquePage() {
  const [data, setData] = useState<DayRow[]>([]);
  const [win, setWin] = useState<WindowOpt>("30");

  // vrai état de chargement pour la 1ère réponse Firestore
  const [loading, setLoading] = useState(true);
  const [firstSnap, setFirstSnap] = useState(false);

  // on garde l'unsubscribe Firestore pour le nettoyer proprement
  const unsubDaysRef = useRef<null | (() => void)>(null);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => {
      // (re)nettoie l'ancien listener si on change d'utilisateur
      if (unsubDaysRef.current) {
        unsubDaysRef.current();
        unsubDaysRef.current = null;
      }

      if (!u) {
        // pas connecté → plus de chargement, pas de listener
        setData([]);
        setLoading(false);
        setFirstSnap(true);
        return;
      }

      // on s'apprête à charger les données de l'utilisateur
      setLoading(true);
      setFirstSnap(false);

      const q = query(
        collection(db, "users", u.uid, "days"),
        orderBy(documentId(), "asc")
      );

      unsubDaysRef.current = onSnapshot(
        q,
        (snap) => {
          const rows: DayRow[] = snap.docs.map((d) => {
            // Utilisation du type défini pour les données de Firestore
            const x = d.data() as FirestoreDayData;
            return {
              id: d.id,
              date: d.id,
              count: Number(x.count) || 0,
              target: Number(x.target) || 0,
            };
          });
          setData(rows);
          setLoading(false);
          setFirstSnap(true);
        },
        (err) => {
          console.error("Firestore error:", err);
          setLoading(false);
          setFirstSnap(true);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubDaysRef.current) {
        unsubDaysRef.current();
        unsubDaysRef.current = null;
      }
    };
  }, []);

  // Filtrage 7/30/tout
  const filtered = useMemo(() => {
    if (win === "all") return data;
    const n = win === "7" ? 7 : 30;
    return data.slice(-n);
  }, [data, win]);

  // Données pour le graphe (le composant accepte {date, count} ou {date, cigarettes})
  const chartData = useMemo(
    () => filtered.map(({ date, count, target }) => ({ date, count, target })),
    [filtered]
  );

  const showEmpty = firstSnap && !loading && filtered.length === 0;

  return (
    <AuthGuard>
      <main className="container-page py-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold">Historique</h1>
          <div className="inline-flex rounded-lg border bg-white p-1 shadow-sm">
            {[
              { k: "7", label: "7 j" },
              { k: "30", label: "30 j" },
              { k: "all", label: "Tout" },
            ].map((o) => (
              <button
                key={o.k}
                onClick={() => setWin(o.k as WindowOpt)}
                className={`rounded-md px-3 py-1.5 text-sm transition ${
                  win === o.k
                    ? "bg-orange-600 text-white"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="card card-p">Chargement…</div>
        ) : showEmpty ? (
          <div className="card card-p">
            <p className="text-gray-700">
              Aucune donnée pour l’instant. Va sur <strong>Saisie</strong> pour définir ton
              quota et enregistrer ta journée.
            </p>
          </div>
        ) : (
          <>
            <div className="card card-p mb-6">
              <ProgressChart data={chartData} />
            </div>

            {/* Desktop: tableau */}
            <div className="card card-p overflow-x-auto hidden md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th className="th">Date</th>
                    <th className="th">Consommation</th>
                    <th className="th">Objectif</th>
                    <th className="th">Progression</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => {
                    const pct =
                      row.target > 0 ? Math.min(100, (row.count / row.target) * 100) : 0;
                    const good = pct <= 100;
                    return (
                      <tr key={row.id} className="border-t">
                        <td className="td">{row.date}</td>
                        <td className="td">{row.count}</td>
                        <td className="td">{row.target}</td>
                        <td className="td">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-40 overflow-hidden rounded-full bg-gray-200">
                              <div
                                className={`h-2 rounded-full ${
                                  good ? "bg-green-500" : "bg-red-500"
                                }`}
                                style={{ width: `${Math.min(pct, 100)}%` }}
                              />
                            </div>
                            <span className={`badge ${good ? "badge-green" : "badge-red"}`}>
                              {pct.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile: cartes */}
            <ul className="md:hidden space-y-3">
              {filtered
                .slice()
                .reverse()
                .map((row) => {
                  const pct =
                    row.target > 0 ? Math.min(100, (row.count / row.target) * 100) : 0;
                  const good = pct <= 100;
                  return (
                    <li key={row.id} className="card card-p">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">{row.date}</div>
                        <span className={`badge ${good ? "badge-green" : "badge-red"}`}>
                          {pct.toFixed(0)}%
                        </span>
                      </div>

                      <div className="mt-2 grid grid-cols-2 gap-3 text-sm text-gray-700">
                        <div>
                          <div className="text-gray-500">Conso</div>
                          <div className="font-medium">{row.count}</div>
                        </div>
                        <div>
                          <div className="text-gray-500">Objectif</div>
                          <div className="font-medium">{row.target}</div>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                          <div
                            className={`h-2 rounded-full ${
                              good ? "bg-green-500" : "bg-red-500"
                            }`}
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
            </ul>
          </>
        )}
      </main>
    </AuthGuard>
  );
}