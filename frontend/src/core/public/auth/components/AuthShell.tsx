import type { ReactNode } from "react";
import { CalendarCheck, Dumbbell, Users, Wallet } from "lucide-react";

import LanguageTrans from "@/components/common/LanguageTrans";
import { getTextByLanguage } from "@/i18n/i18n";

type AuthShellProps = {
  /** Headline on the brand panel (left, desktop only) */
  heading: string;
  /** Supporting sentence under the headline */
  description: string;
  /** Title of the form column */
  title: string;
  subtitle: string;
  children: ReactNode;
  /** Optional content under the form (e.g. "Already have an account?") */
  footer?: ReactNode;
};

const WEEK_CHECKINS = [48, 62, 55, 71, 66, 84, 58];

const Brand = () => (
  <div className="flex items-center gap-2.5">
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <Dumbbell className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className="text-base font-semibold tracking-tight text-foreground">
      {getTextByLanguage("Gym Manager", "जिम म्यानेजर")}
    </span>
  </div>
);

/** Illustrative dashboard preview – purely decorative, hidden from assistive tech. */
const DashboardPreview = () => (
  <div
    aria-hidden="true"
    className="rounded-xl border border-border bg-card shadow-sm"
  >
    <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
      <p className="text-sm font-medium text-foreground">
        {getTextByLanguage("Today at the gym", "आज जिममा")}
      </p>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        {getTextByLanguage("Live", "प्रत्यक्ष")}
      </span>
    </div>

    <div className="grid grid-cols-3 divide-x divide-border">
      {[
        {
          icon: CalendarCheck,
          value: "84",
          label: getTextByLanguage("Check-ins", "उपस्थिति"),
        },
        {
          icon: Users,
          value: "312",
          label: getTextByLanguage("Active members", "सक्रिय सदस्य"),
        },
        {
          icon: Wallet,
          value: "Rs 46k",
          label: getTextByLanguage("Collected", "संकलित"),
        },
      ].map(({ icon: Icon, value, label }) => (
        <div key={label} className="px-5 py-4">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <p className="mt-3 text-xl font-semibold tabular-nums text-foreground">
            {value}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>

    <div className="border-t border-border px-5 pb-5 pt-4">
      <p className="text-xs text-muted-foreground">
        {getTextByLanguage("Attendance this week", "यो हप्ताको उपस्थिति")}
      </p>
      <div className="mt-3 flex h-20 items-end gap-2">
        {WEEK_CHECKINS.map((v, i) => (
          <div
            key={i}
            style={{ height: `${(v / 90) * 100}%` }}
            className={`flex-1 rounded-sm ${
              i === 5 ? "bg-primary" : "bg-primary/20"
            }`}
          />
        ))}
      </div>
    </div>
  </div>
);

export const AuthShell = ({
  heading,
  description,
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) => {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Brand panel */}
      <aside className="hidden flex-col justify-between border-r border-border bg-muted/40 p-12 dark:bg-card/40 lg:flex xl:p-16">
        <Brand />

        <div className="mx-auto w-full max-w-lg py-12">
          <h1 className="text-balance text-4xl font-semibold leading-[1.15] tracking-tight text-foreground xl:text-[2.75rem]">
            {heading}
          </h1>
          <p className="mt-4 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">
            {description}
          </p>

          <div className="mt-10">
            <DashboardPreview />
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}{" "}
          {getTextByLanguage(
            "Gym Manager. All rights reserved.",
            "जिम म्यानेजर। सर्वाधिकार सुरक्षित।",
          )}
        </p>
      </aside>

      {/* Form column */}
      <main className="flex min-h-screen flex-col">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10 lg:justify-end">
          <div className="lg:hidden">
            <Brand />
          </div>
          <LanguageTrans />
        </header>

        <div className="flex flex-1 items-center justify-center px-6 pb-12 sm:px-10">
          <div className="w-full max-w-[26rem]">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.75rem]">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {subtitle}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-8 border-t border-border pt-6 text-center text-sm text-muted-foreground">
                {footer}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthShell;
