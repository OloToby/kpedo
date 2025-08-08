import AuthGuard from "@/components/AuthGuard";
import DailyEntry from "@/components/DailyEntry";

export default function SaisiePage() {
  return (
    <AuthGuard>
      <main className="mx-auto max-w-2xl p-6">
        <DailyEntry />
      </main>
    </AuthGuard>
  );
}
