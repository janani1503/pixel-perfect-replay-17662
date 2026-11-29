import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  CalendarDays,
  House,
  MessageCircleHeart,
  Pill,
  ShieldCheck,
  Stethoscope,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navigationItems: Array<{
  path: "/" | "/medicines" | "/symptoms" | "/appointments" | "/family";
  label: string;
  icon: LucideIcon;
}> = [
  { path: "/", label: "Overview", icon: House },
  { path: "/medicines", label: "Medicines", icon: Pill },
  { path: "/symptoms", label: "Symptoms", icon: Stethoscope },
  { path: "/appointments", label: "Appointments", icon: CalendarDays },
  { path: "/family", label: "Family updates", icon: MessageCircleHeart },
];

function VoiceCareBrand() {
  return (
    <Link to="/" className="inline-flex items-center gap-3 rounded-md focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
      <span className="grid size-11 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Activity aria-hidden="true" className="size-6" strokeWidth={2.5} />
      </span>
      <span>
        <span className="block text-lg font-bold leading-tight">VoiceCare</span>
        <span className="block text-xs text-muted-foreground">Health, heard.</span>
      </span>
    </Link>
  );
}

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <nav
      aria-label={mobile ? "Main navigation" : "Care sections"}
      className={cn(mobile ? "flex min-w-max gap-2" : "grid gap-1")}
    >
      {navigationItems.map((item) => {
        const active = pathname === item.path;
        const Icon = item.icon;
        return (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "group inline-flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-semibold transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              mobile && "min-w-max px-3",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon aria-hidden="true" className="size-5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function VoiceCareShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-sidebar px-5 py-7 lg:flex">
        <VoiceCareBrand />
        <div className="mt-12">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            Your care
          </p>
          <Navigation />
        </div>
        <div className="mt-auto border-t border-border pt-5">
          <div className="flex items-start gap-3 rounded-md bg-accent px-3 py-3 text-accent-foreground">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p className="text-sm leading-5">Your care notes stay on this device.</p>
          </div>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="mx-auto flex min-h-20 max-w-[1480px] items-center justify-between gap-5 px-4 sm:px-7 lg:px-10">
            <div className="flex items-center gap-4">
              <div className="lg:hidden">
                <VoiceCareBrand />
              </div>
              <div className="hidden lg:block">
                <p className="text-sm font-semibold">Your care space</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Simple support, one conversation at a time</p>
              </div>
            </div>
            <div className="hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
              <span className="size-2 rounded-full bg-brand-mint" aria-hidden="true" />
              Voice assistance ready
            </div>
          </div>
          <div className="overflow-x-auto border-t border-border px-4 py-2 lg:hidden">
            <Navigation mobile />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-8 max-w-3xl">
      <p className="mb-2 text-sm font-bold uppercase tracking-wide text-primary">{eyebrow}</p>
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{description}</p>
    </div>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md rounded-lg border-border bg-card">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl">{title}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="text-base leading-7 text-muted-foreground">{description}</div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Go back</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}