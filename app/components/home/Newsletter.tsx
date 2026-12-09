import { memo, useState, type FormEvent } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { Mail01Icon } from '../icons';
import { resolveImageSetting, useThemeMediaSettings } from '../../lib/themeMedia';

export interface NewsletterProps {
  data?: {
    title?: string;
    description?: string;
    background_image?: string;
    [key: string]: unknown;
  };
}

export const Newsletter = memo(function Newsletter({ data }: NewsletterProps = {}) {
  const { t } = useTranslation();
  const themeMedia = useThemeMediaSettings();
  const bgImage = resolveImageSetting(data?.background_image, themeMedia.newsletter_bg_image);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      return;
    }
    if (typeof window !== 'undefined' && window.salla?.notify?.success) {
      window.salla.notify.success(t('blocks.footer.newsletter_success', 'تم الاشتراك بنجاح'));
    }
    setStatus('success');
    setEmail('');
  };

  return (
    <section
      className="iqraa-newsletter container my-8 md:my-14"
      aria-label={t('blocks.footer.newsletter', 'النشرة البريدية')}
    >
      <div
        className={`iqraa-newsletter__card${bgImage ? ' iqraa-newsletter__card--with-bg' : ''}`}
        style={bgImage ? { backgroundImage: `url(${bgImage})` } : undefined}
      >
        <div className="iqraa-newsletter__content">
          <span className="iqraa-newsletter__icon" aria-hidden="true">
            <Mail01Icon />
          </span>
          <div className="iqraa-newsletter__text">
            <h2 className="iqraa-newsletter__title">
              {data?.title ||
                t('blocks.home.newsletter_title', 'كن أول من يعرف بالعروض الجديدة')}
            </h2>
            <p className="iqraa-newsletter__desc">
              {data?.description ||
                t(
                  'blocks.home.newsletter_desc',
                  'اشترك في نشرتنا البريدية لتصلك أحدث الأجهزة والعروض والمقالات.'
                )}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="iqraa-newsletter__form">
          {status === 'success' ? (
            <p className="iqraa-newsletter__success" role="status">
              {t('blocks.footer.newsletter_success', 'تم الاشتراك بنجاح')}
            </p>
          ) : (
            <>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') setStatus('idle');
                }}
                placeholder={t('blocks.footer.newsletter_placeholder', 'أدخل بريدك الإلكتروني')}
                required
                aria-label={t('blocks.footer.newsletter_placeholder', 'البريد الإلكتروني')}
                className="iqraa-newsletter__input"
              />
              <button type="submit" className="iqraa-newsletter__btn">
                {t('blocks.footer.newsletter_subscribe', 'اشتراك الآن')}
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
});
