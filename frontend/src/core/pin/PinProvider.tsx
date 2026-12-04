import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';

import { errorMessage, onPinRequired, SessionExpiredError } from '@/core/api/client';
import { type PinStatus, profileApi } from '@/core/auth/profile';
import { PinContext } from '@/core/pin/pinContext';

/** Keeps whether the Gestão Contábil is locked; any call refused by the PIN (423) locks it on screen too. */
export function PinProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PinStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    setError(null);
    profileApi
      .pinStatus()
      .then(setStatus)
      .catch((err) => !(err instanceof SessionExpiredError) && setError(errorMessage(err)));
  }, []);

  useEffect(reload, [reload]);
  useEffect(() => onPinRequired(() => setStatus({ enabled: true, unlocked: false })), []);

  const unlock = useCallback(async (pin: string) => setStatus(await profileApi.unlockPin(pin)), []);
  const lock = useCallback(async () => setStatus(await profileApi.lockPin()), []);

  const value = useMemo(() => ({ status, error, reload, setStatus, unlock, lock }), [status, error, reload, unlock, lock]);
  return <PinContext.Provider value={value}>{children}</PinContext.Provider>;
}
