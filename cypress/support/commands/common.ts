import {
    SESSION_TOKEN_LOCALSTORAGE_KEY,
    USER_LOCALSTORAGE_KEY,
} from '../../../src/shared/const/localstorage';
import { User, UserSession } from '../../../src/entities/User';
import { apiUrl } from '../api';
import { selectByTestId } from '../../helpers/selectByTestId';

export const login = (username = 'testuser', password = '123') => {
    return cy
        .request<UserSession>({
            method: 'POST',
            url: `${apiUrl()}/login`,
            body: { username, password },
        })
        .then(({ body: { user, token } }) => {
            return cy
                .visit('/', {
                    onBeforeLoad(window) {
                        window.localStorage.setItem(
                            USER_LOCALSTORAGE_KEY,
                            user.id,
                        );
                        window.localStorage.setItem(
                            SESSION_TOKEN_LOCALSTORAGE_KEY,
                            token,
                        );
                    },
                })
                .then(() => user);
        });
};

export const getByTestId = (testId: string) => cy.get(selectByTestId(testId));

declare global {
    namespace Cypress {
        interface Chainable {
            login(username?: string, password?: string): Chainable<User>;
            getByTestId(testId: string): Chainable<JQuery<HTMLElement>>;
        }
    }
}
