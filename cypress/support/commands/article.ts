import { Article, ArticleDraft } from '../../../src/entities/Article';
import { sessionRequest } from '../api';

const defaultArticle = {
    title: 'Test article',
    subtitle: 'A new article for the test catalogue',
    img: '/media/science.jpg',
    type: ['SCIENCE'],
    blocks: [
        {
            id: '1',
            type: 'TEXT',
            title: 'Introduction',
            paragraphs: ['A short example.'],
        },
    ],
};

export const createArticle = (article?: ArticleDraft) => {
    return sessionRequest<Article>({
        method: 'POST',
        url: '/articles',
        body: article ?? defaultArticle,
    }).then((response) => response.body);
};

export const removeArticle = (articleId: string) => {
    return sessionRequest<void>({
        method: 'DELETE',
        url: `/articles/${articleId}`,
    });
};

declare global {
    namespace Cypress {
        interface Chainable {
            createArticle(article?: ArticleDraft): Chainable<Article>;
            removeArticle(articleId: string): Chainable<Cypress.Response<void>>;
        }
    }
}
