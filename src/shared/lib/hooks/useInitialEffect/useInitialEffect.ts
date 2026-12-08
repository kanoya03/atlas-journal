import { useEffect, useRef } from 'react';

export function useInitialEffect(callback: () => void) {
    const initialCallback = useRef(callback);

    useEffect(() => {
        if (__PROJECT__ !== 'storybook' && __PROJECT__ !== 'jest') {
            initialCallback.current();
        }
    }, []);
}
