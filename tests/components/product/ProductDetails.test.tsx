import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import { render, waitFor, act, fireEvent } from '@testing-library/react';
import { resetWishlistStore } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { ProductDetails } from '../../../app/components/product/ProductDetails';

vi.mock('@salla.sa/twilight-theme-engine/i18n', () => ({
  useTranslation: () => ({
    locale: 'ar',
    t: (key: string) => key,
  }),
}));

vi.mock('@salla.sa/twilight-theme-engine/hooks', () => ({
  HookSlot: ({ name }: { name: string }) => <div data-hook-slot={name} />,
}));

// The real `Image`, but a plain `<a>` for `Link`, which needs the router's LinkProvider.
vi.mock('@salla.sa/twilight-theme-engine/common', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@salla.sa/twilight-theme-engine/common')>()),
  Link: ({ to, children, className }: { to: string; children?: ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
}));

// jsdom has no IntersectionObserver; report every element as visible so the
// deferred-hydration wrappers mount.
beforeAll(() => {
  class VisibleObserver {
    constructor(private cb: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.cb(
        [{ isIntersecting: true, intersectionRatio: 1, target } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver
      );
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  window.IntersectionObserver = VisibleObserver as unknown as typeof IntersectionObserver;
});

const makeProduct = (overrides: Partial<Product> = {}): Product =>
  ({
    id: 266863684,
    name: 'Product',
    price: 500,
    regular_price: 500,
    sale_price: 0,
    is_on_sale: false,
    status: 'sale',
    type: 'product',
    ...overrides,
  }) as Product;

const skuValue = (container: HTMLElement) =>
  container.querySelector('.text-unicode')?.textContent ?? null;

describe('ProductDetails SKU row', () => {
  it('shows the product SKU when no live SKU is passed', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ sku: 'PARENT' })} />);

    await waitFor(() => expect(skuValue(container)).toBe('PARENT'));
  });

  it('shows the selected variant SKU over the loader SKU', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ sku: 'PARENT' })} sku="VAR-1" />
    );

    await waitFor(() => expect(skuValue(container)).toBe('VAR-1'));
  });

  it('hides the row when the selected variant has no SKU', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ sku: 'PARENT' })} sku="" />
    );

    await waitFor(() => expect(container.querySelector('h1')).toBeTruthy());
    expect(container.querySelector('.text-unicode')).toBeNull();
  });
});

const barcodeValue = (container: HTMLElement) =>
  [...container.querySelectorAll('.text-unicode')].find((el) =>
    el.previousElementSibling?.textContent?.includes('pages.products.barcode')
  )?.textContent ?? null;

describe('ProductDetails barcode row', () => {
  it('shows the product barcode when no live barcode is passed', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ barcode: 'PARENT-BC' })} />
    );

    await waitFor(() => expect(barcodeValue(container)).toBe('PARENT-BC'));
  });

  it('shows the selected variant barcode over the loader barcode', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ barcode: 'PARENT-BC' })} barcode="VAR-BC" />
    );

    await waitFor(() => expect(barcodeValue(container)).toBe('VAR-BC'));
  });

  it('hides the row when the selected variant has no barcode', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ barcode: 'PARENT-BC' })} barcode="" />
    );

    await waitFor(() => expect(container.querySelector('h1')).toBeTruthy());
    expect(container.textContent).not.toContain('pages.products.barcode');
  });
});

describe('ProductDetails select branch', () => {
  const dispatch = vi.fn();

  beforeEach(() => {
    dispatch.mockClear();
    (window as unknown as { salla: unknown }).salla = {
      event: { on: vi.fn(), off: vi.fn(), dispatch },
    };
  });

  afterEach(() => {
    delete (window as unknown as { salla?: unknown }).salla;
  });

  const selectBranch = async (container: HTMLElement) =>
    waitFor(() => {
      const control = [...container.querySelectorAll('button')].find((button) =>
        button.textContent?.includes('pages.products.select_branch')
      );
      expect(control).toBeTruthy();
      return control!;
    });

  it('is a button that opens the branch picker without changing the URL', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ id: 42, show_availability: true })} />
    );
    const control = await selectBranch(container);

    expect(control.tagName).toBe('BUTTON');
    expect(control.getAttribute('type')).toBe('button');
    expect(control.hasAttribute('href')).toBe(false);

    fireEvent.click(control);
    expect(dispatch).toHaveBeenCalledWith('scopes::open', {
      mode: 'availability',
      product_id: '42',
    });
  });

  it('renders as a button with a forward arrow', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ show_availability: true })} />
    );
    const control = await selectBranch(container);
    const arrow = control.querySelector('.sicon-keyboard_arrow_left');

    expect(control.classList.contains('with-arrow')).toBe(true);
    expect(arrow).toBeTruthy();
  });
});

describe('ProductDetails description hooks', () => {
  it('renders the description hook slot in the buy box', async () => {
    const { container } = render(<ProductDetails product={makeProduct()} />);
    const count = (name: string) => container.querySelectorAll(`[data-hook-slot="${name}"]`).length;
    await waitFor(() => expect(count('product:single.description')).toBe(1));
  });
});

describe('ProductDetails wishlist heart', () => {
  const onAdded: Array<(e: unknown, id: number) => void> = [];

  beforeEach(() => {
    resetWishlistStore();
    localStorage.clear();
    onAdded.length = 0;
    (window as unknown as { salla: unknown }).salla = {
      init: vi.fn(),
      event: { on: vi.fn(), off: vi.fn() },
      storage: { get: vi.fn(() => [111]) },
      wishlist: {
        toggle: vi.fn(),
        event: {
          onAdded: vi.fn((cb) => onAdded.push(cb)),
          onRemoved: vi.fn(),
        },
      },
    };
  });

  afterEach(() => {
    delete (window as unknown as { salla?: unknown }).salla;
  });

  const heart = (container: HTMLElement) =>
    container.querySelector('.product-details__title-actions .btn--wishlist');

  it('shows a saved product as added', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ id: 111 })} />);

    await waitFor(() => expect(heart(container)?.className).toContain('is-added'));
  });

  it('labels the heart with the translated wishlist text', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ id: 111 })} />);

    await waitFor(() =>
      expect(heart(container)?.getAttribute('aria-label')).toBe('pages.products.add_to_wishlist')
    );
  });

  it('marks the heart with the product id, as Twig does, so wishlist apps can find it', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ id: 111 })} />);

    await waitFor(() => expect(heart(container)?.getAttribute('data-id')).toBe('111'));
  });

  it('switches to added when the SDK adds the product', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ id: 222 })} />);
    await waitFor(() => expect(heart(container)?.className).toContain('not-added'));

    act(() => onAdded.forEach((cb) => cb({}, 222)));

    await waitFor(() => expect(heart(container)?.className).toContain('is-added'));
  });

  it('tells screen readers whether the product is saved, through the pressed state', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ id: 222 })} />);
    await waitFor(() => expect(heart(container)?.getAttribute('aria-pressed')).toBe('false'));

    act(() => onAdded.forEach((cb) => cb({}, 222)));

    await waitFor(() => expect(heart(container)?.getAttribute('aria-pressed')).toBe('true'));
    expect(heart(container)?.querySelector('i')?.getAttribute('aria-hidden')).toBe('true');
  });
});

describe('ProductDetails price', () => {
  afterEach(() => {
    document.cookie = 's-curr=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });

  it('labels the price in the currency the visitor chose, not the SAR the API reports', async () => {
    document.cookie = 's-curr=EUR; path=/';
    const { container } = render(
      <ProductDetails product={makeProduct({ price: 118.66, currency: 'SAR' })} />
    );

    const price = () =>
      [...container.querySelectorAll('.pdp-price__now, p, span')].find((el) =>
        el.textContent?.includes('118.66')
      );
    await waitFor(() => expect(price()?.textContent).toContain('EUR'));
    expect(container.querySelector('.pdp-price .sicon-sar')).toBeNull();
  });
});

describe('ProductDetails remaining quantity', () => {
  it('shows the remaining count for an out of stock product, as Twig does', async () => {
    const { container } = render(
      <ProductDetails
        product={makeProduct({ status: 'out', can_show_remained_quantity: true, quantity: 0 })}
      />
    );

    await waitFor(() => expect(container.textContent).toContain('pages.products.remained 0'));
    expect(container.textContent).not.toContain('blocks.product.in_stock');
  });

  it('keeps the in stock row while quantity is left', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ can_show_remained_quantity: true, quantity: 19 })} />
    );

    await waitFor(() => expect(container.textContent).toContain('blocks.product.in_stock (19)'));
    expect(container.textContent).not.toContain('pages.products.remained');
  });

  it('leaves no empty gap for a product that sold 0 with the remaining count hidden', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ sold_quantity: 0, can_show_remained_quantity: false })} />
    );

    await waitFor(() => expect(container.textContent).toContain('Product'));
    expect(container.querySelector('.pdp-quantity-info')).toBeNull();
  });

  it('still shows the sold count once something has sold', async () => {
    const { container } = render(
      <ProductDetails product={makeProduct({ sold_quantity: 3, can_show_remained_quantity: false })} />
    );

    await waitFor(() =>
      expect(container.querySelector('.pdp-quantity-info')?.textContent).toContain(
        'pages.products.sold'
      )
    );
  });
});

describe('ProductDetails brand', () => {
  // The logo <img> was deliberately replaced by a branded text pill, so the
  // brand name is still surfaced without loading a separate image.
  it('shows the brand name in a text pill instead of a logo image', async () => {
    const { container } = render(
      <ProductDetails
        product={makeProduct({
          brand: { id: 7, name: 'Brand', url: '/brand', logo: 'https://cdn.test/logo.png' },
        } as Partial<Product>)}
      />
    );

    const pill = await waitFor(() => {
      const element = container.querySelector('.product-brand-pill');
      expect(element).toBeTruthy();
      return element!;
    });
    expect(pill.textContent).toBe('Brand');
    expect(pill.querySelector('img')).toBeNull();
    expect(container.querySelector('.brand-logo')).toBeNull();
  });
});

describe('ProductDetails payment methods', () => {
  it('renders the payment methods strip alongside installment info', async () => {
    const { container } = render(<ProductDetails product={makeProduct({ price: 2499 })} />);
    await waitFor(() => expect(container.querySelector('.pdp-payment-methods')).toBeTruthy());
    expect(container.querySelector('.pdp-payment-methods__label')?.textContent).toBe(
      'pages.product.payment_methods'
    );
  });
});

// Description embeds/read-more moved to PDP tabs (ProductEnhancedSections) in the Iqraa redesign.
