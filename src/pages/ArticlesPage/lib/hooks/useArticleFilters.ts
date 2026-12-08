import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { ArticleSortField, ArticleType, ArticleView } from '@/entities/Article';
import { SortOrder } from '@/shared/types/sort';
import { useAppDispatch } from '@/shared/lib/hooks/useAppDispatch/useAppDispatch';
import { getArticlesPageView } from '../../model/selectors/articlesPageSelectors';
import { articlesPageActions } from '../../model/slices/articlesPageSlice';
import { readArticleFilters } from '../articleFilters';

export function useArticleFilters() {
    const view = useSelector(getArticlesPageView);
    const dispatch = useAppDispatch();
    const [params, setParams] = useSearchParams();
    const filters = readArticleFilters(params);

    const changeFilter = (
        key: keyof typeof filters,
        value: string,
        replace = false,
    ) => {
        if (filters[key] === value) return;
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace });
    };

    return {
        ...filters,
        view,
        onChangeView: (value: ArticleView) =>
            dispatch(articlesPageActions.setView(value)),
        onChangeSort: (value: ArticleSortField) => changeFilter('sort', value),
        onChangeOrder: (value: SortOrder) => changeFilter('order', value),
        onChangeSearch: (value: string) => changeFilter('search', value, true),
        onChangeType: (value: ArticleType) => changeFilter('type', value),
    };
}
