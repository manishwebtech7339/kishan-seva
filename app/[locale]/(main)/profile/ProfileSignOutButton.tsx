"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Logout03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { clearFirebaseMessagingToken } from "@/lib/firebaseMessaging";

export default function ProfileSignOutButton() {
  const router = useRouter();
  const t = useTranslations("Profile");
  const [isPending, setIsPending] = useState(false);

  async function handleSignOut() {
    try {
      setIsPending(true);

      const token = await clearFirebaseMessagingToken();

      if (token) {
        await fetch("/api/users/notification-devices", {
          method: "DELETE",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify({ token }),
        }).catch(() => undefined);
      }

      const response = await authClient.signOut();

      if (response.error) {
        throw new Error(response.error.message || t("logout.failed"));
      }

      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("logout.failed"),
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant="destructive"
       className="w-full"
      onClick={handleSignOut}
      disabled={isPending}
    >
      <HugeiconsIcon icon={Logout03Icon} size={18} />
      {isPending ? t("logout.pending") : t("logout.label")}
    </Button>
  );
}
