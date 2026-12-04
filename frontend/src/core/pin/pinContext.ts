import { createContext, useContext } from 'react';

import type { PinStatus } from '@/core/auth/profile';

/** Navigation group protected by the PIN: Clientes, Recebimentos and Geração de DAS. */
export const PIN_PROTECTED_GROUP = 'gestao-contabil';

/** Same rule as the server (app/core/pin.py). */
export const PIN_PATTERN = /^\d{4,8}$/;
export const PIN_FORMAT_MESSAGE = 'Use de 4 a 8 números';

export interface PinContextValue {
  /** null while loading. */
  status: PinStatus | null;
  /** Message when the status could not load. */
  error: string | null;
  reload: () => void;
  /** Keeps the answer of a PIN change (Ajustes > Perfil). */
  setStatus: (status: PinStatus) => void;
  unlock: (pin: string) => Promise<void>;
  lock: () => Promise<void>;
}

export const PinContext = createContext<PinContextValue | null>(null);

export function usePin(): PinContextValue {
  const context = useContext(PinContext);
  if (!context) throw new Error('usePin must be used inside PinProvider');
  return context;
}
