describe('Пользователь заходит на страницу со списком статей', () => {
    beforeEach(() => {
        cy.login('user');
    });

    it('и статьи успешно подгружаются', () => {
        cy.visit('/articles');
        cy.getByTestId('ArticleList').should('exist');
        cy.getByTestId('ArticleListItem').should('have.length.greaterThan', 3);
    });

    it('показывает ответ каталога из фикстуры', () => {
        cy.intercept('GET', '**/articles?*', { fixture: 'articles.json' }).as(
            'articles',
        );
        cy.visit('/articles');
        cy.wait('@articles');
        cy.getByTestId('ArticleListItem').should('have.length', 4);
    });

    it('возвращает фильтр и карточки при переходе назад', () => {
        cy.visit('/articles?type=SCIENCE');
        cy.get('main a[href="/articles/3"]').should('exist');
        cy.contains('button', /^(Economics|Экономика)$/).click();
        cy.get('main a[href="/articles/4"]').should('exist');
        cy.get('main a[href="/articles/3"]').should('not.exist');
        cy.go('back');
        cy.location('search').should('include', 'type=SCIENCE');
        cy.get('main a[href="/articles/3"]').should('exist');
        cy.get('main a[href="/articles/4"]').should('not.exist');
    });
});
