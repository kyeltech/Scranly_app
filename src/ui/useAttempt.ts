import {useState} from 'react';

/**
 * A save or a delete that can be refused, one at a time.
 *
 * A sheet closes only once the store has agreed: closing first and failing
 * after would show a day that is not the one on disk. So it needs to know which
 * of its buttons failed, and to ignore a second tap while the first is written.
 */
export function useAttempt<What extends string>() {
  const [failed, setFailed] = useState<What | undefined>();
  const [busy, setBusy] = useState(false);

  const attempt = async (what: What, act: (() => Promise<void>) | undefined) => {
    if (act === undefined || busy) {
      return;
    }
    setBusy(true);
    setFailed(undefined);
    try {
      await act();
    } catch {
      setFailed(what);
    }
    setBusy(false);
  };

  return {failed, attempt};
}
