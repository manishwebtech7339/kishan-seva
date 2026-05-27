import { Suspense } from "react";
import { redirect } from "next/navigation";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

type EditShopPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function EditShopPage({ params }: EditShopPageProps) {
  return (
    <Suspense fallback={null}>
      <EditShopPageContent params={params} />
    </Suspense>
  );
}

async function EditShopPageContent({ params }: EditShopPageProps) {
  
  const session = await checkSession();
   
  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;

  return <ShopForm shopId={id} />;
}
