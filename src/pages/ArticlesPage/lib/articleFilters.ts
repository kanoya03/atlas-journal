import { ArticleSortField, ArticleType } from '@/entities/Article';
import { SortOrder } from '@/shared/types/sort';

export function readArticleFilters(params: URLSearchParams) {
    const sort = params.get('sort') as ArticleSortField;
    const type = params.get('type') as ArticleType;
    const order: SortOrder = params.get('order') === 'desc' ? 'desc' : 'asc';

    return {
        sort: Object.values(ArticleSortField).includes(sort)
            ? sort
            : ArticleSortField.CREATED,
        type: Object.values(ArticleType).includes(type)
            ? type
            : ArticleType.ALL,
        search: params.get('search') ?? '',
        order,
    };
}
