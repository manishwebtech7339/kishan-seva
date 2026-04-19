import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowRight01Icon, 
  Shield01Icon,
} from "@hugeicons/core-free-icons";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function FarmerAuthPage() {
  return (
   
      <MobileContainer>

          <>
            <div className="mb-7 text-center"> 
             <Badge className="mb-6">
                Farmer access
              </Badge>
              <h1>Start with Phone</h1>
            </div>

            <form action="/sign-in" className="space-y-4 grow flex flex-col justify-center-safe">
              <input type="hidden" name="role" value="farmer" />
              <label className="sr-only" htmlFor="phone">
                Phone number
              </label>
              <InputGroup className="h-14 rounded-md bg-input/70">
                <InputGroupAddon align="inline-start" className="ps-4">
                  <span className="text-sm font-black">+91</span>
                </InputGroupAddon>
                <InputGroupInput
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="Phone number"
                  className="h-14 text-base font-semibold placeholder:font-semibold"
                />
              </InputGroup>

              <div className="flex items-start gap-3 px-1">
                <span className="mt-0.5 grid size-5 shrink-0 place-content-center rounded-md bg-primary/10 text-primary">
                  <HugeiconsIcon
                    aria-hidden="true"
                    icon={Shield01Icon}
                    size={13}
                    strokeWidth={2.5}
                  />
                </span>
                <p className="text-xs font-medium text-muted-foreground">
                  We&apos;ll send a 6-digit OTP to verify your account.
                </p>
              </div>

              <Button
                type="submit"
                className="h-14 w-full rounded-md font-black"
              >
                Send OTP
                <HugeiconsIcon
                  aria-hidden="true"
                  icon={ArrowRight01Icon}
                  size={19}
                  strokeWidth={2.25}
                  className="ml-2"
                />
              </Button>
            </form>

            <div className="mt-10 flex items-center overflow-hidden rounded-md bg-muted">
              <div className="flex-1 px-5 py-5">
                <h2 className="text-base">Empowering Farmers</h2>
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  Access real-time market data and weather insights.
                </p>
              </div>
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-l-md">
                <Image
                  src="/images/landing-page-banner.jpg"
                  alt="Green farm field"
                  fill
                  sizes="112px"
                  className="object-cover"
                />
                <span className="absolute inset-0 bg-primary/10" />
              </div>
            </div>

            <div className="mt-10 flex items-center justify-center gap-5 text-xs font-black text-muted-foreground">
              <Link href="/start" className="text-primary">
                Help Center
              </Link>
              <span className="h-4 w-px bg-border" />
              <Link href="/start">Privacy</Link>
            </div>

            <p className="mt-7 text-center text-[11px] font-medium text-muted-foreground">
              By continuing, you agree to our Terms of Service.
            </p>
          </>
        
      </MobileContainer>
   
  );
}
