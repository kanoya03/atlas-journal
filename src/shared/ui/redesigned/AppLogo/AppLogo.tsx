import { memo } from 'react';
import { Link } from 'react-router-dom';
import ArticleIcon from '@/shared/assets/icons/article.svg';
import { classNames } from '@/shared/lib/classNames/classNames';
import { getRouteMain } from '@/shared/const/router';
import cls from './AppLogo.module.scss';

interface AppLogoProps {
    className?: string;
    compact?: boolean;
}

const journalName = 'Atlas Journal';

export const AppLogo = memo(({ className, compact }: AppLogoProps) => (
    <Link
        to={getRouteMain()}
        aria-label={journalName}
        className={classNames(cls.logo, {}, [className])}
    >
        <span className={cls.mark}>
            <ArticleIcon aria-hidden />
        </span>
        {!compact && <span className={cls.name}>{journalName}</span>}
    </Link>
));
