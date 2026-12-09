import { useTwilight } from '@salla.sa/twilight-theme-engine/providers';

export interface IqraaThemeMediaSettings {
  hero_bg_slide_1?: string | null;
  hero_bg_slide_2?: string | null;
  hero_bg_slide_3?: string | null;
  hero_bg_slide_4?: string | null;
  hero_fallback_image?: string | null;
  hero_device_image?: string | null;
  hero_show_device_image?: boolean;
  category_hero_image?: string | null;
  pdp_overview_fallback_image?: string | null;
  pdp_cta_image?: string | null;
  business_hero_image?: string | null;
  business_showcase_image?: string | null;
  newsletter_bg_image?: string | null;
}

/**
 * Reads customizable image and background settings defined under `twilight.json`
 * `settings`. Safely returns an empty object outside `TwilightProvider` (e.g., unit tests).
 */
export function useThemeMediaSettings(): IqraaThemeMediaSettings {
  try {
    const { theme } = useTwilight();
    return (theme?.settings as IqraaThemeMediaSettings | undefined) ?? {};
  } catch {
    return {};
  }
}

/** Returns the first non-empty trimmed image URL/path from the provided candidates. */
export function resolveImageSetting(
  ...candidates: Array<string | null | undefined>
): string {
  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }
  return '';
}

/**
 * Applies Salla Theme Settings slider image overrides (`hero_bg_slide_1..4`)
 * on top of component-level slides while preserving empty-state behavior when
 * neither slides nor overrides exist.
 */
export function mergeSliderSettingOverrides<T extends { image?: string }>(
  slides: T[],
  settings: IqraaThemeMediaSettings
): T[] {
  const overrides = [
    settings.hero_bg_slide_1?.trim(),
    settings.hero_bg_slide_2?.trim(),
    settings.hero_bg_slide_3?.trim(),
    settings.hero_bg_slide_4?.trim(),
  ];
  const hasAnyOverride = overrides.some(Boolean);
  if (!hasAnyOverride) return slides;
  if (!slides.length) {
    return overrides
      .filter((img): img is string => Boolean(img))
      .map((image) => ({ image }) as T);
  }

  const merged = slides.map((slide, index) => {
    const override = overrides[index];
    return override ? { ...slide, image: override } : slide;
  });

  for (let i = slides.length; i < overrides.length; i += 1) {
    const extraImage = overrides[i];
    if (extraImage) {
      merged.push({ ...slides[0], image: extraImage });
    }
  }
  return merged;
}
