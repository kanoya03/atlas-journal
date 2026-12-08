import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { classNames } from '@/shared/lib/classNames/classNames';
import { ThemeSwitcher } from '@/features/ThemeSwitcher';
import { LangSwitcher } from '@/features/LangSwitcher';
import { AppLogo } from '@/shared/ui/redesigned/AppLogo';
import ArrowIcon from '@/shared/assets/icons/arrow-bottom.svg';
import { SidebarItem } from '../SidebarItem/SidebarItem';
import { useSidebarItems } from '../../model/selectors/getSidebarItems';
import cls from './Sidebar.module.scss';

interface SidebarProps {
    className?: string;
}

export const Sidebar = memo(({ className }: SidebarProps) => {
    const { t } = useTranslation();
    const [collapsed, setCollapsed] = useState(false);
    const items = useSidebarItems();

    return (
        <aside
            data-testid="sidebar"
            className={classNames(cls.Sidebar, { [cls.collapsed]: collapsed }, [className])}
        >
            <AppLogo className={cls.logo} compact={collapsed} />
            <nav id="journal-navigation" className={cls.items} aria-label={t('Навигация по журналу')}>
                {items.map((item) => (
                    <SidebarItem item={item} collapsed={collapsed} key={item.path} />
                ))}
            </nav>
            <div className={cls.switchers}>
                <ThemeSwitcher />
                <LangSwitcher short />
            </div>
            <button
                type="button"
                data-testid="sidebar-toggle"
                aria-label={collapsed ? t('Развернуть меню') : t('Свернуть меню')}
                aria-controls="journal-navigation"
                aria-expanded={!collapsed}
                className={cls.collapseBtn}
                onClick={() => setCollapsed((prev) => !prev)}
            >
                <ArrowIcon aria-hidden />
            </button>
        </aside>
    );
});
