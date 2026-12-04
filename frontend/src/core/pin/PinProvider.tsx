import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react';

import { errorMessage, onPinRequired, SessionExpiredError } from '@/core/api/client';
import { type PinStatus, profileApi } from '@/core/auth/profile';
import { PinContext } from '@/core/pin/pinContext';

const LOCKED: PinStatus = { enabled: true, unlocked: false };

/**
 * Keeps whether the Gestão Contábil is locked. It is always locked when the app opens and
 * when the page is closed; any call refused by the PIN (423) locks it on screen too.
 */
export function PinProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<PinStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  // abrir ou recarregar o sistema sempre começa com a Gestão Contábil bloqueada
  const reload = useCallback(() => {
    setError(null);
    profileApi
      .lockPin()
      .then(setStatus)
      .catch((err) => !(err instanceof SessionExpiredError) && setError(errorMessage(err)));
  }, []);

  useEffect(reload, [reload]);
  useEffect(() => onPinRequired(() => setStatus(LOCKED)), []);

  // fechar a aba ou sair da página também bloqueia (keepalive: o pedido segue mesmo com a página indo embora)
  const open = !!status?.enabled && status.unlocked;
  useEffect(() => {
    if (!open) return undefined;
    const onLeave = () => {
      void fetch('/api/profile/pin/lock', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => undefined);
    };
    window.addEventListener('pagehide', onLeave);
    return () => window.removeEventListener('pagehide', onLeave);
  }, [open]);

  const unlock = useCallback(async (pin: string) => setStatus(await profileApi.unlockPin(pin)), []);
  // a tela bloqueia na hora; o servidor confirma em seguida
  const lock = useCallback(async () => {
    setStatus((current) => (current?.enabled ? LOCKED : current));
    setStatus(await profileApi.lockPin());
  }, []);

  const value = useMemo(() => ({ status, error, reload, setStatus, unlock, lock }), [status, error, reload, unlock, lock]);
  return <PinContext.Provider value={value}>{children}</PinContext.Provider>;
}
