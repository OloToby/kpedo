"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Fermer le menu utilisateur si clic extérieur / ESC
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => e.key === "Escape" && setUserMenuOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUserMenuOpen(false);
    } catch (e) {
      console.error(e);
    }
  };

  const initials = (u: User | null) => {
    const n = u?.displayName || u?.email || "Utilisateur";
    return n
      .replace(/@.*/, "")
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
      <div className="container-page flex h-14 items-center justify-between">
        {/* Brand */}
        <Link href="/" className="text-lg font-semibold text-gray-900">
          Kpedo
        </Link>

        {/* NAV DESKTOP — affichée seulement si NON connecté */}
        {!user && (
          <nav className="hidden gap-2 sm:flex ml-auto">
            <Link className="nav-a" href="/saisie">Saisie</Link>
            <Link className="nav-a" href="/historique">Historique</Link>
            <Link className="nav-a" href="/profil">Profil</Link>
          </nav>
        )}

        {/* Côté droit : Avatar (si connecté) sinon hamburger (mobile) */}
        <div className="flex items-center gap-2">
          {/* Avatar = sur desktop ET mobile si connecté */}
          {user && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm hover:bg-gray-50"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-600 text-white text-xs font-semibold">
                  {initials(user)}
                </span>
                <span className="hidden sm:inline max-w-[200px] truncate text-gray-700">
                  {user.displayName || user.email}
                </span>
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-gray-500">
                  <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </button>

              {/* Même menu utilisateur sur desktop ET mobile */}
              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border bg-white shadow-lg ring-1 ring-black/5"
                >
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-xs text-gray-500">Connecté</p>
                  </div>
                  <div className="my-1 h-px bg-gray-100" />
                  <Link
                    href="/saisie"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-sm hover:bg-gray-50"
                    role="menuitem"
                  >
                    📝 Saisie du jour
                  </Link>
                  <Link
                    href="/historique"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-sm hover:bg-gray-50"
                    role="menuitem"
                  >
                    📈 Historique
                  </Link>
                  <Link
                    href="/profil"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-3 py-2 text-sm hover:bg-gray-50"
                    role="menuitem"
                  >
                    🏅 Profil & badges
                  </Link>
                  <div className="my-1 h-px bg-gray-100" />
                  <button
                    onClick={handleLogout}
                    className="block w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    role="menuitem"
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Hamburger — seulement si NON connecté et en mobile */}
          {!user && (
            <button
              className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200"
              aria-label="Ouvrir le menu"
              aria-expanded={navOpen}
              onClick={() => setNavOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-gray-700">
                {navOpen ? (
                  <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                ) : (
                  <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* PANNEAU MOBILE — seulement quand NON connecté */}
      {!user && (
        <div
          className={`sm:hidden border-t bg-white transition-[max-height] duration-300 overflow-hidden ${
            navOpen ? "max-h-96" : "max-h-0"
          }`}
        >
          <div className="container-page py-3">
            <nav className="flex flex-col gap-1">
              <Link className="nav-a" href="/saisie" onClick={() => setNavOpen(false)}>Saisie</Link>
              <Link className="nav-a" href="/historique" onClick={() => setNavOpen(false)}>Historique</Link>
              <Link className="nav-a" href="/profil" onClick={() => setNavOpen(false)}>Profil</Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
