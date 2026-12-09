import { memo, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import type { Product } from '@salla.sa/twilight-theme-engine/types';
import { youtubeFacades } from '../../lib/descriptionVideos';
import { resolveImageSetting, useThemeMediaSettings } from '../../lib/themeMedia';
import { ProductMetadata } from './ProductMetadata';

const DEFAULT_PDP_OVERVIEW_IMAGE =
  'https://cdn.files.salla.network/other/1935517889/77ef714f-cec6-4030-b79e-1834d356604b-original.webp';

export interface ProductEnhancedSectionsProps {
  product: Product;
  reviewCount?: number;
  /** Controlled tab, used by legacy callers. */
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
}

/** An `<iframe>` start tag; quoted values may hold `>`. */
const IFRAME_TAG = /<iframe\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi;

/** Embedded players load lazily unless the merchant already set `loading`. */
function lazyIframes(html: string): string {
  return html.replace(IFRAME_TAG, (tag) =>
    /\sloading\s*=/i.test(tag.replace(/"[^"]*"|'[^']*'/g, '""'))
      ? tag
      : tag.replace(/^<iframe/i, '<iframe loading="lazy"')
  );
}

const ACCESSORY_PATTERN =
  /(حافظة|حافظات|غلاف|أغطية|غطاء|قلم|أقلام|رؤوس|نيب|واقي|حماية|لوحة مفاتيح|كيبورد|تحكم|ريموت|شاحن|كابل|كيبل|حامل|ملحق|إكسسوار|اكسسوار|\bcase\b|\bcases\b|\bcover\b|\bcovers\b|\bsleeve\b|\bstylus\b|\bpen\b|\bnib\b|\bnibs\b|\btips\b|\bprotector\b|\bkeyboard\b|\bremote\b|\bcontroller\b|\bcable\b|\bcharger\b|\bstand\b|\baccessor)/i;

function isAccessoryProduct(product: Product): boolean {
  const haystack = [
    product.category?.name,
    product.name,
    ...(product.tags?.map((tag) => tag.name) ?? []),
  ]
    .filter(Boolean)
    .join(' ');
  return ACCESSORY_PATTERN.test(haystack);
}

export const ProductEnhancedSections = memo(function ProductEnhancedSections({
  product,
  reviewCount = 0,
  activeTab: controlledTab,
  onSelectTab,
}: ProductEnhancedSectionsProps) {
  const { t } = useTranslation();
  const [internalTab, setInternalTab] = useState<string>('overview');
  const activeTab = controlledTab ?? internalTab;
  const [playingVideos, setPlayingVideos] = useState<ReadonlySet<number>>(() => new Set());

  const totalReviews = product.rating?.count ?? reviewCount;

  const tabs = useMemo(
    () => [
      { id: 'overview', label: t('pages.product.tabs.overview', 'نظرة عامة') },
      { id: 'specs', label: t('pages.product.tabs.specs', 'المواصفات') },
      { id: 'reviews', label: t('pages.product.tabs.reviews', 'المراجعات') },
      { id: 'faq', label: t('pages.product.tabs.faq', 'الأسئلة الشائعة') },
    ],
    [t]
  );

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabChange = (tab: string) => {
    if (controlledTab === undefined) setInternalTab(tab);
    onSelectTab?.(tab);
    if (tab === 'reviews') {
      const el = document.querySelector('salla-comments') || document.querySelector('.s-block--comments');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /** WAI-ARIA tab keyboard pattern: arrows move between tabs, Home/End jump. */
  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;

    event.preventDefault();
    handleTabChange(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  const description = useMemo(() => {
    if (!product.description) return '';
    return youtubeFacades(
      lazyIframes(product.description.replace(/&nbsp;/g, '\n')),
      playingVideos,
      t('pages.products.play_video', 'Play video')
    );
  }, [playingVideos, product.description, t]);

  const playVideo = (event: MouseEvent<HTMLElement>) => {
    const facade = (event.target as Element).closest?.('[data-video-index]');
    if (!facade) return;
    const index = Number(facade.getAttribute('data-video-index'));
    setPlayingVideos((current) => new Set(current).add(index));
  };

  const themeMedia = useThemeMediaSettings();
  const isAccessory = useMemo(() => isAccessoryProduct(product), [product]);

  const audienceList = isAccessory
    ? [
        t(
          'pages.product.accessory_audience.compatibility',
          'ملاك أجهزة القراءة والكتابة الإلكترونية الباحثون عن ملحقات متوافقة'
        ),
        t(
          'pages.product.accessory_audience.protection',
          'من يبحث عن حماية إضافية وتجربة استخدام أكثر سلاسة'
        ),
        t(
          'pages.product.accessory_audience.commuters',
          'الطلاب والمهنيون كثيرو التنقل والاستخدام اليومي'
        ),
        t(
          'pages.product.accessory_audience.quality',
          'من يفضّل الملحقات الأصلية والموثوقة لإطالة عمر الجهاز'
        ),
      ]
    : [
        t('pages.product.audience.students', 'الطلاب والباحثون والمحاضرون'),
        t('pages.product.audience.professionals', 'المهنيون والمدراء الذين يدونون الملاحظات اليومية'),
        t('pages.product.audience.readers', 'محبو القراءة والمحتوى الرقمي الطويل'),
        t('pages.product.audience.focused', 'من يبحث عن جهاز متكامل للقراءة والكتابة والإنتاجية'),
      ];

  const faqItems = isAccessory
    ? [
        {
          q: t('pages.product.accessory_faq.q1', 'هل هذا الملحق أصلي وعالي الجودة؟'),
          a: t(
            'pages.product.accessory_faq.a1',
            'نعم، جميع الملحقات في منصة اقرأ مختارة بعناية وبجودة تصنيع عالية ومضمونة.'
          ),
        },
        {
          q: t('pages.product.accessory_faq.q2', 'كيف أتأكد من توافق الملحق مع جهازي؟'),
          a: t(
            'pages.product.accessory_faq.a2',
            'يمكنك مراجعة الموديلات المتوافقة في عنوان أو وصف المنتج وتبويب المواصفات، أو التواصل مع دعم اقرأ للمساعدة قبل الشراء.'
          ),
        },
        {
          q: t('pages.product.faq.q3', 'هل يوجد ضمان ودعم فني؟'),
          a: t(
            'pages.product.faq.a3',
            'نعم، نوفر ضماناً رسمياً ودعماً فنياً عربياً قبل وبعد الشراء من خلال منصة اقرأ.'
          ),
        },
      ]
    : [
        {
          q: t('pages.product.faq.q1', 'هل الجهاز مناسب للقراءة لفترات طويلة؟'),
          a: t(
            'pages.product.faq.a1',
            'نعم، شاشة الحبر الإلكتروني مصممة لتقليل إجهاد العين وتوفير تجربة قراءة مريحة لفترات طويلة.'
          ),
        },
        {
          q: t('pages.product.faq.q2', 'هل يدعم اللغة العربية؟'),
          a: t(
            'pages.product.faq.a2',
            'نعم، تدعم القراءة والكتابة وتصفح التطبيقات باللغة العربية بدقة عالية وبشكل كامل.'
          ),
        },
        {
          q: t('pages.product.faq.q3', 'هل يوجد ضمان ودعم فني؟'),
          a: t(
            'pages.product.faq.a3',
            'نعم، نوفر ضماناً رسمياً ودعماً فنياً عربياً قبل وبعد الشراء من خلال منصة اقرأ.'
          ),
        },
      ];

  return (
    <div className="iqraa-pdp-sections mt-12 w-full">
      <div className="pdp-trust-strip">
        <div className="pdp-trust-strip__item">
          <span className="pdp-trust-strip__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
          </span>
          <div>
            <strong>{t('pages.product.trust.shipping', 'شحن مجاني')}</strong>
            <span>{t('pages.product.trust.shipping_desc', 'على الأجهزة المؤهلة')}</span>
          </div>
        </div>
        <div className="pdp-trust-strip__item">
          <span className="pdp-trust-strip__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </span>
          <div>
            <strong>{t('pages.product.trust.warranty', 'ضمان رسمي')}</strong>
            <span>{t('pages.product.trust.warranty_desc', 'من الوكيل المعتمد')}</span>
          </div>
        </div>
        <div className="pdp-trust-strip__item">
          <span className="pdp-trust-strip__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>
          </span>
          <div>
            <strong>{t('pages.product.trust.support', 'دعم فني عربي')}</strong>
            <span>{t('pages.product.trust.support_desc', 'قبل وبعد الشراء')}</span>
          </div>
        </div>
        <div className="pdp-trust-strip__item">
          <span className="pdp-trust-strip__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </span>
          <div>
            <strong>{t('pages.product.trust.payment', 'دفع آمن')}</strong>
            <span>{t('pages.product.trust.payment_desc', 'ومتعدد الوسائل')}</span>
          </div>
        </div>
      </div>

      <div
        className="pdp-tabs-nav"
        role="tablist"
        aria-label={t('pages.product.tabs.aria', 'تبويبات تفاصيل المنتج')}
        aria-orientation="horizontal"
      >
        {tabs.map((tab, index) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              type="button"
              id={`pdp-tab-${tab.id}`}
              role="tab"
              aria-selected={selected}
              aria-controls={`pdp-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => handleTabChange(tab.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`pdp-tab-btn${selected ? ' is-active' : ''}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pdp-tab-content">
        {activeTab === 'overview' && (
          <div
            id="pdp-panel-overview"
            role="tabpanel"
            aria-labelledby="pdp-tab-overview"
            tabIndex={0}
            className="pdp-overview"
          >
            <div className="pdp-overview__about">
              <h2 className="pdp-section-title">{t('pages.product.about', 'عن المنتج')}</h2>
              {description ? (
                <article
                  className="article--main product__description"
                  onClick={playVideo}
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              ) : (
                <p className="pdp-overview__lead">
                  {t(
                    'pages.product.about_fallback',
                    'اكتشف تجربة استخدام مريحة تجمع بين القراءة والكتابة والإنتاجية في جهاز واحد.'
                  )}
                </p>
              )}
            </div>

            <div className="pdp-overview__grid">
              <div className="pdp-overview__card">
                <h3 className="pdp-section-title">{t('pages.product.audience_title', 'مناسب لمن؟')}</h3>
                <ul className="pdp-check-list">
                  {audienceList.map((item) => (
                    <li key={item}>
                      <span className="pdp-check-list__icon" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pdp-overview__card pdp-overview__card--media">
                <div className="pdp-overview__card-copy">
                  <h3 className="pdp-section-title">
                    {isAccessory
                      ? t(
                          'pages.product.accessory_overview_card_title',
                          'جودة عالية وتوافق موثوق'
                        )
                      : t('pages.product.overview_card_title', 'قراءة، كتابة، وإنتاجية في جهاز واحد')}
                  </h3>
                  <p>
                    {isAccessory
                      ? t(
                          'pages.product.accessory_overview_card_desc',
                          'مصمم ليمنحك حماية أفضل وتجربة استخدام أكثر راحة وسلاسة مع أجهزتك المتوافقة.'
                        )
                      : t(
                          'pages.product.overview_card_desc',
                          'شاشة مريحة للعين مع تجربة تركيز عالية، ودعم لتدوين الملاحظات وإدارة المهام اليومية.'
                        )}
                  </p>
                </div>
                <img
                  src={resolveImageSetting(
                    product.images?.[1]?.url,
                    product.image?.url,
                    product.images?.[0]?.url,
                    themeMedia.pdp_overview_fallback_image,
                    DEFAULT_PDP_OVERVIEW_IMAGE
                  )}
                  alt={product.name}
                  className="pdp-overview__image"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'specs' && (
          <div
            id="pdp-panel-specs"
            role="tabpanel"
            aria-labelledby="pdp-tab-specs"
            tabIndex={0}
            className="pdp-specs"
          >
            <div className="pdp-specs__card">
              <h2 className="pdp-section-title">{t('pages.product.specs_title', 'المواصفات الفنية')}</h2>
              {product.has_metadata ? (
                <ProductMetadata />
              ) : (
                <p className="pdp-overview__lead">
                  {t('pages.product.specs_empty', 'سيتم إضافة المواصفات التفصيلية لهذا المنتج قريباً.')}
                </p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div
            id="pdp-panel-reviews"
            role="tabpanel"
            aria-labelledby="pdp-tab-reviews"
            tabIndex={0}
            className="pdp-reviews"
          >
            <div className="pdp-reviews__card">
              <h2 className="pdp-section-title">{t('pages.product.reviews_title', 'تقييمات العملاء')}</h2>
              <div className="pdp-reviews__summary">
                <span className="pdp-reviews__score">{(product.rating?.stars ?? 0).toFixed(1)}</span>
                <div>
                  <strong>{t('pages.product.reviews_out_of', 'من 5 نجوم')}</strong>
                  <p>
                    {t('pages.product.reviews_based_on', 'بناءً على {{count}} تقييم', {
                      count: totalReviews,
                    })}
                  </p>
                </div>
              </div>
              <p className="pdp-overview__lead">
                {t(
                  'pages.product.reviews_hint',
                  'يمكنك الاطلاع على تجارب العملاء أسفل هذه الصفحة في قسم المراجعات.'
                )}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div
            id="pdp-panel-faq"
            role="tabpanel"
            aria-labelledby="pdp-tab-faq"
            tabIndex={0}
            className="pdp-faq"
          >
            <div className="pdp-faq__card">
              <h2 className="pdp-section-title">{t('pages.product.faq_title', 'الأسئلة الشائعة')}</h2>
              <div className="pdp-faq__list">
                {faqItems.map((item) => (
                  <details key={item.q} className="pdp-faq__item">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});
