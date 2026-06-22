"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { formatCurrency } from "@/lib/formatCurrency";
import type {
  ContactApiResponse,
  ContactDto,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import ContactFormDialog from "./ContactFormDialog";

type ContactsProps = {
  initialContacts: ContactDto[];
};

export default function Contacts({ initialContacts }: ContactsProps) {
  const t = useTranslations("Contacts");
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<ContactDto | null>(null);

  const filteredData = search.trim().length > 0
    ? initialContacts.filter((c) => {
        const searchLower = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(searchLower) ||
          c.phone?.includes(searchLower)
        );
      })
    : initialContacts;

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
    // Update initialContacts through router refresh will reload the page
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

        {filteredData.length === 0 ? (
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
            {filteredData.map((c) => (
              <Card key={c.id} size="sm">
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                      <HugeiconsIcon icon={UserIcon} size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg capitalize">{c.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {c.phone
                          ? `+91 ${c.phone}`
                          : t("noPhone")}
                      </p>
                      <div className="mt-2">
                        <p
                          className={cn(
                            "text-xs font-medium",
                            c.pendingBalance > 0
                              ? "text-primary"
                              : c.pendingBalance < 0
                                ? "text-destructive"
                                : "text-muted-foreground",
                          )}
                        >
                          {c.pendingBalance > 0
                            ? t("balance.youWillGet")
                            : c.pendingBalance < 0
                              ? t("balance.youNeedToGive")
                              : t("balance.settled")}
                        </p>
                        {c.pendingBalance !== 0 ? (
                          <p
                            className={cn(
                              "text-sm font-semibold",
                              c.pendingBalance > 0
                                ? "text-primary"
                                : "text-destructive",
                            )}
                          >
                            {t("balance.pendingAmount", {
                              amount: formatCurrency({
                                amount: Math.abs(c.pendingBalance),
                              }),
                            })}
                          </p>
                        ) : null}
                      </div>
                      {c.notes ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {c.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/contacts/${c.id}`}>
                        <HugeiconsIcon icon={TransactionHistoryIcon} size={16} />
                        {t("ledger")}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(c)}
                    >
                      <HugeiconsIcon icon={Edit01FreeIcons} size={16} />
                      {t("edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="col-span-2 text-destructive"
                      onClick={() => void deleteContact(c)}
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
