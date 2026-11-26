import type { SupportedLanguage } from "@jatayu/types";

export interface UiTranslations {
  tagline: string;
  membersLabel: string;
  purifierLabel: string;
  tabs: {
    routine: string;
    indoor: string;
    impact: string;
    community: string;
  };
  hero: {
    inversionCeiling: string;
    peakSafeVentilation: string;
    thermalLiftSubtext: string;
    passiveExposureLoad: string;
    unprotectedSubtext: string;
    cigsPerDay: string;
  };
  chat: {
    placeholder: string;
    simulate: string;
    simulating: string;
    quickPrompts: readonly [string, string, string];
  };
  loadingPlan: string;
}

export const UI_TRANSLATIONS: Record<SupportedLanguage, UiTranslations> = {
  en: {
    tagline: "Atmospheric Intelligence",
    membersLabel: "Members",
    purifierLabel: "Purifier",
    tabs: {
      routine: "🕒 Safe Routine & Lung-Shield",
      indoor: "🏠 Indoor Hacks & Vision Audit",
      impact: "🌱 Direct Impact & Swaps",
      community: "📢 Community Smog Watch",
    },
    hero: {
      inversionCeiling: "Inversion Ceiling",
      peakSafeVentilation: "Peak Safe Ventilation",
      thermalLiftSubtext: "Thermal lift disperses ground smog",
      passiveExposureLoad: "Passive Exposure Load",
      unprotectedSubtext: "Unprotected outdoor equivalent",
      cigsPerDay: "cigs/day",
    },
    chat: {
      placeholder:
        "Ask Jatayu 'What-If' (e.g., We need to drive 15 km at 8 AM with our toddler)...",
      simulate: "Simulate",
      simulating: "Simulating...",
      quickPrompts: [
        "Compare driving 14 km vs Metro today",
        "Can our senior go for a walk at 7 PM?",
        "How do we offset an urgent car trip?",
      ],
    },
    loadingPlan:
      "🦅 Jatayu is analyzing atmospheric boundary layers and crafting your household shield...",
  },
  hi: {
    tagline: "वायुमंडलीय सुरक्षा सहायक",
    membersLabel: "सदस्य",
    purifierLabel: "प्यूरीफायर",
    tabs: {
      routine: "🕒 सुरक्षित दिनचर्या और फेफड़ों की सुरक्षा",
      indoor: "🏠 घरेलू उपाय और रूम विज़न ऑडिट",
      impact: "🌱 सीधा असर और आदत बदलाव",
      community: "📢 मोहल्ला स्मॉग वॉच",
    },
    hero: {
      inversionCeiling: "इनवर्जन सीलिंग",
      peakSafeVentilation: "सबसे सुरक्षित वेंटिलेशन समय",
      thermalLiftSubtext: "दोपहर की गर्मी से धुंध ऊपर उठती है",
      passiveExposureLoad: "बाहरी प्रदूषण का असर",
      unprotectedSubtext: "बिना मास्क बाहरी हवा के बराबर",
      cigsPerDay: "सिगरेट/दिन",
    },
    chat: {
      placeholder:
        "जटायु से पूछें 'क्या होगा अगर' (जैसे: सुबह 8 बजे बच्चे के साथ 15 km कार से जाना है)...",
      simulate: "तुलना करें",
      simulating: "गणना जारी...",
      quickPrompts: [
        "आज 14 km कार बनाम मेट्रो की तुलना करें",
        "क्या बुज़ुर्ग शाम 7 बजे टहलने जा सकते हैं?",
        "जरूरी कार यात्रा के उत्सर्जन की भरपाई कैसे करें?",
      ],
    },
    loadingPlan:
      "🦅 जटायु वायुमंडलीय डेटा का विश्लेषण कर आपके परिवार की सुरक्षा योजना बना रहा है...",
  },
  "hi-Latn": {
    tagline: "Atmospheric Intelligence",
    membersLabel: "Members",
    purifierLabel: "Purifier",
    tabs: {
      routine: "🕒 Safe Routine aur Lung-Shield",
      indoor: "🏠 Indoor Hacks aur Room Audit",
      impact: "🌱 Direct Impact aur Swaps",
      community: "📢 Mohalla Smog Watch",
    },
    hero: {
      inversionCeiling: "Inversion Ceiling",
      peakSafeVentilation: "Sabse Safe Ventilation Time",
      thermalLiftSubtext: "Dopahar ki garmi se smog upar uthta hai",
      passiveExposureLoad: "Passive Exposure Load",
      unprotectedSubtext: "Bina mask bahar rehne ke barabar",
      cigsPerDay: "cigs/day",
    },
    chat: {
      placeholder:
        "Jatayu se poochein 'What-If' (jaise: subah 8 AM toddler ke saath 15 km drive karna hai)...",
      simulate: "Simulate",
      simulating: "Calculating...",
      quickPrompts: [
        "Aaj 14 km car vs Metro compare karein",
        "Kya senior 7 PM walk par ja sakte hain?",
        "Urgent car trip ka offset kaise karein?",
      ],
    },
    loadingPlan:
      "🦅 Jatayu atmospheric boundary layer analyze karke aapka family shield bana raha hai...",
  },
};

export function getUiTranslations(lang: SupportedLanguage): UiTranslations {
  return UI_TRANSLATIONS[lang] ?? UI_TRANSLATIONS.en;
}
