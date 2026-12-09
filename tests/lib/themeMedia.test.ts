import { describe, expect, it } from 'vitest';
import {
  mergeSliderSettingOverrides,
  resolveImageSetting,
} from '../../app/lib/themeMedia';

describe('themeMedia helpers', () => {
  it('picks the first non-empty trimmed image URL or path', () => {
    expect(resolveImageSetting('', '   ', 'https://cdn.example.com/bg.jpg ', '/banners/hero-01.jpg')).toBe(
      'https://cdn.example.com/bg.jpg'
    );
    expect(resolveImageSetting(null, undefined, '  ')).toBe('');
  });

  it('keeps existing slider slides unchanged when no dashboard settings override is set', () => {
    const slides = [{ image: '/banners/hero-02.jpg', title: 'حيث تبدأ المعرفة' }];
    expect(mergeSliderSettingOverrides(slides, {})).toBe(slides);
    expect(mergeSliderSettingOverrides([], {})).toEqual([]);
  });

  it('overrides slider slides by slot and appends extra configured slides from theme settings', () => {
    const slides = [
      { image: '/banners/hero-02.jpg', title: 'Slide 1', btnname: 'تسوق' },
      { image: '/banners/hero-04.jpg', title: 'Slide 2' },
    ];
    const merged = mergeSliderSettingOverrides(slides, {
      hero_bg_slide_1: 'https://cdn.example.com/custom-1.webp',
      hero_bg_slide_3: 'https://cdn.example.com/custom-3.webp',
    });

    expect(merged).toHaveLength(3);
    expect(merged[0]).toEqual({
      image: 'https://cdn.example.com/custom-1.webp',
      title: 'Slide 1',
      btnname: 'تسوق',
    });
    expect(merged[1]).toEqual(slides[1]);
    expect(merged[2]).toEqual({
      ...slides[0],
      image: 'https://cdn.example.com/custom-3.webp',
    });
  });

  it('creates slides when block slides are empty but dashboard slider settings are populated', () => {
    const merged = mergeSliderSettingOverrides([], {
      hero_bg_slide_1: 'https://cdn.example.com/only-1.webp',
    });
    expect(merged).toEqual([{ image: 'https://cdn.example.com/only-1.webp' }]);
  });
});
