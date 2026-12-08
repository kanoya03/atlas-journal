import {
    SESSION_TOKEN_LOCALSTORAGE_KEY,
    USER_LOCALSTORAGE_KEY,
} from '@/shared/const/localstorage';

export function storeSession(userId: string, token: string) {
    localStorage.setItem(USER_LOCALSTORAGE_KEY, userId);
    localStorage.setItem(SESSION_TOKEN_LOCALSTORAGE_KEY, token);
}

export function clearSession() {
    localStorage.removeItem(USER_LOCALSTORAGE_KEY);
    localStorage.removeItem(SESSION_TOKEN_LOCALSTORAGE_KEY);
}

export function getAuthorizationHeader() {
    const token = localStorage.getItem(SESSION_TOKEN_LOCALSTORAGE_KEY);
    return token ? `Bearer ${token}` : undefined;
}
