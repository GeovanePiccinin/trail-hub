import type { Metadata } from "next";
import { SetPasswordForm } from "@/features/organizer-account/set-password-form";

export const metadata: Metadata = {
  title: "Definir senha",
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

export default function SetPasswordPage() {
  return <SetPasswordForm />;
}
