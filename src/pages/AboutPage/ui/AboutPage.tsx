import { useTranslation } from 'react-i18next';
import { getRouteMain } from '@/shared/const/router';
import { AppLink } from '@/shared/ui/redesigned/AppLink';
import { Page } from '@/widgets/Page';
import cls from './AboutPage.module.scss';

const AboutPage = () => {
    const { t } = useTranslation('about');

    return (
        <Page data-testid="AboutPage">
            <section className={cls.panel}>
                <h1>{t('title')}</h1>
                <p>{t('description')}</p>
                <p>{t('reading')}</p>
                <AppLink to={getRouteMain()}>{t('home')}</AppLink>
            </section>
        </Page>
    );
};

export default AboutPage;
