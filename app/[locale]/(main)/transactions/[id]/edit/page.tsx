import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";

import TransactionForm from "@/components/shared/TransactionForm";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel, TransactionModel } from "@/db/schemas";
import type {
  TransactionCategory,
  TransactionScope,
  TransactionType,
} from "@/lib/types";

type EditTransactionPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type TransactionRecord = {
  _id: { toString(): string };
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  scope: TransactionScope;
  date: Date;
  note?: string | null;
  shopId?: string | null;
  reference?: {
    name?: string | null;
    phone?: string | null;
  } | null;
  billImageUrl?: string | null;
};

export default async function EditTransactionPage({
  params,
}: EditTransactionPageProps) {
  await connection();

  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;

  await dbConnect();

  const [shops, transaction] = await Promise.all([
    ShopModel.find({
      ownerId: session.user.id,
    })
      .sort({ name: 1, createdAt: -1 })
      .select({ name: 1 })
      .lean(),
    TransactionModel.findOne({
      _id: id,
      userId: session.user.id,
    }).lean<TransactionRecord | null>(),
  ]);

  if (!transaction) {
    notFound();
  }

  return (
    <TransactionForm
      transactionId={transaction._id.toString()}
      initialValues={{
        scope: transaction.scope,
        shopId: transaction.scope === "shop" ? transaction.shopId ?? "" : "",
        type: transaction.type,
        amount: transaction.amount,
        category: transaction.category,
        date: transaction.date.toISOString().slice(0, 10),
        referenceName: transaction.reference?.name ?? "",
        referencePhone: transaction.reference?.phone ?? "",
        note: transaction.note ?? "",
        billImageUrl: transaction.billImageUrl ?? "",
      }}
      shops={shops.map((shop) => ({
        id: String(shop._id),
        name: shop.name,
      }))}
    />
  );
}
