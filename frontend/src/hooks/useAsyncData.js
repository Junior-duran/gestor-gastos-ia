import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '../services/apiError';

// Ejecuta `loader` (memorizado con useCallback) y vuelve a cargar cuando cambia o al llamar reload().
export function useAsyncData(loader) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, loading: true, error: '' }));
    loader()
      .then((data) => active && setState({ data, loading: false, error: '' }))
      .catch(
        (error) => active && setState({ data: null, loading: false, error: getErrorMessage(error) })
      );
    return () => {
      active = false;
    };
  }, [loader, reloadKey]);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, reload };
}
