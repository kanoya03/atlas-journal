import { useTranslation } from 'react-i18next';
import { memo, useState } from 'react';
import { useSelector } from 'react-redux';
import { classNames } from '@/shared/lib/classNames/classNames';
import { getRouteArticleCreate } from '@/shared/const/router';
import { AppLink } from '@/shared/ui/redesigned/AppLink';
import { LoginModal } from '@/features/AuthByUsername';
import { getUserAuthData } from '@/entities/User';
import { NotificationButton } from '@/features/notificationButton';
import { AvatarDropdown } from '@/features/avatarDropdown';
import cls from './Navbar.module.scss';

interface NavbarProps {
    className?: string;
}

export const Navbar = memo(({ className }: NavbarProps) => {
    const { t } = useTranslation();
    const authData = useSelector(getUserAuthData);
    const [isAuthModal, setIsAuthModal] = useState(false);

    return (
        <header className={classNames(cls.Navbar, {}, [className])}>
            {authData ? (
                <>
                    <AppLink
                        to={getRouteArticleCreate()}
                        className={cls.action}
                    >
                        {t('Создать статью')}
                    </AppLink>
                    <NotificationButton />
                    <AvatarDropdown />
                </>
            ) : (
                <button
                    type="button"
                    className={cls.action}
                    onClick={() => setIsAuthModal(true)}
                >
                    {t('Войти')}
                </button>
            )}
            {isAuthModal && (
                <LoginModal
                    isOpen={isAuthModal}
                    onClose={() => setIsAuthModal(false)}
                />
            )}
        </header>
    );
});
