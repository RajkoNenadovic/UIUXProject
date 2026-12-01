import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function SummaryView({ id, doc, sentences, actions }) {
  const { i18n, t } = useTranslation();
  const format = new Intl.NumberFormat(i18n.language);
  const usable = sentences.filter((sentence) => sentence.status !== 'skipped' && sentence.plainText);
  const uncertain = sentences.filter((sentence) => sentence.status === 'uncertain');
  const skipped = sentences.filter((sentence) => sentence.status === 'skipped').length;
  const todo = actions.filter((item) => item.kind === 'must' && !item.done);
  const stats = [
    [sentences.length, t('doc.statSentences')],
    [usable.length - uncertain.length, t('doc.statClear')],
    [uncertain.length, t('uncertain')],
    [skipped, t('doc.notRewritten')],
    [todo.length, t('doc.statTodo')]
  ];

  return (
    <div className="summary-layout">
    <div className="view-stack">
      <dl className="stat-row">
        {stats.map(([value, label]) => (
          <div className="stat" key={label}>
            <dd>{format.format(value)}</dd>
            <dt>{label}</dt>
          </div>
        ))}
      </dl>

      <section className="view-card" aria-labelledby="key-points">
        <h2 id="key-points">{t('doc.keyPoints')}</h2>
        {usable.length === 0 ? <p>{t('doc.nothingToShow')}</p> : (
          <>
            <p className="hint">{t('doc.keyPointsIntro')}</p>
            <ol className="plain-list">
              {usable.slice(0, 3).map((sentence) => <li key={sentence.id}>{sentence.plainText}</li>)}
            </ol>
          </>
        )}
        <Link className="button button-secondary" to={`/documents/${id}/reader`}>{t('doc.openReader')}</Link>
      </section>

      <section className="view-card" aria-labelledby="todo-heading">
        <h2 id="todo-heading">{t('doc.todoHeading')}</h2>
        {todo.length === 0 ? <p>{t('doc.todoEmpty')}</p> : (
          <ul className="plain-list">
            {todo.slice(0, 4).map((item) => (
              <li key={item.id}>
                <strong>{item.title}</strong>
                {item.deadline ? <span className="item-detail">{t('doc.deadline', { when: item.deadline })}</span> : null}
              </li>
            ))}
          </ul>
        )}
        <Link className="button button-secondary" to={`/documents/${id}/actions`}>{t('doc.seeAllActions')}</Link>
      </section>

      <section className="view-card" aria-labelledby="check-heading">
        <h2 id="check-heading">{t('doc.checkHeading')}</h2>
        {uncertain.length === 0 ? <p>{t('doc.checkEmpty')}</p> : (
          <ul className="plain-list">
            {uncertain.slice(0, 3).map((sentence) => (
              <li key={sentence.id}>
                <strong>{sentence.sectionRef}</strong> {sentence.uncertainReason}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="hint">{t('doc.disclaimer')}</p>
    </div>

    <aside className="view-card original-panel" aria-labelledby="original-heading">
      <h2 id="original-heading">{t('doc.originalHeading')}</h2>
      <p className="hint">{doc.title} · {t('pageCount', { count: doc.page_count })}</p>
      <div className="original-text" tabIndex={0} role="region" aria-label={t('doc.originalHeading')}>
        {sentences.map((sentence) => (
          <p key={sentence.id} className={sentence.status === 'uncertain' ? 'original-uncertain' : ''}>
            <span className="original-ref">{sentence.sectionRef}</span> {sentence.originalText}
          </p>
        ))}
      </div>
    </aside>
    </div>
  );
}
