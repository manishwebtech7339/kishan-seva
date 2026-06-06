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
import { Textarea } from "@/components/ui/textarea";
import type {
  CustomerApiResponse,
  CustomerDto,
  CustomersApiResponse,
} from "@/lib/types";

type CustomersProps = {
  initialCustomers: CustomerDto[];
};

type CustomerFormState = {
  name: string;
  phone: string;
  notes: string;
};

const emptyForm: CustomerFormState = {
  name: "",
  phone: "",
  notes: "",
};

export default function Customers({ initialCustomers }: CustomersProps) {
  const t = useTranslations("Customers");
  const router = useRouter();
  const [customers, setCustomers] = useState(initialCustomers);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<CustomerFormState>(emptyForm);
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const abortController = new AbortController();
    const timeout = window.setTimeout(async () => {
      const response = await fetch(
        `/api/users/customers?search=${encodeURIComponent(search.trim())}`,
        { signal: abortController.signal },
      );
      const result = (await response.json().catch(() => null)) as
        | CustomersApiResponse
        | null;

      if (response.ok && result?.success) {
        setCustomers(result.data.customers);
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      abortController.abort();
    };
  }, [search]);

  function startEdit(customer: CustomerDto) {
    setEditingCustomerId(customer.id);
    setForm({
      name: customer.name,
      phone: customer.phone ?? "",
      notes: customer.notes ?? "",
    });
  }

  function resetForm() {
    setEditingCustomerId(null);
    setForm(emptyForm);
  }

  async function saveCustomer() {
    setIsSubmitting(true);

    try {
      const response = await fetch(
        editingCustomerId
          ? `/api/users/customers/${editingCustomerId}`
          : "/api/users/customers",
        {
          method: editingCustomerId ? "PUT" : "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const result = (await response.json().catch(() => null)) as
        | CustomerApiResponse
        | null;

      if (!response.ok || !result?.success) {
        toast.error(result?.message || t("toast.saveFailed"));
        return;
      }

      toast.success(
        editingCustomerId ? t("toast.updated") : t("toast.created"),
      );
      resetForm();
      router.refresh();

      const refreshed = await fetch(
        `/api/users/customers?search=${encodeURIComponent(search.trim())}`,
      );
      const refreshedResult = (await refreshed.json().catch(() => null)) as
        | CustomersApiResponse
        | null;

      if (refreshed.ok && refreshedResult?.success) {
        setCustomers(refreshedResult.data.customers);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function deleteCustomer(customer: CustomerDto) {
    if (!window.confirm(t("deleteConfirm", { name: customer.name }))) {
      return;
    }

    const response = await fetch(`/api/users/customers/${customer.id}`, {
      method: "DELETE",
    });
    const result = (await response.json().catch(() => null)) as
      | CustomerApiResponse
      | null;

    if (!response.ok || !result?.success) {
      toast.error(result?.message || t("toast.deleteFailed"));
      return;
    }

    toast.success(t("toast.deleted"));
    setCustomers((current) =>
      current.filter((item) => item.id !== customer.id),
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

        <Card>
          <CardContent className="space-y-3">
            <div className="grid gap-3">
              <Input
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
                placeholder={t("fields.name")}
              />
              <InputGroup>
                <InputGroupAddon>+91</InputGroupAddon>
                <InputGroupInput
                  value={form.phone}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                  inputMode="numeric"
                  maxLength={10}
                  placeholder={t("fields.phone")}
                />
              </InputGroup>
              <Textarea
                value={form.notes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
                placeholder={t("fields.notes")}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {editingCustomerId ? (
                <Button type="button" variant="outline" onClick={resetForm}>
                  <HugeiconsIcon icon={Cancel01Icon} size={16} />
                  {t("cancel")}
                </Button>
              ) : null}
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={() => void saveCustomer()}
                className={editingCustomerId ? "" : "col-span-2"}
              >
                <HugeiconsIcon icon={editingCustomerId ? Edit01FreeIcons : Add01Icon} size={16} />
                {isSubmitting
                  ? t("saving")
                  : editingCustomerId
                    ? t("update")
                    : t("create")}
              </Button>
            </div>
          </CardContent>
        </Card>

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

        {customers.length === 0 ? (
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
            {customers.map((customer) => (
              <Card key={customer.id} size="sm">
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="grid size-11 shrink-0 place-content-center rounded-2xl bg-primary/10 text-primary">
                      <HugeiconsIcon icon={UserIcon} size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg">{customer.name}</h2>
                      <p className="text-sm text-muted-foreground">
                        {customer.phone
                          ? `+91 ${customer.phone}`
                          : t("noPhone")}
                      </p>
                      {customer.notes ? (
                        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                          {customer.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/customers/${customer.id}`}>
                        <HugeiconsIcon icon={TransactionHistoryIcon} size={16} />
                        {t("ledger")}
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => startEdit(customer)}
                    >
                      <HugeiconsIcon icon={Edit01FreeIcons} size={16} />
                      {t("edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="col-span-2 text-destructive"
                      onClick={() => void deleteCustomer(customer)}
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
      </div>
    </MobileContainer>
  );
}
