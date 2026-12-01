import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { api, errorMessage } from '../../lib/api.js';

function ActionList({ id, items, onToggle, empty }) {
  const { t } = useTranslation();
  if (items.length === 0) return <p>{empty}</p>;
  return (
    <ul className="action-list">
      {items.map((item) => (
        <li key={item.id} className={item.done ? 'action-done' : ''}>
          <label className="action-check">
            <input type="checkbox" checked={Boolean(item.done)} onChange={() => onToggle(item)} aria-label={t('doc.markDone', { title: item.title })} />
            <span>{item.title}</span>
          </label>
          {item.deadline ? <p className="item-detail">{t('doc.deadline', { when: item.deadline })}</p> : null}
          {item.consequence ? <p className="item-detail">{t('doc.note', { text: item.consequence })}</p> : null}
          <p className="item-detail item-source">
            <Link to={`/documents/${id}/reader`}>{t('doc.source', { ref: item.source_ref })}</Link>
          </p>
        </li>
      ))}
    </ul>
  );
}

export function ActionsView({ id, actions: initial, onChanged }) {
  const { t } = useTranslation();
  const [actions, setActions] = useState(initial);
  const [problem, setProblem] = useState('');

  const toggle = async (item) => {
    const done = !item.done;
    setProblem('');
    setActions((current) => current.map((entry) => (entry.id === item.id ? { ...entry, done: done ? 1 : 0 } : entry)));
    try {
      await api(`/documents/${id}/actions/${item.id}`, { method: 'PUT', body: { done } });
      onChanged?.();
    } catch (error) {
      setActions((current) => current.map((entry) => (entry.id === item.id ? { ...entry, done: item.done } : entry)));
      setProblem(errorMessage(t, error));
    }
  };

  return (
    <div className="view-stack">
      {problem ? <p className="form-error" role="alert">{problem}</p> : null}
      <section className="view-card" aria-labelledby="must-heading">
        <h2 id="must-heading">{t('doc.mustHeading')}</h2>
        <ActionList id={id} items={actions.filter((item) => item.kind === 'must')} onToggle={toggle} empty={t('doc.mustEmpty')} />
      </section>
      <section className="view-card" aria-labelledby="can-heading">
        <h2 id="can-heading">{t('doc.canHeading')}</h2>
        <ActionList id={id} items={actions.filter((item) => item.kind === 'can')} onToggle={toggle} empty={t('doc.canEmpty')} />
      </section>
      <p className="hint">{t('doc.disclaimer')}</p>
    </div>
  );
}
