"use client"

import * as React from "react"
import { OTPFieldPreview } from "@base-ui/react/otp-field"

import { cn } from "@/lib/utils"

type InputOTPProps = Omit<
  React.ComponentProps<typeof OTPFieldPreview.Root>,
  "length"
> & {
  length?: number
}

function InputOTP({
  className,
  length = 6,
  validationType = "numeric",
  autoComplete = "one-time-code",
  inputMode = "numeric",
  ...props
}: InputOTPProps) {
  return (
    <OTPFieldPreview.Root
      length={length}
      validationType={validationType}
      autoComplete={autoComplete}
      inputMode={inputMode}
      className={cn("flex items-center justify-center gap-2", className)}
      {...props}
    >
      {Array.from({ length }).map((_, index) => (
        <React.Fragment key={index}>
          {index === Math.ceil(length / 2) && (
            <span
              aria-hidden="true"
              className="mx-1 h-1.5 w-1.5 rounded-full bg-border"
            />
          )}
          <OTPFieldPreview.Input
            className={cn(
              "size-12 rounded-md border border-border bg-background text-center text-lg font-black shadow-xs outline-none transition",
              "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/20",
              "data-[filled=true]:border-primary data-[filled=true]:bg-primary/5",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          />
        </React.Fragment>
      ))}
    </OTPFieldPreview.Root>
  )
}

export { InputOTP }
