import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { CHROME, useLanguage, type Language } from "../lib/language";
import { NAV } from "../lib/nav";
import { Bolt } from "./Bolt";
import dynamic from "next/dynamic";
import { PartyFilter } from "./PartyFilter";
const ProfileLogin = dynamic(() => import("./ProfileLogin"), { ssr: false });
import { ThemeSwitcher } from "./ThemeSwitcher";

const LANGUAGE_NAME: Record<Language, string> = {
  en: "English",
  es: "Español",
  ru: "Русский",
};

const PULSE_BEAT = ["0s", "0.05s", "0.1s", "0.15s", "0.3s", "0.35s", "0.4s", "0.45s", "0.5s"];
const PUBLIC_LANGUAGES: Language[] = ["en", "es"];

export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { language, setLanguage, ruAllowed } = useLanguage();
  const [profile, close] = { en: ["Profile", "Close"], es: ["Perfil", "Cerrar"], ru: ["Профиль", "Закрыть"] }[language];
  const ui = CHROME[language];
  const languages: Language[] = ruAllowed ? [...PUBLIC_LANGUAGES, "ru"] : PUBLIC_LANGUAGES;

  return (
    <header className="site-header campaign-header">
      <div className="campaign-header__inner">
        <Link className="brand" href="/" aria-label={ui.home}>
          <span className="brand__mark" aria-hidden="true"><Bolt /></span>
          <span className="brand__copy">
            <strong className="brand__name">
              {"VotePulse".split("").map((letter, index) => (
                <span
                  className="brand__letter"
                  key={`${letter}-${index}`}
                  style={{ "--strike-delay": PULSE_BEAT[index] } as CSSProperties}
                >
                  {letter}
                </span>
              ))}
            </strong>
            <em>{ui.brand}</em>
          </span>
        </Link>

        <nav aria-label={ui.nav} className="campaign-nav">
          {NAV.map((item) => (
            <Link
              aria-current={router.pathname === item.href ? "page" : undefined}
              className={`campaign-nav__link${router.pathname === item.href ? " is-active" : ""}`}
              href={item.href}
              key={item.href}
            >
              {item[language]}
            </Link>
          ))}
        </nav>

        <div className="campaign-header__tools">
          {router.pathname === "/polls" && <PartyFilter />}
          <button className="header-circle" aria-label={profile} title={profile} aria-haspopup="dialog"
            onClick={() => { setOpen(true); dialog.current?.showModal(); }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 5 0 0 1 16 0v2Z" />
            </svg>
          </button>
          <dialog className="profile-panel" ref={dialog} aria-label={profile} onClose={() => setOpen(false)}
            onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
            <div>
              <div className="profile-title">
                <h2>{profile}</h2>
                <button className="header-circle" aria-label={close} onClick={() => dialog.current?.close()}>×</button>
              </div>
              {open && <ProfileLogin />}
              <strong>{ui.language}</strong>
              <div className="profile-languages" aria-label={ui.language} role="group">
                {languages.map(code => (
                  <button key={code} aria-pressed={language === code} onClick={() => setLanguage(code)}>
                    {LANGUAGE_NAME[code]}
                  </button>
                ))}
              </div>
              <strong>{ui.theme}</strong>
              <ThemeSwitcher />
              <Link href="/privacy" onClick={() => dialog.current?.close()}>{ui.privacy}</Link>
            </div>
          </dialog>
        </div>
      </div>
    </header>
  );
}
