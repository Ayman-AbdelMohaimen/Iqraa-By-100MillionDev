import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { ArrowLeftIcon } from '../icons';

interface LinkItem {
  url?: string;
  icon?: string;
  image?: string;
  title?: string;
  link_title?: string;
  link_subtitle?: string;
  description?: string;
}

interface Category {
  url?: string;
  icon?: string;
  image?: string;
  name?: string;
  description?: string;
}

export interface MainLinksProps {
  data: {
    links?: LinkItem[];
    categories?: Category[];
    show_cats?: boolean;
    show_controls?: boolean;
    auto_play?: boolean;
    is_slider?: boolean;
    rounded_links?: boolean;
    centered_force?: boolean;
    custom_classes?: string;
    vertical_links?: boolean;
    grayscale_links?: boolean;
    simplified_links?: boolean;
    merge_links_with_top_component?: boolean;
    title?: string;
    description?: string;
    position?: number;
    [key: string]: unknown;
  };
}

function NeedIcon({ title, index }: { title?: string; index: number }) {
  const t = title || '';
  if (t.includes('قراءة') || index % 4 === 0) {
    return (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    );
  }
  if (t.includes('دراس') || t.includes('بحث') || index % 4 === 1) {
    return (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21.42 10.922a1 1 0 0 0-.019-.838L12.83 3.18a2 2 0 0 0-1.66 0L2.6 10.084a1 1 0 0 0 0 1.832l8.57 6.904a2 2 0 0 0 1.66 0l8.57-6.904a1 1 0 0 0 .02-.994z" />
        <path d="M6 13.5v5c0 1.5 2.5 3 6 3s6-1.5 6-3v-5" />
      </svg>
    );
  }
  if (t.includes('عمل') || t.includes('إنتاج') || index % 4 === 2) {
    return (
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16" />
        <path d="M8 13v-2" />
        <path d="M12 13V9" />
        <path d="M16 13v-4" />
      </svg>
    );
  }
  return (
    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="7" width="12" height="14" rx="2" />
      <path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
      <path d="M9 13h6" />
      <path d="m14 10 2 2" />
    </svg>
  );
}

/** Four pastel tile surfaces, cycled for stores with more than four links. */
const TILE_TONES = ['lavender', 'peach', 'mint', 'violet'] as const;

/**
 * "Shop by need" tiles — the approved home layout. Each link is a soft pastel
 * card with a large icon, a bold title, an optional one-line description and a
 * round arrow at the bottom start corner.
 *
 * The engine's main-links block rendered a carousel of circular avatar bubbles.
 * The approved design is a static, responsive grid, so the slider wrapper (and
 * its Swiper bundle) is dropped here: the grid reflows to one column on phones
 * and two on tablets. Merchant links/categories and the block title are kept.
 */
export const MainLinks = memo(function MainLinks({ data }: MainLinksProps) {
  const {
    links = [],
    categories = [],
    show_cats: showCats = false,
    title,
    description,
  } = data;

  const items = showCats ? categories : links;
  if (!items.length) return null;

  return (
    <section className="iqraa-needs" id="shop-by-need" aria-labelledby="iqraa-needs-title">
      <header className="iqraa-needs__head">
        <h2 className="iqraa-needs__title" id="iqraa-needs-title">
          {title || 'تسوق حسب احتياجك'}
        </h2>
        <p className="iqraa-needs__desc">
          {description || 'اختر ما يناسب أسلوبك في القراءة والتعلم والعمل'}
        </p>
      </header>

      <div className="iqraa-needs__grid">
        {items.map((item, index) => {
          const category = item as Category;
          const link = item as LinkItem;
          const itemTitle = showCats ? category.name : link.title || link.link_title;
          const itemIcon = showCats ? category.icon : link.icon;
          const itemImage = showCats ? category.image : link.image;
          const itemSubtitle = showCats
            ? category.description
            : link.link_subtitle || link.description;
          const itemUrl = item.url || '#';

          if (!itemTitle && !showCats) return null;

          return (
            <Link
              // A static settings list with no id; the url is used where one
              // exists: see .react-doctor/false-positives.md.
              // react-doctor-disable-next-line react-doctor/no-array-index-as-key
              key={itemUrl === '#' ? index : itemUrl}
              to={itemUrl}
              className={`iqraa-need iqraa-need--${TILE_TONES[index % TILE_TONES.length]}`}
            >
              <span className="iqraa-need__icon">
                {itemImage ? (
                  <img
                    // The CDN's 160px copy stays sharp at 80px on 2x screens.
                    src={getCdnImageUrl(itemImage, { width: 160 }) ?? itemImage}
                    width="80"
                    height="80"
                    // The title right after it names the link; an alt would say it twice.
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                ) : itemIcon ? (
                  <i className={itemIcon} aria-hidden="true" />
                ) : (
                  <NeedIcon title={itemTitle} index={index} />
                )}
              </span>

              <span className="iqraa-need__title">{itemTitle}</span>
              {itemSubtitle && <span className="iqraa-need__subtitle">{itemSubtitle}</span>}

              <span className="iqraa-need__arrow" aria-hidden="true">
                <ArrowLeftIcon />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
});
