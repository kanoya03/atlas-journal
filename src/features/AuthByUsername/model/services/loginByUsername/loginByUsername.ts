import { createAsyncThunk } from '@reduxjs/toolkit';
import { User, UserSession, userActions } from '@/entities/User';
import { storeSession } from '@/shared/lib/session/sessionStorage';
import { ThunkConfig } from '@/app/providers/StoreProvider';

interface LoginByUsernameProps {
    username: string;
    password: string;
}

export const loginByUsername = createAsyncThunk<
    User,
    LoginByUsernameProps,
    ThunkConfig<string>
>('login/loginByUsername', async (authData, thunkApi) => {
    const { extra, dispatch, rejectWithValue } = thunkApi;

    try {
        const response = await extra.api.post<UserSession>('/login', authData);

        if (!response.data?.user || !response.data.token) {
            throw new Error();
        }

        const { user, token } = response.data;
        storeSession(user.id, token);
        dispatch(userActions.setAuthData(user));
        return user;
    } catch {
        return rejectWithValue('error');
    }
});
