import { render, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Newsletter } from '../../../app/components/home/Newsletter';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    t: (_key: string, fallback?: string) => fallback || _key,
  }),
}));

describe('Newsletter', () => {
  it('renders default newsletter headline and description', () => {
    const { getByText, getByPlaceholderText } = render(<Newsletter />);

    expect(getByText('كن أول من يعرف بالعروض الجديدة')).toBeTruthy();
    expect(
      getByText('اشترك في نشرتنا البريدية لتصلك أحدث الأجهزة والعروض والمقالات.')
    ).toBeTruthy();
    expect(getByPlaceholderText('أدخل بريدك الإلكتروني')).toBeTruthy();
    expect(getByText('اشتراك الآن')).toBeTruthy();
  });

  it('renders custom author-provided title and description', () => {
    const { getByText } = render(
      <Newsletter
        data={{
          title: 'النشرة البريدية الحصرية',
          description: 'تابع كل جديد من أجهزة القراءة الإلكترونية.',
        }}
      />
    );

    expect(getByText('النشرة البريدية الحصرية')).toBeTruthy();
    expect(getByText('تابع كل جديد من أجهزة القراءة الإلكترونية.')).toBeTruthy();
  });

  it('handles email submission and displays success message', () => {
    const { getByPlaceholderText, getByText } = render(<Newsletter />);
    const input = getByPlaceholderText('أدخل بريدك الإلكتروني');
    const submitBtn = getByText('اشتراك الآن');

    fireEvent.change(input, { target: { value: 'reader@iqraa.sa' } });
    fireEvent.click(submitBtn);

    expect(getByText('تم الاشتراك بنجاح')).toBeTruthy();
  });

  it('applies custom background image styling when provided', () => {
    const { container } = render(
      <Newsletter data={{ background_image: 'https://cdn.example.com/newsletter-bg.webp' }} />
    );
    const card = container.querySelector('.iqraa-newsletter__card') as HTMLElement | null;
    expect(card?.classList.contains('iqraa-newsletter__card--with-bg')).toBe(true);
    expect(card?.style.backgroundImage).toContain('https://cdn.example.com/newsletter-bg.webp');
  });
});
