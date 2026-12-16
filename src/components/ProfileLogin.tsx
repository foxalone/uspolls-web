import { useEffect, useState } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { getProfileAuth } from "../lib/firebase/client";
import { useLanguage } from "../lib/language";

const labels = {
  en: ["Sign in with Google", "Sign out", "Couldn’t connect. Allow pop-ups and try again."],
  es: ["Acceder con Google", "Cerrar sesión", "No se pudo conectar. Permite las ventanas emergentes e inténtalo de nuevo."],
  ru: ["Войти через Google", "Выйти", "Не удалось подключиться. Разрешите всплывающие окна и повторите попытку."],
};

export default function ProfileLogin() {
  const { language } = useLanguage();
  const [login, logout, failure] = labels[language];
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState(false);
  useEffect(() => {
    const fail = () => { setError(true); setBusy(false); };
    try {
      return onAuthStateChanged(getProfileAuth(), current => {
        setUser(current);
        setBusy(false);
      }, fail);
    } catch { fail(); }
  }, []);
  async function toggle() {
    setBusy(true);
    setError(false);
    try {
      const auth = getProfileAuth();
      if (auth.currentUser) await signOut(auth);
      else {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        await signInWithPopup(auth, provider);
      }
    } catch (e) {
      if ((e as { code?: string }).code !== "auth/popup-closed-by-user") setError(true);
    } finally { setBusy(false); }
  }
  return <>
    {user && <strong>{user.displayName || user.email}</strong>}
    <button className="profile-login" disabled={busy} onClick={toggle}>{busy ? "…" : user ? logout : login}</button>
    {error && <p role="alert">{failure}</p>}
  </>;
}
