import { createContext, useContext } from 'react';

export const BookingModalContext = createContext(null);

export function useBookingModal() {
  const ctx = useContext(BookingModalContext);
  if (!ctx) {
    throw new Error('useBookingModal must be used inside BookingModalProvider');
  }
  return ctx;
}
