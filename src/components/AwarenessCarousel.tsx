"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

/** Images (dans public/awareness/) */
const items = [
  { src: "/awareness/lungs.png",     caption: "Le tabagisme endommage les poumons et réduit la capacité respiratoire." },
  { src: "/awareness/heart.png",     caption: "Risque accru d’AVC et de maladies cardiovasculaires." },
  { src: "/awareness/skin.png",      caption: "Vieillissement prématuré de la peau et teint terne." },
  { src: "/awareness/teeth.png",     caption: "Jaunissement des dents et mauvaise haleine." },
  { src: "/awareness/pregnancy.png", caption: "Danger pour le fœtus pendant la grossesse." },
];

export default function AwarenessCarousel() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const [visible, setVisible] = useState(3);           // 3 desktop, 1 mobile
  const [slideW, setSlideW] = useState(0);             // largeur d’une slide
  const [index, setIndex] = useState(0);               // index courant pour l’animation
  const [animate, setAnimate] = useState(true);        // activer la transition CSS

  // Dupliquer la liste pour un loop sans “saut”
  const loopItems = useMemo(() => [...items, ...items], []);

  // Choisir 1 ou 3 visibles selon la largeur
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 640px)"); // < sm
    const apply = () => setVisible(mql.matches ? 1 : 3);
    apply();
    mql.addEventListener("change", apply);
    return () => mql.removeEventListener("change", apply);
  }, []);

  // Recalc slide width on resize
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const el = containerRef.current;
      if (!el) return;
      setSlideW(el.clientWidth / visible);
    });
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [visible]);

  // Avance auto
  useEffect(() => {
    if (!slideW) return;
    const id = setInterval(() => {
      setIndex((i) => i + 1);
      setAnimate(true);
    }, 2600);
    return () => clearInterval(id);
  }, [slideW]);

  // Appliquer transform/transition
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // quand on a défilé un “tour” complet, reset sans transition
    const total = items.length; // longueur du bloc original
    if (index > total) {
      // FIN de l’anim → reset instantanément sur le clone équivalent
      setAnimate(false);
      setIndex(1); // revient sur 1 (équiv à 0 mais sans flash)
      return;
    }

    track.style.transition = animate ? "transform 600ms ease" : "none";
    track.style.transform = `translateX(-${index * slideW}px)`;
  }, [index, animate, slideW]);

  // Quand on vient de couper la transition (reset), relancer l’animation proprement
  useEffect(() => {
    if (!animate) {
      const t = setTimeout(() => setAnimate(true), 20);
      return () => clearTimeout(t);
    }
  }, [animate]);

  return (
    <section className="w-full py-6">
      <h3 className="mb-3 px-4 text-xl font-semibold">Sensibilisation</h3>
      <p className="mb-4 px-4 text-sm text-gray-600">
        Informez‑vous sur les effets néfastes du tabac. Prenez conscience, progressez, et réduisez.
      </p>

      {/* Container plein écran, pas de scrollbar */}
      <div
        ref={containerRef}
        className="w-full overflow-hidden px-4"
        aria-roledescription="carousel"
      >
        {/* Track qui translateX */}
        <div ref={trackRef} className="flex gap-4 will-change-transform">
          {loopItems.map((it, i) => (
            <figure
              key={`${it.src}-${i}`}
              className="shrink-0 rounded-xl border bg-white shadow-sm"
              style={{ width: slideW }} // calc w = container/visible
            >
              <div className="relative w-full aspect-square overflow-hidden rounded-t-xl">
                <Image
                  src={it.src}
                  alt={it.caption}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, 33vw"
                  priority={i < 3}
                />
              </div>
              <figcaption className="p-3 text-sm text-gray-700">
                {it.caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      <p className="mt-3 px-4 text-xs text-gray-500">
        Sources : OMS / Ministère de la Santé (images à titre informatif).
      </p>
    </section>
  );
}
