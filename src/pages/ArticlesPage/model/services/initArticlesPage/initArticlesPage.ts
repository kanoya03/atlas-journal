import { createAsyncThunk } from '@reduxjs/toolkit';
import { ThunkConfig } from '@/app/providers/StoreProvider';
import { readArticleFilters } from '../../../lib/articleFilters';
import { articlesPageActions } from '../../slices/articlesPageSlice';
import { fetchArticlesList } from '../fetchArticlesList/fetchArticlesList';

export const initArticlesPage = createAsyncThunk<
    void,
    URLSearchParams,
    ThunkConfig<string>
>('articlesPage/initArticlesPage', async (searchParams, { dispatch }) => {
    const filters = readArticleFilters(searchParams);
    dispatch(articlesPageActions.applyFilters(filters));
    await dispatch(fetchArticlesList({ replace: true, page: 1 }));
});
