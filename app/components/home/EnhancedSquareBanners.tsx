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

function DiscoverIcon({ title, index }: { title?: string; index: number }) {
  const t = title || '';
  if (t.includes('أجهزة') || index === 0) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }
  if (t.includes('ملحق') || index === 1) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m12 3 1.912 5.885L20 10.8l-4.706 3.42 1.794 5.98L12 16.5l-5.088 3.7 1.794-5.98L4 10.8l6.088-1.915L12 3z" />
      </svg>
    );
  }
  if (t.includes('عرض') || t.includes('عروض') || index === 2) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
        <path d="M7 7h.01" />
      </svg>
    );
  }
  if (t.includes('مدونة') || t.includes('مقال') || index === 3) {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
        <path d="M6 6h10" />
        <path d="M6 10h10" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect width="20" height="14" x="2" y="7" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </svg>
  );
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
                <DiscoverIcon title={banner.title} index={index} />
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
