import { redirect } from "next/navigation";
import { connection } from "next/server";

import TransactionForm from "@/components/shared/TransactionForm";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";

export default async function NewTransactionPage() {
  await connection();

  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  await dbConnect();
  const shops = await ShopModel.find({
    ownerId: session.user.id,
  })
    .sort({ name: 1, createdAt: -1 })
    .select({ name: 1 })
    .lean();

  return (
    <TransactionForm
      shops={shops.map((shop) => ({
        id: String(shop._id),
        name: shop.name,
      }))}
    />
  );
}
