import AuthGuard from "@/components/AuthGuard";
import BadgesDisplay from "@/components/BadgesDisplay";
import WeeklyChallenge from "@/components/WeeklyChallenge";
import GenerateTestDays from "@/components/GenerateTestDays";

export default function ProfilPage() {
  return (
    <AuthGuard>
      <main className="container-page py-6 space-y-6">
        {/* Header */}
        <div className="card card-p flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Profil</h1>
            <p className="text-sm text-gray-600">
              Tes succès, tes défis, et quelques outils utiles.
            </p>
          </div>
        </div>

        {/* Main content */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Badges + Streak */}
          <section className="card card-p lg:col-span-2">
            <BadgesDisplay />
          </section>

          {/* Weekly challenge */}
          <section className="card card-p">
            <WeeklyChallenge />
          </section>
        </div>

        {/* Dev helpers (optional) */}
        <section className="card card-p">
          <GenerateTestDays />
        </section>
      </main>
    </AuthGuard>
  );
}
