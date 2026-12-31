import { createContext, useReducer } from 'react';
import { totals } from '../money.js';
import reducer from './AppReducer.js';

export const GlobalContext = createContext(null);

export function GlobalProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { transactions: [], removed: null });
  const value = {
    ...state,
    ...totals(state.transactions),
    restore: payload => dispatch({ type: 'RESTORE', payload }),
    addTransaction: payload => dispatch({ type: 'ADD_TRANSACTION', payload }),
    deleteTransaction: payload => dispatch({ type: 'DELETE_TRANSACTION', payload }),
    undoDelete: () => dispatch({ type: 'UNDO_DELETE' }),
  };
  return <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>;
}
