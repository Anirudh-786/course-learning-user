import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import en from "./locales/en.json";
import hi from "./locales/hi.json";
import mr from "./locales/mr.json";

let deviceLanguage = "en"; // ✅ fallback
try {
  if (Localization?.locale) {
    deviceLanguage = Localization.locale.split("-")[0];
  }
} catch (error) {
  console.warn("[i18n] Failed to get locale:", error);
}

i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: "v3",
    lng: ["en", "hi", "mr"].includes(deviceLanguage) ? deviceLanguage : "en",
    fallbackLng: "en",
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      mr: { translation: mr },
    },
    interpolation: { escapeValue: false },
  });

export default i18n;
