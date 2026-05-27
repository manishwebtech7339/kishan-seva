import { Suspense } from "react";
import { redirect } from "next/navigation";

import TransactionForm from "@/components/shared/TransactionForm";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel } from "@/db/schemas";

export default function NewTransactionPage() {
  return (
    <Suspense fallback={null}>
      <NewTransactionPageContent />
    </Suspense>
  );
}

async function NewTransactionPageContent() {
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
