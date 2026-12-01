import { redirect } from "next/navigation";
import { ParentPortalClient } from "@/components/parent/ParentPortalClient";
import { getVerifiedProfile } from "@/lib/profile-server";

export const dynamic = "force-dynamic";

export default async function ParentProfilePage() {
  const profile = await getVerifiedProfile(true);
  if (!profile) {
    redirect("/");
  }

  return <ParentPortalClient userProfile={profile} />;
}
