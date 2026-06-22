import "server-only";

import type { ClientSession } from "mongoose";

import { ContactModel } from "@/db/schemas";
import type { TransactionType } from "@/lib/types";

type ContactBalanceChange = {
  contactId?: string | null;
  type: TransactionType;
  amount: number;
  direction: 1 | -1;
};

type ContactBalanceDelta = {
  totalGiven: number;
  totalReceived: number;
  pendingBalance: number;
};

export async function applyContactBalanceChanges({
  userId,
  changes,
  session,
}: {
  userId: string;
  changes: ContactBalanceChange[];
  session?: ClientSession;
}) {
  const deltasByContactId = new Map<string, ContactBalanceDelta>();

  for (const change of changes) {
    const contactId = change.contactId?.trim();

    if (!contactId) {
      continue;
    }

    const amountDelta = change.amount * change.direction;
    const current = deltasByContactId.get(contactId) ?? {
      totalGiven: 0,
      totalReceived: 0,
      pendingBalance: 0,
    };

    if (change.type === "expense") {
      current.totalGiven += amountDelta;
      current.pendingBalance += amountDelta;
    } else {
      current.totalReceived += amountDelta;
      current.pendingBalance -= amountDelta;
    }

    deltasByContactId.set(contactId, current);
  }

  const operations = Array.from(deltasByContactId.entries())
    .filter(([, delta]) =>
      delta.totalGiven !== 0 ||
      delta.totalReceived !== 0 ||
      delta.pendingBalance !== 0
    )
    .map(([contactId, delta]) => ({
      updateOne: {
        filter: {
          _id: contactId,
          userId,
        },
        update: {
          $inc: delta,
        },
      },
    }));

  if (operations.length === 0) {
    return;
  }

  await ContactModel.bulkWrite(operations, { session });
}
