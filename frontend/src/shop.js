import { createContext } from 'react';
export const Shop = createContext(null);
export const money = (price) =>
  price.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  });
