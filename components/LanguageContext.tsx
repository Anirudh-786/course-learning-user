// components/LanguageContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import i18n from "@/components/i18n";

type LanguageContextType = {
  language: string;
  setLanguage: (lang: string) => Promise<void>;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLang] = useState<string>(i18n.language || "en");

  useEffect(() => {
    const loadLanguage = async () => {
      const savedLang = await AsyncStorage.getItem("appLanguage");
      const lang = savedLang || i18n.language || "en";
      setLang(lang);
      i18n.changeLanguage(lang); // ✅ sync with i18n
    };
    loadLanguage();
  }, []);

  const setLanguage = async (lang: string) => {
    setLang(lang);
    await AsyncStorage.setItem("appLanguage", lang);
    i18n.changeLanguage(lang); // ✅ update i18n when user selects
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
