import { describe, expect, it } from "vitest";
import { getUiTranslations, UI_TRANSLATIONS } from "../translations";

describe("apps/web/src/i18n/translations", () => {
  it("provides instant static translations for en, hi, and hi-Latn", () => {
    expect(Object.keys(UI_TRANSLATIONS)).toEqual(["en", "hi", "hi-Latn"]);
    expect(getUiTranslations("en").tabs.routine).toContain("Safe Routine");
    expect(getUiTranslations("hi").tabs.routine).toContain("सुरक्षित दिनचर्या");
    expect(getUiTranslations("hi-Latn").tabs.community).toContain("Mohalla Smog Watch");
  });
});
