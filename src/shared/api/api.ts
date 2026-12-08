import axios from 'axios';
import { getAuthorizationHeader } from '@/shared/lib/session/sessionStorage';

export const $api = axios.create({
    baseURL: __API__,
});

$api.interceptors.request.use((config) => {
    const authorization = getAuthorizationHeader();
    if (config.headers && authorization && !config.headers.Authorization) {
        config.headers.Authorization = authorization;
    }
    return config;
});
