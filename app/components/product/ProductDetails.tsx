import { Fragment } from 'react';
import { HookSlot } from '@salla.sa/twilight-theme-engine/hooks';
import { HookName } from '@salla.sa/twilight-theme-engine/types/hooks';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getActiveCurrency } from '@salla.sa/twilight-theme-engine/api/client';
import { useWishlist } from '@salla.sa/twilight-theme-engine/hooks/useWishlist';
import { CurrencySymbol, Link } from '@salla.sa/twilight-theme-engine/common';
import { formatSallaPlural } from '@salla.sa/twilight-theme-engine/utils';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { SallaRatingStars } from '@salla.sa/twilight-components-react/rating-stars';
import { SallaSocialShare } from '@salla.sa/twilight-components-react/social-share';
import { SallaInstallment } from '@salla.sa/twilight-components-react/installment';
import { SallaPayments } from '@salla.sa/twilight-components-react/payments';
import { ProductMetadata } from './ProductMetadata';
import { WishlistHeartButton } from './WishlistHeartButton';

interface ProductDetailsProps {
  product: Product;
  /** Live SKU of the selected variant; defaults to `product.sku`. */
  sku?: string | null;
  /** Live barcode of the selected variant; defaults to `product.barcode`. */
  barcode?: string | null;
  showTags?: boolean;
}

/**
 * Theme fork of the engine `ProductDetails`.
 *
 * The approved product page puts the whole buy box in one column: brand pill,
 * title, rating, price with a stock badge, the real `<salla-metadata>` specs as
 * compact chips, then the buy row (rendered by `AddToCartForm` right below).
 * Everything renders flat — no `bg-white`, no `rounded`, no card padding — so
 * the column reads as one block. The long description moved to the overview tab
 * (`ProductEnhancedSections`), not above the form.
 *
 * Upgrade notes: `FORKS.md`.
 */
export function ProductDetails({
  product,
  sku = product.sku,
  barcode = product.barcode,
  showTags = true,
}: ProductDetailsProps) {
  const { t } = useTranslation();
  const inStock = !product.is_out_of_stock && product.is_available !== false && product.status !== 'out';

  // Context for all product hooks - contains product data
  const productHookContext = { product };

  return (
    <>
      <HookSlot name={HookName.PRODUCT_DESCRIPTION_START} context={productHookContext} />

      {product.brand?.name && (
        <div className="product-brand-pill">
          <span>{product.brand.name}</span>
        </div>
      )}

      <div className="pdp-title-row">
        <div className="pdp-title-copy">
          <h1 className="pdp-title">{product.name}</h1>
          {product.subtitle && <h2 className="pdp-subtitle">{product.subtitle}</h2>}
        </div>

        {/* share + wishlist, pulled up beside the title on the end side.
            On mobile these move to the gallery overlay bar (`ProductGallery`),
            so this copy is hidden — see `product.scss`. */}
        <div className="product-details__title-actions">
          <SallaSocialShare className="inline-flex" aria-label="social share" />

          <TitleWishlistButton productId={Number(product.id)} />
        </div>
      </div>

      {product.rating && (
        <div className="product-details__rating pdp-rating-row">
          <SallaRatingStars value={product.rating.stars} reviews={product.rating.count} />
        </div>
      )}

      <div className="pdp-price-row">
        <ProductPrice product={product} />

        <span className={`pdp-stock-badge${inStock ? '' : ' is-out'}`}>
          <span className="pdp-stock-dot" aria-hidden="true" />
          {inStock
            ? t('blocks.product.in_stock', 'متوفر في المخزون')
            : t('pages.products.out_of_stock', 'غير متوفر حالياً')}
        </span>
      </div>

      {product.is_taxable && (
        <small className="color-grey">{t('pages.products.tax_included')}</small>
      )}

      {/* Real product specs, from `<salla-metadata>`. Styled as compact chips on
          desktop and as the collapsible accordion on phones (`metadata.scss`). */}
      {product.has_metadata && (
        <div className="pdp-quick-specs">
          <ProductMetadata />
        </div>
      )}

      {!!product.tags?.length && showTags && (
        <div className="pdp-tags">
          {product.tags.map((tag, index, tags) => (
            <Fragment key={tag.name}>
              <Link to={tag.url}>{tag.name}</Link>
              {index < tags.length - 1 && ','}
            </Fragment>
          ))}
        </div>
      )}

      <ProductQuantityInfo product={product} />

      {(sku || barcode) && (
        <dl className="pdp-meta-rows">
          {sku && (
            <div>
              <dt>
                <i className="sicon-barcode" aria-hidden="true" />
                {t('pages.products.sku')}
              </dt>
              <dd className="text-unicode">{sku}</dd>
            </div>
          )}
          {barcode && (
            <div>
              <dt>
                <i className="sicon-barcode" aria-hidden="true" />
                {t('pages.products.barcode')}
              </dt>
              <dd className="text-unicode">{barcode}</dd>
            </div>
          )}
        </dl>
      )}

      {product.show_availability && (
        <div className="pdp-availability">
          <span>
            <i className="sicon-location" aria-hidden="true" />
            {t('pages.products.availability')}
          </span>
          {/* A button, not `href="#!"`: it opens the branch picker and leaves the URL
              and history alone. `with-arrow` turns the arrow to the right in LTR (`ltr.scss`). */}
          <button
            type="button"
            onClick={() =>
              window.salla?.event?.dispatch('scopes::open', {
                mode: 'availability',
                product_id: String(product.id),
              })
            }
            className="group with-arrow"
          >
            {t('pages.products.select_branch')}
            <span className="sicon-keyboard_arrow_left" aria-hidden="true" />
          </button>
        </div>
      )}

      <SallaInstallment
        price={String(
          typeof product.base_currency_price === 'object'
            ? product.base_currency_price.amount
            : product.base_currency_price
        )}
      />

      <div className="pdp-payment-methods">
        <span className="pdp-payment-methods__label">
          {t('pages.product.payment_methods', 'وسائل الدفع المتاحة')}
        </span>
        <SallaPayments />
      </div>

      <HookSlot name={HookName.PRODUCT_DESCRIPTION} context={productHookContext} />
    </>
  );
}

function TitleWishlistButton({ productId }: { productId: number }) {
  const { t } = useTranslation();
  const wishlist = useWishlist();

  return (
    <WishlistHeartButton
      productId={productId}
      pressed={wishlist.has(productId)}
      className={`btn--wishlist animated hidden sm:inline-flex ${wishlist.has(productId) ? 'is-added' : 'not-added'}`}
      onClick={() => window.salla?.wishlist.toggle(productId)}
      ariaLabel={t('pages.products.add_to_wishlist', 'Add to wishlist')}
    />
  );
}

function ProductPrice({ product }: { product: Product }) {
  const { t } = useTranslation();
  // The API converts the amounts but still labels them in the store's own currency.
  const priceCurrency = getActiveCurrency(product.currency);

  return (
    <div className="pdp-price">
      <div className={`pdp-price__sale${product.is_on_sale ? '' : ' hidden'}`}>
        <span className="pdp-price__now">
          {product.sale_price} <CurrencySymbol currency={priceCurrency} />
        </span>
        <span className="pdp-price__was">
          {product.regular_price} <CurrencySymbol currency={priceCurrency} />
        </span>
      </div>

      <div className={`pdp-price__plain${product.is_on_sale ? ' hidden' : ''}`}>
        {product.starting_price && (
          <span className="pdp-price__from">{t('pages.products.starting_price')}</span>
        )}
        <span className="pdp-price__now">
          {product.starting_price ?? product.price} <CurrencySymbol currency={priceCurrency} />
        </span>
      </div>
    </div>
  );
}

function ProductQuantityInfo({ product }: { product: Product }) {
  const { t } = useTranslation();
  // Like Twig's `{% if product.sold_quantity or product.can_show_remained_quantity %}`:
  // a product that sold 0 has nothing to show either, and the box would be an empty gap.
  if (!((product.sold_quantity ?? 0) > 0) && !product.can_show_remained_quantity) {
    return null;
  }

  return (
    <div className="pdp-quantity-info">
      {(product.sold_quantity ?? 0) > 0 && (
        <div className="is-sold">
          <i className="sicon-fire" aria-hidden="true" /> {t('pages.products.sold')}{' '}
          {/* Salla ships `sold_times` in Laravel plural format; resolve it for the count. */}
          <span>{formatSallaPlural(t('pages.products.sold_times'), product.sold_quantity!)}</span>
        </div>
      )}
      {product.can_show_remained_quantity &&
        ((product.quantity ?? 0) > 0 ? (
          <div className="is-remaining">
            {/* live "in stock" dot with pulsing waves */}
            <span className="pdp-stock-dot" aria-hidden="true" />
            {t('blocks.product.in_stock')} ({product.quantity})
          </div>
        ) : (
          <div className="is-sold">
            <i className="sicon-box-bankers" aria-hidden="true" />
            {t('pages.products.remained')} <span>{product.quantity ?? 0}</span>
          </div>
        ))}
    </div>
  );
}
