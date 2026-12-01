import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Badge } from '../components/Badge.jsx';
import { ConfidenceBadge } from '../components/ConfidenceBadge.jsx';
import { StateView } from '../components/StateView.jsx';
import { SplitReader } from '../components/reader/SplitReader.jsx';
import { ActionsView } from '../components/views/ActionsView.jsx';
import { ExportView } from '../components/views/ExportView.jsx';
import { FocusView } from '../components/views/FocusView.jsx';
import { SummaryView } from '../components/views/SummaryView.jsx';
import { api, errorMessage, isOfflineError } from '../lib/api.js';
import { isPending, toReaderSentence } from '../lib/documentView.js';
import { useFetch } from '../lib/useFetch.js';
import { usePageTitle } from '../lib/usePageTitle.js';

const screenKeys = {
  summary: 'screenSummary',
  reader: 'screenReader',
  focus: 'screenFocus',
  actions: 'screenActions',
  export: 'screenExport'
};

const routes = ['summary', 'reader', 'focus', 'actions', 'export'];

export function DocumentScreenPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const location = useLocation();
  const current = location.pathname.split('/').pop();
  const view = routes.includes(current) ? current : 'summary';
  const screenKey = screenKeys[view];
  const { data, error, loading, reload } = useFetch(`/documents/${id}`);
  const doc = data?.document;
  const [working, setWorking] = useState(false);
  const [problem, setProblem] = useState('');

  usePageTitle(doc ? `${doc.title} – ${t(screenKey)}` : t(screenKey));

  // Document not found (sketch 10): a dead end with two clear ways out.
  if (error?.status === 404) {
    return (
      <section className="page" aria-labelledby="not-found-title">
        <div className="empty-state">
          <h1 id="not-found-title">{t('documents.notFound')}</h1>
          <p>{t('documents.notFoundDetail')}</p>
          <div className="state-actions">
            <Link className="button button-secondary" to="/">{t('documents.backToList')}</Link>
            <Link className="button button-primary" to="/?new=1">{t('newDocument')}</Link>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="page" aria-labelledby="load-error-title">
        <h1 id="load-error-title" className="visually-hidden">{t('error')}</h1>
        <StateView state={isOfflineError(error) ? 'offline' : 'error'} onRetry={reload} />
        {isOfflineError(error) ? (
          <div className="state-actions">
            <button type="button" className="button button-primary" onClick={reload}>{t('retry')}</button>
          </div>
        ) : null}
      </section>
    );
  }

  if (loading || !doc) {
    return (
      <section className="page" aria-label={t('loading')}>
        <StateView state="loading" />
      </section>
    );
  }

  const rows = data.sentences ?? [];
  const sentences = rows.map(toReaderSentence);
  const actions = data.actions ?? [];
  const scored = rows.filter((sentence) => sentence.status !== 'skipped');
  const averageConfidence = scored.length
    ? scored.reduce((sum, sentence) => sum + sentence.confidence, 0) / scored.length
    : null;
  const pending = rows.length === 0 || rows.some(isPending);

  const makePlain = async () => {
    setWorking(true);
    setProblem('');
    try {
      await api(`/documents/${id}/process`, { method: 'POST' });
      reload();
    } catch (failure) {
      setProblem(errorMessage(t, failure));
    } finally {
      setWorking(false);
    }
  };

  let body;
  if (rows.length === 0) body = null;
  else if (view === 'reader') body = <SplitReader key={id} sentences={sentences} pageCount={doc.page_count} />;
  else if (view === 'focus') body = <FocusView key={id} sentences={sentences} />;
  else if (view === 'actions') body = <ActionsView key={`${id}-${actions.length}`} id={id} actions={actions} onChanged={reload} />;
  else if (view === 'export') body = <ExportView doc={doc} sentences={sentences} actions={actions} />;
  else body = <SummaryView id={id} doc={doc} sentences={sentences} actions={actions} />;

  return (
    <section className="page screen-page" aria-labelledby="screen-title">
      <div className="screen-heading">
        <div>
          <p className="eyebrow">{doc.title}</p>
          <h1 id="screen-title">{t(screenKey)}</h1>
        </div>
        {averageConfidence !== null ? (
          <div className="status-row">
            <Badge variant={doc.uncertain_count > 0 ? 'uncertain' : 'match'} />
            <ConfidenceBadge confidence={averageConfidence} />
          </div>
        ) : null}
      </div>
      <nav className="view-tabs" aria-label={t('documentNavigation')}>
        {routes.map((route) => (
          <Link className={route === view ? 'active' : ''} aria-current={route === view ? 'page' : undefined} key={route} to={`/documents/${id}/${route}`}>
            {t(`route${route[0].toUpperCase()}${route.slice(1)}`)}
          </Link>
        ))}
      </nav>
      {pending ? (
        <div className="view-card pending-card">
          <p>{t('doc.pending')}</p>
          <button type="button" className="button button-primary" onClick={makePlain} disabled={working}>
            {working ? t('doc.making') : t('doc.makePlain')}
          </button>
          {problem ? <p className="form-error" role="alert">{problem}</p> : null}
        </div>
      ) : null}
      {body}
    </section>
  );
}
