import { redirect } from "next/navigation";

import Contacts from "@/app/[locale]/(main)/contacts/Contacts";
import { checkSession } from "@/db/helper";
import { getUserContacts } from "@/lib/contacts.server";

export default async function ContactsPage() {
  const session = await checkSession();

  if (!session?.user) {
    redirect("/");
  }

  const contacts = await getUserContacts(session.user.id);

  return <Contacts initialContacts={contacts} />;
}
