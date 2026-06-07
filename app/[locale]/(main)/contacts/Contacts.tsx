"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Add01Icon,
  Cancel01Icon,
  Edit01FreeIcons,
  Search01Icon,
  TransactionHistoryIcon,
  UserIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import type {
  ContactApiResponse,
  ContactDto,
  ContactsApiResponse,
} from "@/lib/types";
import ContactFormDialog from "./ContactFormDialog";

type ContactsProps = {
  initialContacts: ContactDto[];
};

export default function Contacts({ initialContacts }: ContactsProps) {
  const t = useTranslations("Contacts");
  const router = useRouter();
  const [contacts, setContacts] = useState(initialContacts);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactDto | null>(null);

  useEffect(() => {
    const abortController = new AbortController();
    const timeout = window.setTimeout(async () => {
      const response = await fetch(
        `/api/users/contacts?search=${encodeURIComponent(search.trim())}`,
        { signal: abortController.signal },
      );
      const result = (await response.json().catch(() => null)) as
        | ContactsApiResponse
        | null;

      if (response.ok && result?.success) {
        setContacts(result.data.contacts);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      abortController.abort();
    };
  }, [search]);

  function startEdit(contact: ContactDto) {
    setEditingContact(contact);
    setDialogOpen(true);
  }

  function resetForm() {
    setEditingContact(null);
    setDialogOpen(false);
  }

  async function handleSave() {
    await router.refresh();

    const refreshed = await fetch(
      `/api/users/contacts?search=${encodeURIComponent(search.trim())}`,
    );
    const refreshedResult = (await refreshed.json().catch(() => null)) as
      | ContactsApiResponse
      | null;

    if (refreshed.ok && refreshedResult?.success) {
      setContacts(refreshedResult.data.contacts);
    }
    
    resetForm();
  }

  async function deleteContact(contact: ContactDto) {
    if (!window.confirm(t("deleteConfirm", { name: contact.name }))) {
      return;
    }

    const response = await fetch(`/api/users/contacts/${contact.id}`, {
      method: "DELETE",
    });
    const result = (await response.json().catch(() => null)) as
      | ContactApiResponse
      | null;

    if (!response.ok || !result?.success) {
      toast.error(result?.message || t("toast.deleteFailed"));
      return;
    }

    toast.success(t("toast.deleted"));
    setContacts((current) =>
      current.filter((item) => item.id !== contact.id),
    );
    router.refresh();
  }

  return (
    <MobileContainer contentClassName="pb-5">
      <div className="flex flex-1 flex-col gap-5">
        <section className="space-y-2 px-1">
          <Badge>{t("eyebrow")}</Badge>
          <div className="space-y-1">
            <h1>{t("title")}</h1>
            <p className="text-muted-foreground">{t("description")}</p>
          </div>
        </section>

        <Button 
          onClick={() => {
            setEditingContact(null);
            setDialogOpen(true);
          }}
          className="w-full"
        >
          <HugeiconsIcon icon={Add01Icon} size={16} />
          {t("create")}
        </Button>

        <InputGroup>
          <InputGroupInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("searchPlaceholder")}
          />
          <InputGroupAddon>
            <HugeiconsIcon icon={Search01Icon} size={18} />
          </InputGroupAddon>
        </InputGroup>

        {contacts.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <HugeiconsIcon icon={UserIcon} />
              </EmptyMedia>
              <EmptyTitle>{t("empty.title")}</EmptyTitle>
              <EmptyDescription>{t("empty.description")}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button asChild className="w-full">
                <Link href="/transactions/new">{t("empty.cta")}</Link>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <section className="space-y-3">
            {contacts.map((contact) => (
              <Card key={contact.id} size="sm">
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                      <HugeiconsIcon icon={UserIcon} size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg">{contact.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {contact.phone
                          ? `+91 ${contact.phone}`
                          : t("noPhone")}
                      </p>
                      {contact.notes ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {contact.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/contacts/${contact.id}`}>
                        <HugeiconsIcon icon={TransactionHistoryIcon} size={16} />
                        {t("ledger")}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(contact)}
                    >
                      <HugeiconsIcon icon={Edit01FreeIcons} size={16} />
                      {t("edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="col-span-2 text-destructive"
                      onClick={() => void deleteContact(contact)}
                    >
                      <HugeiconsIcon icon={Cancel01Icon} size={16} />
                      {t("delete")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        )}

        <ContactFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          contact={editingContact}
          onSave={handleSave}
          search={search}
        />
      </div>
    </MobileContainer>
  );
}
