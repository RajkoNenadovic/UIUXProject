import { useTranslation } from 'react-i18next';

export function ReaderFooter({ sentences }) {
  const { i18n, t } = useTranslation();
  const counts = sentences.reduce((result, sentence) => {
    result[sentence.status] += 1;
    return result;
  }, { match: 0, uncertain: 0, skipped: 0 });
  const format = new Intl.NumberFormat(i18n.language);
  const total = format.format(sentences.length);
  const matched = format.format(counts.match);
  const uncertain = format.format(counts.uncertain);
  const skipped = format.format(counts.skipped);

  return (
    <footer className="reader-footer">
      <div className="reader-footer-summary">
        <strong>{t('readerFooterGenerated')}</strong>
        <span>{t('matchSummary', { count: sentences.length, matched, total, uncertain, skipped })}</span>
      </div>
      <details className="reader-footer-details">
        <summary>{t('howChecked')}</summary>
        <p>{t('howCheckedBody')}</p>
      </details>
    </footer>
  );
}
