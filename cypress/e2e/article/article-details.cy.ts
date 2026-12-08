let currentArticleId = '';
describe('Пользователь заходит на страницу статьи', () => {
    beforeEach(() => {
        cy.login();
        cy.createArticle().then((article) => {
            currentArticleId = article.id;
            cy.visit(`articles/${article.id}`);
        });
    });
    afterEach(() => {
        cy.removeArticle(currentArticleId);
    });
    it('И видит содержимое статьи', () => {
        cy.getByTestId('ArticleDetails.Info').should('exist');
    });
    it('И видит список рекоммендаций', () => {
        cy.getByTestId('ArticleRecommendationsList').should('exist');
    });
    it('И оставляет комментарий', () => {
        cy.getByTestId('ArticleDetails.Info');
        cy.getByTestId('AddCommentForm').scrollIntoView();
        cy.addComment('text');
        cy.getByTestId('CommentCard.Content').should('have.length', 1);
    });
    it('Сохраняет черновик комментария при ошибке API', () => {
        cy.intercept('POST', '**/comments', { statusCode: 503 }).as(
            'failedComment',
        );
        cy.addComment('Draft to retry');
        cy.wait('@failedComment');
        cy.getByTestId('AddCommentForm.Input').should(
            'have.value',
            'Draft to retry',
        );
        cy.get('[role=alert]').should('be.visible');
    });
    it('Сохраняет изменения автора статьи', () => {
        cy.visit(`/articles/${currentArticleId}/edit`);
        cy.get('main form input').first().clear().type('Updated title');
        cy.get('main form button[type=submit]').click();
        cy.location('pathname').should('eq', `/articles/${currentArticleId}`);
        cy.getByTestId('ArticleDetails.Info').should(
            'contain.text',
            'Updated title',
        );
    });
    it('И ставит оценку', () => {
        cy.getByTestId('ArticleDetails.Info');
        cy.getByTestId('RatingCard').scrollIntoView();
        cy.setRate(4, 'feedback');
        cy.get('[data-selected=true]').should('have.length', 4);
    });
    it('И ставит оценку (пример с стабом на фикстурах)', () => {
        cy.intercept('GET', '**/articles/*', {
            fixture: 'article-details.json',
        });
        cy.getByTestId('ArticleDetails.Info');
        cy.getByTestId('RatingCard').scrollIntoView();
        cy.setRate(4, 'feedback');
        cy.get('[data-selected=true]').should('have.length', 4);
    });
});
