import Transactions from "@/app/[locale]/(main)/transactions/Transactions";
import { dbConnect } from "@/db";
import { ShopModel, TransactionModel } from "@/db/schemas";

type TransactionsHistorySectionProps = {
  userId: string;
};

export default async function TransactionsHistorySection({
  userId,
}: TransactionsHistorySectionProps) {
  await dbConnect();

  const [shops, transactions] = await Promise.all([
    ShopModel.find({
      ownerId: userId,
    })
      .sort({ name: 1, createdAt: -1 })
      .select({ name: 1 })
      .lean(),
    TransactionModel.find({
      userId,
    })
      .sort({ date: -1, createdAt: -1 })
      .lean(),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );

  return (
    <Transactions
      shops={shops.map((shop) => ({
        id: String(shop._id),
        name: shop.name,
      }))}
      transactions={transactions.map((transaction) => ({
        id: String(transaction._id),
        amount: transaction.amount,
        category: transaction.category,
        type: transaction.type,
        scope: transaction.scope,
        date: transaction.date.toISOString(),
        note: transaction.note ?? null,
        shopId: transaction.shopId ?? null,
        shopName: transaction.shopId
          ? (shopNameById.get(String(transaction.shopId)) ?? null)
          : null,
        referenceName: transaction.reference?.name ?? null,
        referencePhone: transaction.reference?.phone ?? null,
      }))}
    />
  );
}
