import { redirect } from "next/navigation";

import AuthPhoneFlow from "@/components/shared/AuthPhoneFlow";
import { checkSession } from "@/db/helper";
import { getPostAuthRedirectPath } from "@/lib/common/auth";

type AuthPhonePageProps = {
  searchParams: Promise<{
    intent?: string;
  }>;
};

export default async function AuthPhonePage({
  searchParams,
}: AuthPhonePageProps) {
 

  const  session = await checkSession();
 
  if (session?.user) {
    redirect(await getPostAuthRedirectPath(session.user));
  }

  const { intent } = await searchParams;

  return (
    <AuthPhoneFlow intent={intent === "login" ? "login" : "get-started"} />
  );
}
