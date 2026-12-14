import { useCallback, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import AppointmentForm from '../components/AppointmentForm';
import { BookingModalContext } from './bookingModalHook';

export function BookingModalProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    providerName: '',
  });

  const openBookingModal = useCallback((options = {}) => {
    setModalState({
      isOpen: true,
      providerName: options.providerName || '',
    });
  }, []);

  const closeBookingModal = useCallback(() => {
    setModalState({ isOpen: false, providerName: '' });
  }, []);

  useEffect(() => {
    if (!modalState.isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeBookingModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalState.isOpen, closeBookingModal]);

  return (
    <BookingModalContext.Provider value={{ openBookingModal, closeBookingModal }}>
      {children}
      {modalState.isOpen && (
        <div
          className="modal-backdrop"
          onClick={closeBookingModal}
          role="dialog"
          aria-modal="true"
          aria-label="Book Appointment"
        >
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={closeBookingModal}
              aria-label="Close appointment modal"
            >
              <X size={18} />
            </button>
            <AppointmentForm
              title={
                modalState.providerName
                  ? `Book with ${modalState.providerName}`
                  : 'Request Appointment'
              }
              subtitle="Same-day appointments across NY, NJ & CT."
              variant="modal"
              defaultProvider={modalState.providerName}
              onSuccess={closeBookingModal}
            />
          </div>
        </div>
      )}
    </BookingModalContext.Provider>
  );
}
