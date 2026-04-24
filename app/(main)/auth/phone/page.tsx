import { redirect } from "next/navigation";

import AuthPhoneFlow from "@/components/shared/AuthPhoneFlow";
import { checkSession } from "@/db/helper";

type AuthPhonePageProps = {
  searchParams: Promise<{
    intent?: string;
  }>;
};

export default async function AuthPhonePage({
  searchParams,
}: AuthPhonePageProps) {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (session?.user) {
    redirect("/home");
  }

  const { intent } = await searchParams;

  return (
    <AuthPhoneFlow intent={intent === "login" ? "login" : "get-started"} />
  );
}
