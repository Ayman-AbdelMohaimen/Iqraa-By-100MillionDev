import React from 'react';
import { beforeEach, describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductEnhancedSections } from '../../../app/components/product/ProductEnhancedSections';

vi.mock('../../../app/components/product/ProductMetadata', () => ({
  ProductMetadata: () => <div data-testid="product-metadata" />,
}));

const product = {
  id: 1,
  name: 'BOOX Note Air6 C',
  rating: { count: 23, stars: 4.6 },
  has_metadata: true,
  description: '<p>وصف المنتج</p>',
} as unknown as Product;

const tabs = () => screen.getAllByRole('tab');

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

describe('ProductEnhancedSections tabs', () => {
  it('exposes a labelled tablist wired to one panel per tab', () => {
    render(<ProductEnhancedSections product={product} />);

    expect(screen.getByRole('tablist', { name: 'تبويبات تفاصيل المنتج' })).toBeTruthy();
    expect(tabs().map((tab) => tab.textContent?.trim())).toEqual([
      'نظرة عامة',
      'المواصفات',
      'المراجعات',
      'الأسئلة الشائعة',
    ]);

    expect(tabs().map((tab) => tab.getAttribute('aria-selected'))).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);
    expect(tabs().map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1]);

    const panel = screen.getByRole('tabpanel');
    expect(panel.id).toBe('pdp-panel-overview');
    expect(panel.getAttribute('aria-labelledby')).toBe('pdp-tab-overview');
    expect(tabs()[0].getAttribute('aria-controls')).toBe(panel.id);
  });

  it('switches panel and selection on click', () => {
    render(<ProductEnhancedSections product={product} />);

    fireEvent.click(screen.getByRole('tab', { name: 'المواصفات' }));

    expect(screen.getByRole('tab', { name: 'المواصفات' }).getAttribute('aria-selected')).toBe(
      'true'
    );
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-specs');
    expect(screen.getByText('المواصفات الفنية')).toBeTruthy();
  });

  it('moves with arrow keys and jumps with Home and End', () => {
    render(<ProductEnhancedSections product={product} />);

    fireEvent.keyDown(tabs()[0], { key: 'ArrowRight' });
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-specs');
    expect(document.activeElement).toBe(tabs()[1]);

    fireEvent.keyDown(tabs()[1], { key: 'End' });
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-faq');
    expect(document.activeElement).toBe(tabs()[3]);

    fireEvent.keyDown(tabs()[3], { key: 'ArrowRight' });
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-overview');

    fireEvent.keyDown(tabs()[0], { key: 'ArrowLeft' });
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-faq');

    fireEvent.keyDown(tabs()[3], { key: 'Home' });
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-overview');
  });

  it('reports a controlled tab change without owning the selection', () => {
    const onSelectTab = vi.fn();
    const { rerender } = render(
      <ProductEnhancedSections product={product} activeTab="overview" onSelectTab={onSelectTab} />
    );

    fireEvent.click(screen.getByRole('tab', { name: 'المراجعات' }));

    expect(onSelectTab).toHaveBeenCalledWith('reviews');
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-overview');

    rerender(
      <ProductEnhancedSections product={product} activeTab="reviews" onSelectTab={onSelectTab} />
    );
    expect(screen.getByRole('tabpanel').id).toBe('pdp-panel-reviews');
  });

  it('uses accessory-neutral copy and avoids device screen claims for covers and pens', () => {
    const accessory = {
      id: 2,
      name: 'غلاف حماية Note Air 6',
      category: { id: 10, name: 'الحافظات والأغطية' },
      has_metadata: false,
      description: '<p>غلاف مغناطيسي لحماية الجهاز</p>',
    } as unknown as Product;

    render(<ProductEnhancedSections product={accessory} />);
    expect(screen.getByText('جودة عالية وتوافق موثوق')).toBeTruthy();
    expect(screen.queryByText('قراءة، كتابة، وإنتاجية في جهاز واحد')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'المواصفات' }));
    expect(screen.getByText('سيتم إضافة المواصفات التفصيلية لهذا المنتج قريباً.')).toBeTruthy();
    expect(screen.queryByTestId('product-metadata')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'الأسئلة الشائعة' }));
    expect(screen.getByText('كيف أتأكد من توافق الملحق مع جهازي؟')).toBeTruthy();
    expect(screen.queryByText('هل الجهاز مناسب للقراءة لفترات طويلة؟')).toBeNull();
  });
});
