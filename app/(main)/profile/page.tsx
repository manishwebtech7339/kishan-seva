import { redirect } from "next/navigation";

import AccountProfileForm from "@/components/shared/AccountProfileForm";
import { checkSession } from "@/db/helper";

export default async function ProfilePage() {
  

  const session = await checkSession();
  

  if (!session?.user) {
    redirect("/");
  }

  return <AccountProfileForm phone={session.user.phone} />;
}
