import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getAuthorizationHeader } from '@/shared/lib/session/sessionStorage';

export const rtkApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: __API__,
        prepareHeaders: (headers) => {
            const authorization = getAuthorizationHeader();
            if (authorization) {
                headers.set('Authorization', authorization);
            }
            return headers;
        },
    }),
    endpoints: () => ({}),
});
