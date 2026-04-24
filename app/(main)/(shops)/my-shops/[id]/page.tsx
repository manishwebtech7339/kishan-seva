import { redirect } from "next/navigation";

import ShopForm from "@/components/shared/ShopForm";
import { checkSession } from "@/db/helper";

type EditShopPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditShopPage({ params }: EditShopPageProps) {
  let session = null;

  try {
    session = await checkSession();
  } catch {
    session = null;
  }

  if (!session?.user) {
    redirect("/auth/start");
  }

  const { id } = await params;

  return <ShopForm shopId={id} />;
}
