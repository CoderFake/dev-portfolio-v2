import React, { createContext, useContext, useEffect, useState } from "react";
import viData from "../locales/vi.json";
import enData from "../locales/en.json";

const LOCALES = {
  vi: viData,
  en: enData,
};

const AVAILABLE_LOCALES = Object.keys(LOCALES);
const DEFAULT_LOCALE = AVAILABLE_LOCALES.includes("en")
  ? "en"
  : AVAILABLE_LOCALES[0];
const STORAGE_KEY = "portfolio_v2_locale";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && LOCALES[saved]) return saved;
    } catch {
      // Ignore storage access errors in restricted browsers
    }
    return DEFAULT_LOCALE;
  });

  const content = LOCALES[lang] || LOCALES[DEFAULT_LOCALE];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors
    }

    const htmlLang = content?.meta?.lang || lang;
    document.documentElement.lang = htmlLang;

    if (content?.meta?.siteTitle) {
      document.title = content.meta.siteTitle;
    }

    if (content?.meta?.description) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute("content", content.meta.description);
      }
    }

    if (content?.meta?.favicon) {
      const iconLink = document.querySelector('link[rel="icon"]');
      if (iconLink) {
        iconLink.setAttribute("href", content.meta.favicon);
      }
    }
  }, [lang, content]);

  const toggleLanguage = () => {
    setLang((prev) => {
      const idx = AVAILABLE_LOCALES.indexOf(prev);
      const nextIdx = (idx + 1) % AVAILABLE_LOCALES.length;
      return AVAILABLE_LOCALES[nextIdx];
    });
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLanguage,
        availableLocales: AVAILABLE_LOCALES,
        content,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
