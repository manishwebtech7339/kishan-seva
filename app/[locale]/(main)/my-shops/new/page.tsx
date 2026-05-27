import { Suspense } from "react";
import { redirect } from "next/navigation";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

export default function NewShopPage() {
  return (
    <Suspense fallback={null}>
      <NewShopPageContent />
    </Suspense>
  );
}

async function NewShopPageContent() {
  

  const  session = await checkSession();
 
  if (!session?.user) {
    redirect("/");
  }

  return <ShopForm />;
}
