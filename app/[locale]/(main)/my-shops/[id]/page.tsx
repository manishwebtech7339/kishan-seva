import { redirect } from "next/navigation";
import { connection } from "next/server";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

type EditShopPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditShopPage({ params }: EditShopPageProps) {
  await connection();
  
  const session = await checkSession();
   
  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;

  return <ShopForm shopId={id} />;
}
