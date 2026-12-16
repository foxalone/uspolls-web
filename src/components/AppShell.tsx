import { PartyProvider } from "./PartyFilter";
import type { ReactNode } from "react";
import Link from "next/link";
import { Header } from "./Header";
import { ThemeProvider } from "./ThemeProvider";
import { CHROME, LanguageProvider, useLanguage } from "../lib/language";
import { SITE_NAME, SUPPORT_EMAIL } from "../lib/site";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <ThemeProvider>
      <LanguageProvider><PartyProvider><ShellContent>{children}</ShellContent></PartyProvider></LanguageProvider>
    </ThemeProvider>
  );
}

function ShellContent({ children }: AppShellProps) {
  const { language } = useLanguage();
  return (
    <div className="app-shell">
      <Header />
      <main className="page-shell"><div className="page-shell__content">{children}</div></main>
      <footer className="site-footer campaign-footer">
        <strong>{SITE_NAME} · 2028</strong>
        <p>{CHROME[language].footer}</p>
        <p>
          {CHROME[language].support}: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
          {" · "}
          <Link href="/privacy">{CHROME[language].privacy}</Link>
        </p>
      </footer>
    </div>
  );
}
