import { redirect } from "next/navigation";

import AuthPhoneFlow from "@/components/shared/AuthPhoneFlow";
import { checkSession } from "@/db/helper";

export default async function FarmerAuthPage() {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (session?.user) {
    redirect("/home");
  }

  return <AuthPhoneFlow role="farmer" />;
}
