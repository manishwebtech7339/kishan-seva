import { headers } from "next/headers";
import { redirect } from "next/navigation";

import AuthPhoneFlow from "@/components/shared/AuthPhoneFlow";
import { getAuth } from "@/lib/auth";

export default async function FarmerAuthPage() {
  let session = null;

  try {
    const auth = await getAuth();
    session = await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    session = null;
  }

  if (session?.user) {
    redirect("/home");
  }

  return <AuthPhoneFlow role="farmer" />;
}
