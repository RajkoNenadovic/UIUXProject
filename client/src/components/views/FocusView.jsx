import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Badge } from '../Badge.jsx';
import { ConfidenceBadge } from '../reader/ConfidenceBadge.jsx';

export function FocusView({ sentences }) {
  const { i18n, t } = useTranslation();
  const [index, setIndex] = useState(0);
  const format = new Intl.NumberFormat(i18n.language);
  const sentence = sentences[index];
  if (!sentence) return <p>{t('doc.nothingToShow')}</p>;
  const missing = !sentence.plainText;

  return (
    <div className="focus-view">
      <p className="focus-position" aria-live="polite">
        {t('doc.focusPosition', { current: format.format(index + 1), total: format.format(sentences.length) })} · {sentence.sectionRef}
      </p>
      <article className="focus-card">
        <p className="focus-text">{missing ? sentence.originalText : sentence.plainText}</p>
        {missing ? <p className="uncertainty-note">{t('doc.noPlain')} {sentence.uncertainReason}</p> : null}
        {sentence.status === 'uncertain' ? (
          <p className="uncertainty-note"><strong>{t('uncertainInOriginal')}</strong> {sentence.uncertainReason}</p>
        ) : null}
        <div className="status-row">
          {sentence.status === 'uncertain' ? <Badge variant="uncertain" /> : null}
          <ConfidenceBadge confidence={sentence.confidence} status={missing ? 'skipped' : sentence.status} />
        </div>
        {!missing ? (
          <details className="focus-original">
            <summary>{t('doc.showOriginal')}</summary>
            <p>{sentence.originalText}</p>
          </details>
        ) : null}
      </article>
      <div className="focus-controls">
        <button type="button" className="button button-secondary" onClick={() => setIndex(index - 1)} disabled={index === 0}>{t('doc.previous')}</button>
        <button type="button" className="button button-primary" onClick={() => setIndex(index + 1)} disabled={index === sentences.length - 1}>{t('doc.next')}</button>
      </div>
    </div>
  );
}
