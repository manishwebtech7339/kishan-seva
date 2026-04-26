import { startOfMonth } from "date-fns";
import { redirect } from "next/navigation";

import Home, { type HomeTransactionItem } from "@/app/home/Home";
import { dbConnect } from "@/db";
import { checkSession } from "@/db/helper";
import { ShopModel, TransactionModel } from "@/db/schemas";
import { isUserProfileComplete } from "@/lib/common/auth";

export default async function HomePage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  if (!isUserProfileComplete(session.user)) {
    redirect("/profile?onboarding=true");
  }

  await dbConnect();

  const monthStart = startOfMonth(new Date());

  const [shops, recentTransactions, monthlyTransactions] = await Promise.all([
    ShopModel.find({
      ownerId: session.user.id,
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .select({ name: 1 })
      .lean(),
    TransactionModel.find({
      userId: session.user.id,
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(4)
      .lean(),
    TransactionModel.find({
      userId: session.user.id,
      date: { $gte: monthStart },
    })
      .select({ type: 1, amount: 1 })
      .lean(),
  ]);

  const shopNameById = new Map(
    shops.map((shop) => [String(shop._id), shop.name] as const),
  );

  const monthlySummary = monthlyTransactions.reduce(
    (summary, transaction) => {
      if (transaction.type === "income") {
        summary.income += transaction.amount;
      } else {
        summary.expense += transaction.amount;
      }

      return summary;
    },
    {
      income: 0,
      expense: 0,
    },
  );

  const activityItems: HomeTransactionItem[] = recentTransactions.map(
    (transaction) => ({
      id: String(transaction._id),
      category: transaction.category,
      type: transaction.type,
      scope: transaction.scope,
      amount: transaction.amount,
      date: transaction.date.toISOString(),
      note: transaction.note ?? null,
      referenceName: transaction.reference?.name ?? null,
      shopName: transaction.shopId
        ? (shopNameById.get(transaction.shopId) ?? null)
        : null,
    }),
  );

  return (
    <Home
      userName={session.user.name}
      shopCount={shops.length}
      monthlyIncome={monthlySummary.income}
      monthlyExpense={monthlySummary.expense}
      activityItems={activityItems}
    />
  );
}
