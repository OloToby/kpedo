"use client";

import Link from "next/link";
import AwarenessCarousel from "@/components/AwarenessCarousel";
import TodayPreview from "@/components/TodayPreview";
import { useEffect, useState } from "react";
import { onAuthStateChanged, User, signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { CheckCircle, BarChart3, Award, MousePointerClick } from "lucide-react";

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      alert("Connexion Google impossible");
    }
  };

  const features = [
    { icon: <CheckCircle className="w-6 h-6 text-orange-500" />, text: <>Fixe ton <b>quota</b> quotidien.</> },
    { icon: <MousePointerClick className="w-6 h-6 text-orange-500" />, text: <>1 clic par cigarette, suivi en <b>temps réel</b>.</> },
    { icon: <BarChart3 className="w-6 h-6 text-orange-500" />, text: <><b>Graphiques</b> clairs pour voir tes progrès.</> },
    { icon: <Award className="w-6 h-6 text-orange-500" />, text: <><b>Badges</b> et <b>défis</b> motivants.</> },
  ];

  const steps = [
    { n: 1, t: "Définis ton quota", d: "Choisis un objectif simple, verrouillé jusqu'à demain." },
    { n: 2, t: "Enregistre facilement", d: "Chaque cigarette ajoutée en 1 clic." },
    { n: 3, t: "Visualise tes progrès", d: "Graphiques et historique clairs." },
    { n: 4, t: "Célèbre tes réussites", d: "Gagne des badges en restant sous l'objectif." },
  ];

  return (
    <main className="space-y-14 py-8">
      {/* HERO */}
      <section className="container-page">
        <div className="grid min-h-[calc(100vh-8rem)] items-center gap-8 md:grid-cols-2">
          {/* Texte + CTA */}
          <div className="space-y-6">
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">
              Réduis la cigarette,{" "}
              <span className="text-orange-600">garde le contrôle</span>.
            </h1>
            <p className="text-gray-600 text-lg">
              <strong>Kpedo</strong> t’aide à avancer à ton rythme grâce à un suivi simple, visuel et motivant.
            </p>
            <div className="flex flex-wrap gap-3">
              {user ? (
                <>
                  <Link href="/saisie" className="btn btn-primary">
                    Commencer la journée
                  </Link>
                  <Link href="/historique" className="btn btn-ghost">
                    Voir l’historique
                  </Link>
                </>
              ) : (
                <button className="btn btn-primary" onClick={login}>
                  Se connecter avec Google
                </button>
              )}
            </div>

            {/* Features en cartes */}
            <div className="grid gap-3 md:grid-cols-2 mt-4">
              {features.map((f, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-colors hover:bg-orange-50 hover:border-orange-300"
                >
                  {f.icon}
                  <span className="text-sm text-gray-700">{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Carte dynamique */}
          <div className="relative">
            <TodayPreview />
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section className="container-page">
        <h2 className="text-2xl font-bold mb-6">Comment ça marche ?</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <div key={s.n} className="card card-p text-center">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 text-white font-bold">
                {s.n}
              </div>
              <h3 className="font-semibold">{s.t}</h3>
              <p className="text-sm text-gray-600">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CARROUSEL */}
      <section className="container-page">
        <AwarenessCarousel />
      </section>

      {/* VALEUR + CTA */}
      <section className="container-page">
        <div className="card card-p text-center space-y-4">
          <h3 className="text-xl font-semibold">Pourquoi choisir Kpedo ?</h3>
          <p className="text-gray-600">
            Un outil simple, motivant et accessible sur tous tes appareils pour t’accompagner vers moins de cigarettes, sans pression.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            {user ? (
              <Link href="/saisie" className="btn btn-primary">
                Je commence aujourd’hui
              </Link>
            ) : (
              <button onClick={login} className="btn btn-primary">
                Se connecter
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
