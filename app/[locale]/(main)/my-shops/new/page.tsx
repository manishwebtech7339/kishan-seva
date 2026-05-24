import { redirect } from "next/navigation";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

export default async function NewShopPage() {
  

  const  session = await checkSession();
 
  if (!session?.user) {
    redirect("/");
  }

  return <ShopForm />;
}
