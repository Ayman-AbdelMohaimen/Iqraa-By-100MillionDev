import { createFileRoute } from '@tanstack/react-router';
import { BusinessPage } from '../components/business/BusinessPage';

export const Route = createFileRoute('/{-$locale}/business')({
  head: ({ params }) => {
    const isEn = params.locale === 'en';
    return {
      meta: [
        {
          title: isEn
            ? 'Business & Enterprise Solutions | Iqraa Platform'
            : 'حلول المؤسسات والشركات | منصة اقرأ',
        },
        {
          name: 'description',
          content: isEn
            ? 'Integrated BOOX e-ink solutions and bulk supply for schools, universities, companies, and government entities in Saudi Arabia.'
            : 'حلول متكاملة وتوريد أجهزة الحبر الإلكتروني BOOX للمدارس والجامعات والشركات والجهات الحكومية في المملكة العربية السعودية.',
        },
      ],
    };
  },
  component: BusinessComponent,
});

function BusinessComponent() {
  return <BusinessPage />;
}
