import { memo } from 'react';
import { Link } from '@salla.sa/twilight-theme-engine/common';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { getCdnImageUrl } from '@salla.sa/twilight-theme-engine/utils/cdn-image';
import { ArrowLeftIcon } from '../icons';

interface BannerItem {
  image?: string;
  url?: string;
  title?: string;
  description?: string;
  icon?: string;
}

export interface EnhancedSquareBannersProps {
  data: {
    banners: BannerItem[];
    /** Optional section heading and subheading, editable in the theme editor. */
    title?: string;
    description?: string;
    position?: number;
    [key: string]: unknown;
  };
}

const TILE_TONES = ['lavender', 'peach', 'mint', 'violet', 'lavender'] as const;

/**
 * Compact discovery tiles. The approved categories/home discovery row is five
 * small icon tiles — not editorial image cards — so the shopper can scan paths
 * quickly. Merchant banner data is kept: image, title, description and URL.
 */
export const EnhancedSquareBanners = memo(function EnhancedSquareBanners({
  data,
}: EnhancedSquareBannersProps) {
  const { t } = useTranslation();
  const { banners, title, description } = data;

  if (!banners.length) return null;

  return (
    <section className="iqraa-discover" aria-label={title || t('blocks.discovery_paths.landmark', 'مسارات الاكتشاف')}>
      {(title || description) && (
        <header className="iqraa-discover__head">
          <h2 className="iqraa-discover__title">
            {title || t('blocks.discovery_paths.title', 'اكتشف المزيد')}
          </h2>
          {description && <p className="iqraa-discover__desc">{description}</p>}
        </header>
      )}

      <div className="iqraa-discover__grid">
        {banners.slice(0, 5).map((banner, index) => (
          // A static settings list without ids; see .react-doctor/false-positives.md.
          // react-doctor-disable-next-line react-doctor/no-array-index-as-key
          <Link
            key={index}
            to={banner.url || '#'}
            className={`iqraa-discover-tile iqraa-discover-tile--${TILE_TONES[index % TILE_TONES.length]}`}
          >
            <span className="iqraa-discover-tile__icon">
              {banner.image ? (
                <img
                  src={getCdnImageUrl(banner.image, { width: 120 }) ?? banner.image}
                  alt=""
                  width="56"
                  height="56"
                  loading="lazy"
                  decoding="async"
                />
              ) : banner.icon ? (
                <i className={banner.icon} aria-hidden="true" />
              ) : (
                <span className="iqraa-discover-tile__dot" aria-hidden="true" />
              )}
            </span>

            <span className="iqraa-discover-tile__body">
              <span className="iqraa-discover-tile__title">
                {banner.title || t('blocks.home.discover_now', 'اكتشف الآن')}
              </span>
              {banner.description && (
                <span className="iqraa-discover-tile__desc">{banner.description}</span>
              )}
            </span>

            <span className="iqraa-discover-tile__arrow" aria-hidden="true">
              <ArrowLeftIcon />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
});
