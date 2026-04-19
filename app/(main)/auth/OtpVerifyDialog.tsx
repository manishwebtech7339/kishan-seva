"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function OtpVerifyDialog({
  open,
  onClose,
  phone,
}: {
  open: boolean;
  onClose: () => void;
  phone: string;
}) {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function handleVerify() {
    if (otp.length < 4) return;

    try {
      setLoading(true);

      // 🔥 TODO: verify OTP API
      // await verifyOtp({ phone, otp })

      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-xl bg-background p-6 shadow-xl">
        <h2 className="text-lg font-black">Verify OTP</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Sent to +91 {phone}
        </p>

        <input
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          className="mt-4 w-full rounded-md border px-3 py-2 text-center text-lg tracking-widest"
          maxLength={6}
        />

        <Button
          onClick={handleVerify}
          disabled={loading}
          className="mt-4 w-full"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </Button>

        <Button
          variant="ghost"
          onClick={onClose}
          className="mt-2 w-full"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}