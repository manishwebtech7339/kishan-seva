import { redirect } from "next/navigation";
import { connection } from "next/server";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

export default async function NewShopPage() {
  await connection();
  

  const  session = await checkSession();
 
  if (!session?.user) {
    redirect("/");
  }

  return <ShopForm />;
}
