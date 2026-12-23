import { translate } from "@/lib/storefront-copy";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { languages, optionalStorageAllowed, readLanguage, rememberLanguage, setOptionalStorage, preferenceEvent, type Language } from "@/lib/storefront-preferences";

const LanguageContext = createContext<{ language: Language; choose: (value: Language) => void }>({ language: "fr", choose: () => {} });
export const useLanguage = () => useContext(LanguageContext);

export function useText() {
  const { language } = useLanguage();
  return (french: string) => translate(language, french);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("fr");
  useEffect(() => {
    const sync = () => setLanguage(readLanguage());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const choose = (next: Language) => { setLanguage(next); rememberLanguage(next); };
  return <LanguageContext.Provider value={{ language, choose }}>{children}</LanguageContext.Provider>;
}

export function LanguageSelector() {
  const { language, choose } = useLanguage();
  return <select aria-label={{ fr: "Langue", en: "Language", es: "Idioma" }[language]} value={language}
    className="rounded-full border border-border bg-card px-2 py-2 text-sm"
    onChange={(event) => { const next = languages.find((item) => item === event.target.value); if (next) choose(next); }}>
    {languages.map((item) => <option key={item} value={item} lang={item}>{item.toUpperCase()}</option>)}
  </select>;
}

const privacyCopy = {
  fr: "Autoriser sur cet appareil les statistiques d’utilisation et l’historique des produits consultés. Désactiver ce choix efface ces données.",
  en: "Allow usage statistics and recently viewed products on this device. Turning this off erases that data.",
  es: "Permitir estadísticas de uso y un historial de productos vistos en este dispositivo. Desactivar esta opción borra esos datos.",
};

export function OptionalStorageControl() {
  const { language } = useLanguage();
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const sync = () => setAllowed(optionalStorageAllowed());
    sync();
    window.addEventListener(preferenceEvent, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(preferenceEvent, sync); window.removeEventListener("storage", sync); };
  }, []);
  return <label className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-3 text-sm">
    <input type="checkbox" className="mt-1" checked={allowed} onChange={(event) => setOptionalStorage(event.target.checked)} />
    {privacyCopy[language]}
  </label>;
}
