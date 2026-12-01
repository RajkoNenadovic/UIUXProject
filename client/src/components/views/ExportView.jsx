import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildExportText } from '../../lib/documentView.js';

export function ExportView({ doc, sentences, actions }) {
  const { t } = useTranslation();
  const [withOriginal, setWithOriginal] = useState(false);
  const [message, setMessage] = useState('');

  const text = useMemo(() => buildExportText({
    doc,
    sentences,
    actions,
    withOriginal,
    labels: {
      original: t('originalText'),
      plain: t('plainLanguage'),
      uncertain: t('uncertain'),
      notRewritten: t('doc.notRewritten'),
      actions: t('doc.exportActions'),
      footer: t('doc.exportFooter')
    }
  }), [doc, sentences, actions, withOriginal, t]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage(t('doc.copied'));
    } catch {
      setMessage(t('doc.copyFailed'));
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.title.replace(/[^\p{L}\p{N}]+/gu, '_')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage(t('doc.downloaded'));
  };

  return (
    <div className="view-stack">
      <p>{t('doc.exportIntro')}</p>
      <fieldset className="choice-group">
        <legend>{t('doc.exportWhat')}</legend>
        <label><input type="radio" name="export-mode" checked={!withOriginal} onChange={() => setWithOriginal(false)} /> {t('doc.exportPlain')}</label>
        <label><input type="radio" name="export-mode" checked={withOriginal} onChange={() => setWithOriginal(true)} /> {t('doc.exportBoth')}</label>
      </fieldset>
      <div className="field">
        <label htmlFor="export-preview">{t('doc.exportPreview')}</label>
        <textarea id="export-preview" className="export-preview" readOnly value={text} rows={12} />
      </div>
      <pre className="print-only">{text}</pre>
      <div className="state-actions no-print">
        <button type="button" className="button button-primary" onClick={copy}>{t('doc.copy')}</button>
        <button type="button" className="button button-secondary" onClick={download}>{t('doc.download')}</button>
        <button type="button" className="button button-secondary" onClick={() => window.print()}>{t('doc.print')}</button>
      </div>
      <p className="notice" role="status">{message}</p>
    </div>
  );
}
