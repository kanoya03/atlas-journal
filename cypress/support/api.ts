import { SESSION_TOKEN_LOCALSTORAGE_KEY } from '../../src/shared/const/localstorage';

export const apiUrl = () => Cypress.env('apiUrl');

export const sessionRequest = <T>(
    options: { url: string } & Partial<Cypress.RequestOptions>,
) => {
    return cy.window().then((window) => {
        const token = window.localStorage.getItem(
            SESSION_TOKEN_LOCALSTORAGE_KEY,
        );
        return cy.request<T>({
            ...options,
            url: apiUrl() + options.url,
            headers: { ...options.headers, Authorization: `Bearer ${token}` },
        });
    });
};
