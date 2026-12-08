import { bindActionCreators, createSlice } from '@reduxjs/toolkit';
import { SliceCaseReducers, CreateSliceOptions } from '@reduxjs/toolkit/dist';
import type { ActionCreatorsMapObject } from 'redux';
import { useDispatch } from 'react-redux';
import { useMemo } from 'react';

export function buildSlice<
    State,
    CaseReducers extends SliceCaseReducers<State>,
    Name extends string = string,
>(options: CreateSliceOptions<State, CaseReducers, Name>) {
    const slice = createSlice(options);
    const actionCreators = slice.actions as ActionCreatorsMapObject;

    const useActions = (): typeof slice.actions => {
        const dispatch = useDispatch();

        return useMemo(
            () => bindActionCreators(actionCreators, dispatch) as typeof slice.actions,
            [dispatch],
        );
    };

    return {
        ...slice,
        useActions,
    };
}
