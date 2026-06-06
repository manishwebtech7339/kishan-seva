import { notFound, redirect } from "next/navigation";

import TransactionForm from "@/components/shared/TransactionForm";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { CustomerModel, ShopModel, TransactionModel } from "@/db/schemas";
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
  customerId?: { toString(): string } | null;
  billImageUrl?: string | null;
};

export default async function EditTransactionPage({
  params,
}: EditTransactionPageProps) {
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

  const customer = transaction.customerId
    ? await CustomerModel.findOne({
        _id: transaction.customerId,
        userId: session.user.id,
      })
        .select({ name: 1, phone: 1 })
        .lean<{ _id: { toString(): string }; name: string; phone?: string | null } | null>()
    : null;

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
        customerId: customer?._id.toString() ?? "",
        customerName: customer?.name ?? "",
        customerPhone: customer?.phone ?? "",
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
