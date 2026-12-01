import { useTranslation } from 'react-i18next';
import { ConfidenceBadge } from './ConfidenceBadge.jsx';

export function PlainCard({ sentence, selected, onSelect }) {
  const { t } = useTranslation();
  const isUncertain = sentence.status === 'uncertain';
  const isSkipped = sentence.status === 'skipped' || !sentence.plainText;
  return (
    <article className={`plain-card ${isUncertain ? 'plain-card-uncertain' : ''} ${selected ? 'plain-card-selected' : ''}`}>
      <button className="plain-card-button" type="button" onClick={onSelect} aria-pressed={selected}>
        {isSkipped ? (
          <span className="plain-text plain-text-missing">{t('doc.noPlain')} {sentence.uncertainReason}</span>
        ) : (
          <span className="plain-text">{sentence.plainText}</span>
        )}
        {isUncertain && (
          <span className="uncertainty-note">
            <strong>{t('uncertainInOriginal')}</strong> {sentence.uncertainReason}
          </span>
        )}
        <span className="plain-card-meta">
          <ConfidenceBadge confidence={sentence.confidence} status={isSkipped ? 'skipped' : sentence.status} />
          {isUncertain ? <span className="plain-card-link">{t('askProfessional')}</span> : null}
        </span>
      </button>
    </article>
  );
}
