import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import { MainLinks } from '../../../app/components/home/MainLinks';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({
    to,
    children,
    className,
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
  }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

describe('MainLinks', () => {
  const mockLinks = [
    { url: '/cat1', icon: 'sicon-cat1', title: 'Category 1', description: 'Desc 1' },
    { url: '/cat2', icon: 'sicon-cat2', title: 'Category 2', description: 'Desc 2' },
  ];

  const mockCategories = [
    { url: '/cat1', name: 'Category 1', icon: 'sicon-cat1' },
    { url: '/cat2', name: 'Category 2', image: 'cat2.jpg' },
  ];

  it('renders a static needs grid with section heading', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks, title: 'تسوق حسب احتياجك' }} />);
    expect(container.querySelector('.iqraa-needs')).toBeTruthy();
    expect(container.querySelector('.iqraa-needs__grid')).toBeTruthy();
    expect(container.querySelector('#iqraa-needs-title')?.textContent).toBe('تسوق حسب احتياجك');
    expect(container.querySelector('salla-slider')).toBeNull();
  });

  it('renders link items with icon, title, subtitle and url', () => {
    const { container } = render(<MainLinks data={{ links: mockLinks }} />);
    const items = container.querySelectorAll('.iqraa-need');
    expect(items).toHaveLength(2);
    expect(items[0].getAttribute('href')).toBe('/cat1');
    expect(items[0].querySelector('i')?.className).toContain('sicon-cat1');
    expect(items[0].querySelector('.iqraa-need__title')?.textContent).toBe('Category 1');
    expect(items[0].querySelector('.iqraa-need__subtitle')?.textContent).toBe('Desc 1');
  });

  it("shows a link's image instead of its icon", () => {
    const { container } = render(
      <MainLinks
        data={{
          links: [
            { url: '/perfume', icon: 'sicon-cat1', image: 'perfume.png', title: 'Perfume' },
            { url: '/gifts', icon: 'sicon-gift', title: 'Gifts' },
          ],
        }}
      />
    );
    const [withImage, withIcon] = Array.from(container.querySelectorAll('.iqraa-need'));
    const img = withImage.querySelector('img');
    expect(img?.getAttribute('src')).toContain('perfume.png');
    expect(withImage.querySelector('i')).toBeNull();
    expect(withIcon.querySelector('img')).toBeNull();
    expect(withIcon.querySelector('i')?.className).toContain('sicon-gift');
  });

  it('renders categories when show_cats is true', () => {
    const { container } = render(
      <MainLinks data={{ categories: mockCategories, show_cats: true }} />
    );
    const items = container.querySelectorAll('.iqraa-need');
    expect(items.length).toBe(2);
    expect(items[1].querySelector('img')?.getAttribute('src')).toContain('cat2.jpg');
  });

  it('names an image item once by the visible title', () => {
    const { container } = render(
      <MainLinks data={{ links: [{ url: '/perfume', image: 'perfume.png', title: 'Perfume' }] }} />
    );
    const entry = container.querySelector('.iqraa-need')!;
    expect(entry.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(entry.querySelector('.iqraa-need__title')?.textContent).toBe('Perfume');
  });

  it('returns null when no links', () => {
    const { container } = render(<MainLinks data={{ links: [] }} />);
    expect(container.firstChild).toBeNull();
  });
});
