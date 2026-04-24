import { redirect } from "next/navigation";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

export default async function NewShopPage() {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (!session?.user) {
    redirect("/auth/start");
  }

  return <ShopForm />;
}
