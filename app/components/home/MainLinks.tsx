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
                ) : null}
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
