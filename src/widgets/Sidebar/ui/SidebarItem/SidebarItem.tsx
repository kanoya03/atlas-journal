import { memo } from 'react';
import { classNames } from '@/shared/lib/classNames/classNames';
import { AppLink } from '@/shared/ui/redesigned/AppLink';
import { SidebarItemType } from '../../model/types/sidebar';
import cls from './SidebarItem.module.scss';

interface SidebarItemProps {
    item: SidebarItemType;
    collapsed: boolean;
}

export const SidebarItem = memo(({ item, collapsed }: SidebarItemProps) => {
    const { text: label } = item;

    return (
        <AppLink
            to={item.path}
            aria-label={label}
            title={collapsed ? label : undefined}
            className={classNames(cls.item, { [cls.collapsed]: collapsed })}
            activeClassName={cls.active}
        >
            <item.Icon className={cls.icon} aria-hidden />
            <span className={cls.link}>{label}</span>
        </AppLink>
    );
});
