import { redirect } from "next/navigation";

import AuthPhoneFlow from "@/components/shared/AuthPhoneFlow";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { AuthUserModel } from "@/db/schemas";
import { getPostAuthRedirectPath } from "@/lib/common/auth";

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
    await dbConnect();

    const user = await AuthUserModel.findOne({
      id: session.user.id,
    })
      .select("name phone address -_id")
      .lean();

    redirect(getPostAuthRedirectPath(user ?? session.user));
  }

  const { intent } = await searchParams;

  return (
    <AuthPhoneFlow intent={intent === "login" ? "login" : "get-started"} />
  );
}
