"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-orange-50 border-t border-orange-100 mt-12">
      <div className="container mx-auto px-4 py-10 grid gap-8 md:grid-cols-3">
        
        {/* Bloc 1 : Branding */}
        <div>
          <h2 className="text-xl font-bold text-orange-700">Kpedo</h2>
          <p className="mt-2 text-sm text-gray-600 max-w-xs">
            Ton compagnon pour réduire la cigarette à ton rythme,
            avec suivi clair et encouragements.
          </p>
        </div>

        {/* Bloc 2 : Navigation */}
        <div>
          <h3 className="font-semibold text-orange-700 mb-3">Navigation</h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li><Link href="/" className="hover:text-orange-600">Accueil</Link></li>
            <li><Link href="/saisie" className="hover:text-orange-600">Saisie</Link></li>
            <li><Link href="/historique" className="hover:text-orange-600">Historique</Link></li>
            <li><Link href="/profil" className="hover:text-orange-600">Profil</Link></li>
          </ul>
        </div>

        {/* Bloc 3 : Contact & Réseaux */}
        <div>
          <h3 className="font-semibold text-orange-700 mb-3">Contact</h3>
          <p className="text-sm text-gray-700">contact@kpedo.app</p>
          <div className="flex gap-3 mt-4">
            <a href="#" className="text-gray-500 hover:text-orange-600" aria-label="Facebook">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22 12a10 10 0 1 0-11.6 9.9v-7h-2v-2.9h2v-2.2c0-2 1.2-3.2 3-3.2.9 0 1.8.1 1.8.1v2h-1c-1 0-1.3.6-1.3 1.2v2h2.4l-.4 2.9h-2v7A10 10 0 0 0 22 12" />
              </svg>
            </a>
            <a href="#" className="text-gray-500 hover:text-orange-600" aria-label="Twitter">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.27 4.27 0 0 0 1.88-2.36 8.48 8.48 0 0 1-2.7 1.03 4.24 4.24 0 0 0-7.3 3.87 12 12 0 0 1-8.7-4.4 4.24 4.24 0 0 0 1.31 5.65 4.21 4.21 0 0 1-1.92-.53v.05a4.25 4.25 0 0 0 3.4 4.16 4.28 4.28 0 0 1-1.91.07 4.25 4.25 0 0 0 3.96 2.94A8.5 8.5 0 0 1 2 19.54 12 12 0 0 0 8.29 21c7.55 0 11.68-6.26 11.68-11.68 0-.18 0-.35-.01-.53A8.35 8.35 0 0 0 22.46 6z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      {/* Bas de page */}
      <div className="bg-orange-100 py-3 text-center text-sm text-gray-600">
        © {new Date().getFullYear()} Kpedo — Tous droits réservés.
      </div>
    </footer>
  );
}
