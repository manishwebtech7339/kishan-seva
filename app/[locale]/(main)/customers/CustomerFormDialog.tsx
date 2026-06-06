"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Add01Icon,
  Cancel01Icon,
  Edit01FreeIcons,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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

type CustomerFormState = {
  name: string;
  phone: string;
  notes: string;
};

type CustomerFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: CustomerDto | null;
  onSave: () => void;
  search: string;
};

const emptyForm: CustomerFormState = {
  name: "",
  phone: "",
  notes: "",
};

export default function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  onSave,
  search,
}: CustomerFormDialogProps) {
  const t = useTranslations("Customers");
  const [form, setForm] = useState<CustomerFormState>(
    customer ? {
      name: customer.name,
      phone: customer.phone ?? "",
      notes: customer.notes ?? "",
    } : emptyForm
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = Boolean(customer);

  function resetForm() {
    setForm(emptyForm);
    onOpenChange(false);
  }

  async function saveCustomer() {
    setIsSubmitting(true);

    try {
      const response = await fetch(
        customer
          ? `/api/users/customers/${customer.id}`
          : "/api/users/customers",
        {
          method: customer ? "PUT" : "POST",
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
        customer ? t("toast.updated") : t("toast.created"),
      );
      resetForm();
      onSave();
    } finally {
      setIsSubmitting(false);
    }
  }


  useEffect(() => {
    if (customer) {
      setForm({
        name: customer.name,
        phone: customer.phone ?? "",
        notes: customer.notes ?? "",
      });
    }
  }, [customer]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t("dialog.title.edit") : t("dialog.title.add")}
          </DialogTitle>
        </DialogHeader>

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

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={() => void saveCustomer()}
          >
            <HugeiconsIcon icon={isEditing ? Edit01FreeIcons : Add01Icon} size={16} />
            {isSubmitting
              ? t("saving")
              : isEditing
                ? t("update")
                : t("create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
