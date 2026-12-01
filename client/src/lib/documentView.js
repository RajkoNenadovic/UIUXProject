// Maps a sentence row from the API (snake_case) to the shape the reader components use.
export function toReaderSentence(row) {
  return {
    id: row.id,
    position: row.position,
    sectionRef: row.section_ref,
    originalText: row.original_text ?? '',
    plainText: row.plain_text ?? '',
    confidence: row.confidence ?? 0,
    status: row.status ?? 'skipped',
    uncertainReason: row.uncertain_reason ?? null
  };
}

// A sentence still waiting for the engine: no plain text and no reason given for leaving it out.
export const isPending = (row) => row.status === 'skipped' && !row.plain_text && !row.uncertain_reason;

// Plain-text version of a document, used by the Export screen.
export function buildExportText({ doc, sentences, actions, withOriginal, labels }) {
  const lines = [doc.title, ''];
  sentences.forEach((sentence) => {
    const plain = sentence.plainText || labels.notRewritten;
    if (withOriginal) {
      lines.push(`${sentence.sectionRef}`, `${labels.original}: ${sentence.originalText}`, `${labels.plain}: ${plain}`);
      if (sentence.status === 'uncertain' && sentence.uncertainReason) lines.push(`${labels.uncertain}: ${sentence.uncertainReason}`);
      lines.push('');
    } else {
      lines.push(`${plain}${sentence.status === 'uncertain' ? ` (${labels.uncertain})` : ''}`);
    }
  });
  if (actions.length) {
    lines.push('', labels.actions);
    actions.forEach((item) => {
      const extras = [item.deadline, item.consequence].filter(Boolean).join(' · ');
      lines.push(`- [${item.done ? 'x' : ' '}] ${item.title}${extras ? ` (${extras})` : ''}`);
    });
  }
  lines.push('', labels.footer);
  return lines.join('\n');
}
