import { createContext, useContext } from 'react';
export const SalesContext = createContext(null);
export function useSales() { return useContext(SalesContext); }
