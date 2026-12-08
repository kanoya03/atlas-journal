import { memo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import ThemeIcon from '@/shared/assets/icons/theme.svg';
import { useTheme } from '@/shared/lib/hooks/useTheme/useTheme';
import { useAppDispatch } from '@/shared/lib/hooks/useAppDispatch/useAppDispatch';
import { saveJsonSettings } from '@/entities/User';
import { Button } from '@/shared/ui/redesigned/Button';
import { Icon } from '@/shared/ui/redesigned/Icon';

interface ThemeSwitcherProps {
    className?: string;
}

export const ThemeSwitcher = memo(({ className }: ThemeSwitcherProps) => {
    const { t } = useTranslation();
    const { toggleTheme } = useTheme();
    const dispatch = useAppDispatch();

    const onToggle = useCallback(() => {
        toggleTheme((theme) => dispatch(saveJsonSettings({ theme })));
    }, [dispatch, toggleTheme]);

    return (
        <Button className={className} variant="clear" aria-label={t('Сменить тему')} onClick={onToggle}>
            <Icon Svg={ThemeIcon} width={28} height={28} aria-hidden />
        </Button>
    );
});
