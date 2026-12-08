import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { getUserAuthData } from '@/entities/User';
import { LoginModal } from '@/features/AuthByUsername';
import { getRouteAbout, getRouteArticles } from '@/shared/const/router';
import { AppLink } from '@/shared/ui/redesigned/AppLink';
import { Page } from '@/widgets/Page';
import cls from './MainPage.module.scss';

const MainPage = () => {
    const { t } = useTranslation('main');
    const topics = [
        { image: '/media/technology.jpg', title: t('technology.title'), description: t('technology.description') },
        { image: '/media/science.jpg', title: t('science.title'), description: t('science.description') },
        { image: '/media/economics.jpg', title: t('economics.title'), description: t('economics.description') },
    ];
    const authData = useSelector(getUserAuthData);
    const [isLoginOpen, setLoginOpen] = useState(false);

    return (
        <Page data-testid="MainPage" className={cls.page}>
            <section className={cls.hero} aria-labelledby="journal-title">
                <div className={cls.heroCopy}>
                    <h1 id="journal-title">{t('title')}</h1>
                    <p>{t('intro')}</p>
                    <div className={cls.actions}>
                        {authData ? (
                            <AppLink to={getRouteArticles()} className={cls.primary}>
                                {t('browse')}
                            </AppLink>
                        ) : (
                            <button type="button" className={cls.primary} onClick={() => setLoginOpen(true)}>
                                {t('tryDemo')}
                            </button>
                        )}
                        <AppLink to={getRouteAbout()} className={cls.secondary}>
                            {t('about')}
                        </AppLink>
                    </div>
                </div>
                <img
                    className={cls.cover}
                    src="/media/journal.jpg"
                    alt=""
                    width={1254}
                    height={1254}
                />
            </section>
            <section className={cls.topics} aria-labelledby="journal-topics">
                <h2 id="journal-topics">{t('topics')}</h2>
                <ul className={cls.topicGrid}>
                    {topics.map(({ image, title, description }) => (
                        <li key={image} className={cls.topic}>
                            <img
                                src={image}
                                alt=""
                                loading={__PROJECT__ === 'storybook' ? 'eager' : 'lazy'}
                            />
                            <div>
                                <h3>{title}</h3>
                                <p>{description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
            {isLoginOpen && <LoginModal isOpen={isLoginOpen} onClose={() => setLoginOpen(false)} />}
        </Page>
    );
};

export default MainPage;
