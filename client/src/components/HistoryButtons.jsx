import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

// Back and forward buttons for the app's own navigation history.
// The router does not say whether a forward step exists, so the visited locations are tracked here.
export function HistoryButtons() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const type = useNavigationType();
  const visited = useRef({ keys: [location.key], index: 0 });
  const [, refresh] = useState(0);

  useEffect(() => {
    const state = visited.current;
    if (state.keys[state.index] === location.key) return;
    if (type === 'PUSH') {
      state.keys = [...state.keys.slice(0, state.index + 1), location.key];
      state.index = state.keys.length - 1;
    } else if (type === 'REPLACE') {
      state.keys[state.index] = location.key;
    } else {
      const found = state.keys.indexOf(location.key);
      if (found >= 0) state.index = found;
    }
    refresh((n) => n + 1);
  }, [location.key, type]);

  const { keys, index } = visited.current;
  return (
    <div className="history-buttons">
      <button type="button" className="history-button" onClick={() => navigate(-1)} disabled={index === 0} aria-label={t('historyBack')} title={t('historyBack')}>
        <span aria-hidden="true">←</span>
      </button>
      <button type="button" className="history-button" onClick={() => navigate(1)} disabled={index >= keys.length - 1} aria-label={t('historyForward')} title={t('historyForward')}>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  );
}
