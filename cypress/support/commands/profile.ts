import { sessionRequest } from '../api';

export const updateProfile = (firstname: string, lastname: string) => {
    cy.getByTestId('EditableProfileCardHeader.EditButton').click();
    cy.getByTestId('ProfileCard.firstname').clear().type(firstname);
    cy.getByTestId('ProfileCard.lastname').clear().type(lastname);
    cy.getByTestId('EditableProfileCardHeader.SaveButton').click();
};

export const resetProfile = (profileId: string) => {
    return sessionRequest<void>({
        method: 'PUT',
        url: `/profile/${profileId}`,
        body: {
            first: 'test',
            lastname: 'user',
            age: 28,
            currency: 'EUR',
            country: 'Ukraine',
            city: 'Berlin',
            username: 'testuser',
            avatar: '/media/avatar.svg',
        },
    });
};

declare global {
    namespace Cypress {
        interface Chainable {
            updateProfile(firstname: string, lastname: string): Chainable<void>;
            resetProfile(profileId: string): Chainable<Cypress.Response<void>>;
        }
    }
}
