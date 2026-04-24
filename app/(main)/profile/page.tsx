import { redirect } from "next/navigation";

import AccountProfileForm from "@/components/shared/AccountProfileForm";
import { checkSession } from "@/db/helper";

export default async function ProfilePage() {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (!session?.user) {
    redirect("/auth/start");
  }

  return <AccountProfileForm phone={session.user.phone} />;
}
