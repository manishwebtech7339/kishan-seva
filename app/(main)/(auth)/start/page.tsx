import { HugeiconsIcon } from "@hugeicons/react";
import { 
    Shop,
    Tractor,
} from "@hugeicons/core-free-icons"; 
import Link from "next/link";
import MobileContainer from "@/components/shared/MobileContainer";
import { Badge } from "@/components/ui/badge";
import {
    Item,
    ItemContent,
} from "@/components/ui/item"

export default function Auth() {
    return (
        <MobileContainer>
            <>
                <div className="flex flex-col items-center text-center">
                    <Badge className="mb-6">
                        Step 01: Identity
                    </Badge>
                    <h1>
                        Who <span className="text-primary italic">are</span> you?
                    </h1>
                    <p className="text-muted-foreground  sr-only">
                        Select your role to personalize your journey through the Digital Harvest. Your tools will adapt to your needs.
                    </p>
                </div>

                <div className="relative mt-8 space-y-4">
                    <Item variant="default" className="bg-primary/20 text-primary text-center p-6" asChild>
                        <Link href="/sign-in?role=farmer"> 
                            <ItemContent>
                                <small className="text-current">PRODUCER</small>
                                <h2>I am a FARMER</h2>
                                <p>List your crops, check weather updates, and manage your farm ledger efficiently.</p>
                                <div className="bg-primary/10 text-primary rounded-full size-16 grid place-content-center mx-auto mt-4">
                                    <HugeiconsIcon
                                        aria-hidden="true"
                                        icon={Tractor}
                                        size={30}
                                        strokeWidth={2.25}
                                    />
                                </div>
                            </ItemContent> 
                        </Link>
                    </Item>
                    <Item variant="default" className="bg-secondary text-secondary-foreground text-center p-6" asChild>
                        <Link href="/sign-in?role=seller">
                            <ItemContent>
                                <small className="text-current uppercase">Marketplace</small>
                                <h2>I am a SELLER</h2>
                                <p>Browse wholesale produce, connect with farmers, and manage your inventory inventory.</p>
                                <div className="bg-white/40 text-secondary-foreground rounded-full size-16 grid place-content-center mx-auto mt-4">
                                    <HugeiconsIcon
                                        aria-hidden="true"
                                        icon={Shop}
                                        size={30}
                                        strokeWidth={2.25}
                                    />
                                </div>
                            </ItemContent> 
                        </Link>
                    </Item>
                </div>

                <div className="mt-4 space-y-3">
                    
                    <p className="pt-4 text-center text-xs font-black uppercase text-muted-foreground">
                        Need help choosing? Visit our guide
                    </p>
                </div></>


        </MobileContainer>
    );
}
