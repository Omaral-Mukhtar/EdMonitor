import { redirect } from "next/navigation";
import { TopNav } from "@/components/layout/TopNav";
import { StudentPlannerShell } from "@/components/planner/StudentPlannerShell";
import { getVerifiedProfile } from "@/lib/profile-server";

export const dynamic = "force-dynamic";

export default async function StudentPlannerPage() {
  const profile = await getVerifiedProfile(true);
  if (!profile) {
    redirect("/");
  }

  return (
    <div className="drafting-grid flex min-h-screen flex-col">
      <TopNav profile={profile} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:py-8">
        <StudentPlannerShell userId={profile.id} />
      </main>
    </div>
  );
}
