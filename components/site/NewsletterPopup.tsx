"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NewsletterForm } from "@/components/site/NewsletterForm";
import { useAgeVerified } from "@/components/site/AgeGate";
import { brandBySlug } from "@/lib/brands";
import { markPopupDismissed, popupSuppressed } from "@/lib/newsletter-suppression";
import { X } from "lucide-react";

/**
 * 15% merch code popup. Once per session, never over an unanswered age gate,
 * never again after a successful signup ANYWHERE (the forms mark it), and not
 * for 3 weeks after an [X] dismissal (lib/newsletter-suppression.ts).
 *
 * D-151: never on the landing page or on any brand page (`/{brand-slug}` and
 * anything beneath it). It still appears on the other public pages.
 */

const SHOW_DELAY_MS = 8000;
const SESSION_KEY = "ps_nl_popup_shown";

export function NewsletterPopup() {
  const ageVerified = useAgeVerified();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  // D-151: no popup on the landing page or on brand pages.
  const excluded = !firstSegment || Boolean(brandBySlug(firstSegment));

  useEffect(() => {
    if (!ageVerified || excluded) return;
    if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    if (popupSuppressed()) return;
    const t = setTimeout(() => {
      sessionStorage.setItem(SESSION_KEY, "1");
      setOpen(true);
    }, SHOW_DELAY_MS);
    return () => clearTimeout(t);
  }, [ageVerified, excluded]);

  if (!open || excluded) return null;

  const dismiss = () => {
    markPopupDismissed();
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4">
      <div className="relative w-full max-w-md rounded-sm bg-neutral-950 p-8 text-center text-white shadow-2xl">
        <button
          aria-label="Close"
          onClick={dismiss}
          className="absolute right-3 top-3 p-1 opacity-60 transition-opacity hover:opacity-100"
        >
          <X className="h-5 w-5" />
        </button>
        <p className="font-condensed text-2xl font-bold uppercase tracking-tight">
          TAKE 15% OFF MERCH
        </p>
        <p className="mt-3 text-sm text-white/60">
          Join the Private Stock list and get a
          one-time 15% code for merch &amp; apparel. One use per customer, not
          combinable with other promotions.
        </p>
        <div className="mt-6">
          <NewsletterForm compact />
        </div>
      </div>
    </div>
  );
}
