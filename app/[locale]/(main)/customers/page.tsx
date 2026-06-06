import { redirect } from "next/navigation";

import Customers from "@/app/[locale]/(main)/customers/Customers";
import { checkSession } from "@/db/helper";
import { getUserCustomers } from "@/lib/customers.server";

export default async function CustomersPage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const customers = await getUserCustomers(session.user.id);

  return <Customers initialCustomers={customers} />;
}
