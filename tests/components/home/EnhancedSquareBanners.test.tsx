import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { EnhancedSquareBanners } from '../../../app/components/home/EnhancedSquareBanners';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    className,
    'aria-label': ariaLabel,
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
    'aria-label'?: string;
  }) => (
    <a href={to} className={className} aria-label={ariaLabel}>
      {children}
    </a>
  ),
}));

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({ t: (_k: string, fb?: string) => fb ?? _k }),
}));

const banners = [
  { image: 'one.jpg', url: '/one', title: 'وصل حديثاً', description: 'أحدث الأجهزة' },
  { image: 'two.jpg', url: '/two', title: 'BOOX Go', description: 'قراءة خفيفة' },
  { image: 'three.jpg', url: '/three', title: 'BOOX Note', description: 'مساحة للملاحظات' },
  { image: 'four.jpg', url: '/four', title: 'الشاشات الملونة', description: 'وسم ذكي' },
  { image: 'five.jpg', url: '/offers', title: 'الباقات والعروض', description: 'باقة واحدة' },
];

describe('EnhancedSquareBanners — discovery tiles', () => {
  it('renders nothing when the merchant has not added any paths', () => {
    const { container } = render(<EnhancedSquareBanners data={{ banners: [] }} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders compact discovery tiles with title and description', () => {
    const { container, getByText } = render(
      <EnhancedSquareBanners data={{ banners, title: 'اكتشف المزيد', description: 'خمس طرق سريعة' }} />
    );
    expect(container.querySelector('.iqraa-discover')).toBeTruthy();
    expect(getByText('اكتشف المزيد').tagName).toBe('H2');
    expect(container.querySelector('.iqraa-discover__desc')?.textContent).toBe('خمس طرق سريعة');
    expect(container.querySelectorAll('.iqraa-discover-tile')).toHaveLength(5);
  });

  it('renders each tile as a link with image, title, description and arrow', () => {
    const { container } = render(<EnhancedSquareBanners data={{ banners }} />);
    const first = container.querySelectorAll('.iqraa-discover-tile')[0];
    expect(first.getAttribute('href')).toBe('/one');
    const image = first.querySelector('img');
    expect(image?.getAttribute('src')).toContain('one.jpg');
    expect(image?.getAttribute('alt')).toBe('');
    expect(first.querySelector('.iqraa-discover-tile__title')?.textContent).toBe('وصل حديثاً');
    expect(first.querySelector('.iqraa-discover-tile__desc')?.textContent).toBe('أحدث الأجهزة');
    expect(first.querySelector('.iqraa-discover-tile__arrow')).toBeTruthy();
  });

  it('falls back to icon or dot when no image is provided', () => {
    const { container } = render(
      <EnhancedSquareBanners data={{ banners: [{ url: '/a', title: 'بلا صورة', icon: 'sicon-star' }] }} />
    );
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('i')?.className).toContain('sicon-star');
  });

  it('limits discovery tiles to five items', () => {
    const { container } = render(
      <EnhancedSquareBanners data={{ banners: [...banners, { url: '/six', title: 'سادس' }] }} />
    );
    expect(container.querySelectorAll('.iqraa-discover-tile')).toHaveLength(5);
  });
});
