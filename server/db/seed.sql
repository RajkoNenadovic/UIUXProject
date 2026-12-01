INSERT OR IGNORE INTO settings (id, reading_level, dyslexia_friendly, font_size, spacing, theme, locale)
VALUES (1, 6, 0, 'medium', 'comfortable', 'light', 'en');

INSERT OR IGNORE INTO documents (id, title, doc_type, page_count, original_text, reading_level, status)
VALUES (
  1,
  'Lease_Agreement_2026',
  'Lease agreement',
  14,
  'The Tenant shall, notwithstanding any prior forbearance by the Landlord, remit the Rent in advance on or before the fifth (5th) day of each calendar month, failing which the Landlord may, at its sole discretion, levy a late charge of five percent (5%) of the amount outstanding. The Tenant shall give not less than sixty (60) days'' written notice prior to the expiration of the term of its intention not to renew; absent such notice, the tenancy shall be deemed renewed for a further term of twelve (12) months. The Landlord may enter the Premises upon reasonable notice for inspection, repair or other purposes deemed appropriate.',
  6,
  'ready'
);

INSERT OR IGNORE INTO sentences (id, document_id, position, section_ref, original_text, plain_text, confidence, status, uncertain_reason)
VALUES
  (1, 1, 1, '§7.1', 'The Tenant shall, notwithstanding any prior forbearance by the Landlord, remit the Rent in advance on or before the fifth (5th) day of each calendar month, failing which the Landlord may, at its sole discretion, levy a late charge of five percent (5%) of the amount outstanding.', 'Pay your rent by the 5th of every month. If you pay late, the landlord can add a 5% fee to what you owe.', 0.98, 'match', NULL),
  (2, 1, 2, '§7.2', 'The Tenant shall give not less than sixty (60) days'' written notice prior to the expiration of the term of its intention not to renew; absent such notice, the tenancy shall be deemed renewed for a further term of twelve (12) months.', 'If you want to leave when the lease ends, tell the landlord in writing at least 60 days before. If you do not, the lease renews by itself for another 12 months.', 0.96, 'match', NULL),
  (3, 1, 3, '§9.1', 'The Landlord may enter the Premises upon reasonable notice for inspection, repair or other purposes deemed appropriate.', 'The landlord can come into your home to inspect or fix things, after giving you “reasonable notice”.', 0.61, 'uncertain', 'The contract does not define how many hours or days “reasonable” means, and “other purposes” is open-ended.');

INSERT OR IGNORE INTO action_items (id, document_id, kind, title, deadline, consequence, source_ref, done)
VALUES
  (1, 1, 'must', 'Pay your rent', 'The 5th of every month', 'The landlord can add a 5% fee if you pay late.', '§7.1', 0),
  (2, 1, 'must', 'Tell the landlord in writing if you want to leave', '60 days before the lease ends', 'The lease renews for 12 more months if you do not give notice.', '§7.2', 0),
  (3, 1, 'must', 'Let the landlord in to inspect or repair', NULL, 'The contract does not say how much notice is needed.', '§9.1', 0),
  (4, 1, 'can', 'Get your deposit back', 'Within 30 days after moving out', 'The landlord may keep money for damage beyond normal wear.', '§11.3', 0),
  (5, 1, 'can', 'Leave when the lease ends', 'When the lease ends', 'You do not have to stay if you give notice in time.', '§7.2', 0);

INSERT OR IGNORE INTO saved_terms (id, term, definition, example_in_context, source_document_id)
VALUES
  (1, 'forbearance', 'Choosing not to enforce a right, such as letting someone pay late without punishing them.', 'Any prior forbearance by the Landlord', 1),
  (2, 'remit', 'To send or pay money that is owed.', 'Remit the Rent in advance', 1),
  (3, 'sole discretion', 'The right to decide something without needing another person’s approval.', 'At its sole discretion', 1),
  (4, 'deemed', 'Treated as or considered to be something, even if it is not stated directly.', 'The tenancy shall be deemed renewed', 1);

-- Phase 2: use stable type codes (translated in the UI) instead of English labels.
UPDATE documents SET doc_type = 'lease' WHERE id = 1 AND doc_type = 'Lease agreement';

-- Extra sample documents. Croatian diacritics (č ć š ž đ) prove UTF-8 storage
-- and locale-aware sorting. All content is invented; no real personal data.
INSERT OR IGNORE INTO documents (id, title, doc_type, page_count, original_text, reading_level, status)
VALUES
  (2, 'Rješenje o privremenom boravku', 'residence', 3,
   'Ovim se rješenjem odobrava privremeni boravak podnositelja zahtjeva na razdoblje od jedne godine. Podnositelj je dužan prijaviti promjenu adrese u roku od osam dana od dana promjene.', 6, 'ready'),
  (3, 'Škola – ugovor o upisu', 'education', 5,
   'Roditelj se obvezuje podmirivati mjesečnu participaciju do petog dana u mjesecu. U slučaju kašnjenja škola može obračunati zakonsku zateznu kamatu.', 6, 'ready'),
  (4, 'Đački dom – pravilnik', 'education', 8,
   'Stanari su dužni poštovati kućni red i noćni mir od 22 do 6 sati. Za štetu nastalu u sobi odgovara stanar koji ju je koristio.', 6, 'ready'),
  (5, 'Žalba na porezno rješenje', 'tax', 2,
   'Žalba se podnosi u roku od petnaest dana od dana primitka rješenja. Žalitelj mora navesti razloge zbog kojih pobija rješenje.', 6, 'ready'),
  (6, 'Ugovor o zakupu stana', 'lease', 6,
   'Zakupac se obavezuje da plaća zakupninu do petog dana u mjesecu. Zakupodavac može raskinuti ugovor uz otkazni rok od trideset dana.', 6, 'ready'),
  (7, 'Cjenik komunalnih usluga', 'other', 1,
   'Cijena odvoza otpada iznosi dvanaest eura mjesečno po kućanstvu. Račun se izdaje do desetog dana u mjesecu.', 6, 'ready'),
  (8, 'Čitanje brojila – obavijest', 'other', 1,
   'Očitanje brojila obavlja se jednom godišnje. Korisnik je dužan omogućiti pristup brojilu.', 6, 'ready');

-- Sample documents for a Croatian temporary-stay application (added in the documents phase).
-- Document 9 paraphrases the general requirements published by the Croatian Ministry of the Interior (mup.gov.hr),
-- the Ministry of Foreign and European Affairs (mvep.gov.hr) and gov.hr. Documents 10 and 11 are invented sample letters.
-- The plain versions below were written by hand. None of this is an official text or legal advice.
INSERT OR IGNORE INTO documents (id, title, doc_type, page_count, original_text, reading_level, status) VALUES (9, 'Croatia: temporary stay – what to submit (sample)', 'residence', 2, 'An application for temporary stay shall be submitted to a diplomatic mission or consular post of the Republic of Croatia or, where the applicant is not required to hold a visa to enter the Republic of Croatia, to the competent police administration or police station. The application shall be accompanied by a copy of a valid travel document, the validity of which must exceed the period of the requested stay by at least three months. The applicant shall enclose one colour photograph measuring 35 x 45 mm. Proof of health insurance covering the territory of the Republic of Croatia for the entire period of the requested stay shall be enclosed. The applicant shall prove that he or she has means of subsistence in the minimum amount determined by regulation. Documents enclosed with the application shall be originals or certified copies, and foreign documents shall be accompanied by a certified translation into Croatian. Where the application is incomplete, the authority shall invite the applicant to supplement it within the time limit it sets, failing which the application shall be dismissed. Documents proving the purpose of the stay, such as a work contract, an enrolment confirmation or family documents, shall be enclosed according to the purpose requested.', 6, 'ready');
INSERT OR IGNORE INTO sentences (id, document_id, position, section_ref, original_text, plain_text, confidence, status, uncertain_reason) VALUES
  (101, 9, 1, 'Art. 1', 'An application for temporary stay shall be submitted to a diplomatic mission or consular post of the Republic of Croatia or, where the applicant is not required to hold a visa to enter the Republic of Croatia, to the competent police administration or police station.', 'Apply at a Croatian embassy or consulate. If you do not need a visa to enter Croatia, you can also apply at the local police.', 0.93, 'match', NULL),
  (102, 9, 2, 'Art. 2', 'The application shall be accompanied by a copy of a valid travel document, the validity of which must exceed the period of the requested stay by at least three months.', 'Attach a copy of your passport or travel document. It must still be valid for at least 3 months after the stay you ask for ends.', 0.95, 'match', NULL),
  (103, 9, 3, 'Art. 3', 'The applicant shall enclose one colour photograph measuring 35 x 45 mm.', 'Attach one colour photo, 35 x 45 mm.', 0.62, 'uncertain', 'Official pages give different photo sizes (35 x 45 mm on some, 30 x 35 mm on others). Check the current size with the office you apply to.'),
  (104, 9, 4, 'Art. 4', 'Proof of health insurance covering the territory of the Republic of Croatia for the entire period of the requested stay shall be enclosed.', 'Attach proof that you have health insurance that covers Croatia for your whole stay.', 0.94, 'match', NULL),
  (105, 9, 5, 'Art. 5', 'The applicant shall prove that he or she has means of subsistence in the minimum amount determined by regulation.', 'Show that you have enough money to live on. The minimum amount is set by a government rule.', 0.68, 'uncertain', 'The text does not give the amount. It is set in a separate regulation that can change. Check the current figure.'),
  (106, 9, 6, 'Art. 6', 'Documents enclosed with the application shall be originals or certified copies, and foreign documents shall be accompanied by a certified translation into Croatian.', 'Send original documents or certified copies. If a document is not in Croatian, you also need an official (certified) Croatian translation.', 0.95, 'match', NULL),
  (107, 9, 7, 'Art. 7', 'Where the application is incomplete, the authority shall invite the applicant to supplement it within the time limit it sets, failing which the application shall be dismissed.', 'If something is missing, the office will ask you to add it by a deadline it sets. If you miss the deadline, your application is dismissed (turned down without being looked at).', 0.7, 'uncertain', 'The text does not say how long the deadline is, and “dismissed” can mean the application is not examined at all.'),
  (108, 9, 8, 'Art. 8', 'Documents proving the purpose of the stay, such as a work contract, an enrolment confirmation or family documents, shall be enclosed according to the purpose requested.', 'Also attach papers that prove why you are staying, for example a work contract, a school enrolment letter or family documents. Which ones you need depends on your reason for staying.', 0.86, 'match', NULL);
INSERT OR IGNORE INTO action_items (id, document_id, kind, title, deadline, consequence, source_ref, done) VALUES
  (101, 9, 'must', 'Hand in the application at an embassy, consulate or police station', NULL, 'Where you can apply depends on whether you need a visa to enter Croatia.', 'Art. 1', 0),
  (102, 9, 'must', 'Attach a copy of your passport or travel document', 'Valid at least 3 months after your stay ends', 'The application is incomplete without it.', 'Art. 2', 0),
  (103, 9, 'must', 'Attach one colour photo', NULL, 'Check the photo size with the office first, because official pages differ.', 'Art. 3', 0),
  (104, 9, 'must', 'Attach proof of health insurance for the whole stay', NULL, 'The application is incomplete without it.', 'Art. 4', 0),
  (105, 9, 'must', 'Show that you have enough money to live on', NULL, 'The minimum amount is set by a separate rule. Check the current figure.', 'Art. 5', 0),
  (106, 9, 'must', 'Get certified Croatian translations of foreign documents', NULL, 'Foreign documents need an official translation.', 'Art. 6', 0),
  (107, 9, 'must', 'Add missing documents by the deadline the office gives you', 'The date in the office’s letter', 'The application is dismissed.', 'Art. 7', 0),
  (108, 9, 'must', 'Attach papers that prove the reason for your stay', NULL, NULL, 'Art. 8', 0),
  (109, 9, 'can', 'Apply at the local police if you do not need a visa', NULL, NULL, 'Art. 1', 0);
INSERT OR IGNORE INTO documents (id, title, doc_type, page_count, original_text, reading_level, status) VALUES (10, 'Request to complete your application (sample letter)', 'residence', 1, 'We have examined your application for temporary stay and have established that it is incomplete. You are requested to submit a certified translation into Croatian of your birth certificate within fifteen (15) days of receipt of this letter. Should you fail to act within the time limit, the application shall be dismissed without further notice. Documents may be submitted in person or by post to the address stated above. For further information, you may contact the competent police administration during office hours.', 6, 'ready');
INSERT OR IGNORE INTO sentences (id, document_id, position, section_ref, original_text, plain_text, confidence, status, uncertain_reason) VALUES
  (109, 10, 1, 'Para. 1', 'We have examined your application for temporary stay and have established that it is incomplete.', 'We looked at your application for temporary stay. Some documents are missing.', 0.95, 'match', NULL),
  (110, 10, 2, 'Para. 2', 'You are requested to submit a certified translation into Croatian of your birth certificate within fifteen (15) days of receipt of this letter.', 'Send us an official Croatian translation of your birth certificate within 15 days of getting this letter.', 0.96, 'match', NULL),
  (111, 10, 3, 'Para. 3', 'Should you fail to act within the time limit, the application shall be dismissed without further notice.', 'If you do not send it in time, your application will be dismissed. We will not warn you again.', 0.9, 'match', NULL),
  (112, 10, 4, 'Para. 4', 'Documents may be submitted in person or by post to the address stated above.', 'You can bring the papers yourself or send them by post to the address at the top of this letter.', 0.94, 'match', NULL),
  (113, 10, 5, 'Para. 5', 'For further information, you may contact the competent police administration during office hours.', 'If you have questions, contact the police office during its opening hours.', 0.9, 'match', NULL);
INSERT OR IGNORE INTO action_items (id, document_id, kind, title, deadline, consequence, source_ref, done) VALUES
  (110, 10, 'must', 'Send a certified Croatian translation of your birth certificate', 'Within 15 days of receiving the letter', 'The application is dismissed without further notice.', 'Para. 2', 0),
  (111, 10, 'can', 'Bring the documents in person or send them by post', NULL, NULL, 'Para. 4', 0),
  (112, 10, 'can', 'Contact the police office with questions', 'During office hours', NULL, 'Para. 5', 0);
INSERT OR IGNORE INTO documents (id, title, doc_type, page_count, original_text, reading_level, status) VALUES (11, 'Decision refusing temporary stay (sample)', 'residence', 2, 'The application for temporary stay is hereby refused because the applicant has not proved sufficient means of subsistence. An appeal against this decision may be lodged within fifteen (15) days of its receipt. The appeal shall be submitted to the authority that issued the decision, or to the competent second-instance body, in the manner prescribed by law. The applicant shall leave the territory of the Republic of Croatia within the time limit stated in the return decision, if one is issued. An appeal does not in every case suspend the enforcement of the decision.', 6, 'ready');
INSERT OR IGNORE INTO sentences (id, document_id, position, section_ref, original_text, plain_text, confidence, status, uncertain_reason) VALUES
  (114, 11, 1, 'Art. 1', 'The application for temporary stay is hereby refused because the applicant has not proved sufficient means of subsistence.', 'Your application for temporary stay is refused. The reason: you did not show that you have enough money to live on.', 0.95, 'match', NULL),
  (115, 11, 2, 'Art. 2', 'An appeal against this decision may be lodged within fifteen (15) days of its receipt.', 'You can appeal this decision. You have 15 days from the day you receive it.', 0.95, 'match', NULL),
  (116, 11, 3, 'Art. 3', 'The appeal shall be submitted to the authority that issued the decision, or to the competent second-instance body, in the manner prescribed by law.', 'Send your appeal to the office that made the decision, or to the higher body that handles appeals. The law says how to do it.', 0.66, 'uncertain', 'The text does not say which body to use or what form the appeal must take. It only refers to the law.'),
  (117, 11, 4, 'Art. 4', 'The applicant shall leave the territory of the Republic of Croatia within the time limit stated in the return decision, if one is issued.', 'If you get a separate return decision, you must leave Croatia by the date written in it.', 0.7, 'uncertain', 'A return decision may or may not be issued, and this text does not say when. Ask a professional.'),
  (118, 11, 5, 'Art. 5', 'An appeal does not in every case suspend the enforcement of the decision.', 'Appealing does not always stop the decision from taking effect.', 0.6, 'uncertain', 'The text does not say in which cases an appeal stops the decision. Ask a professional before you rely on it.');
INSERT OR IGNORE INTO action_items (id, document_id, kind, title, deadline, consequence, source_ref, done) VALUES
  (113, 11, 'can', 'Appeal the decision', 'Within 15 days of receiving it', NULL, 'Art. 2', 0),
  (114, 11, 'must', 'Leave Croatia by the date in the return decision, if you get one', 'The date in the return decision', NULL, 'Art. 4', 0);

-- Sample document 6 used to be written in Cyrillic. Databases created before that change are updated here.
UPDATE documents SET
  title = 'Ugovor o zakupu stana',
  original_text = 'Zakupac se obavezuje da plaća zakupninu do petog dana u mjesecu. Zakupodavac može raskinuti ugovor uz otkazni rok od trideset dana.'
WHERE id = 6 AND title = 'Уговор о закупу стана';

-- Sentences that were left out because the engine used to read English only get another try after the Croatian upgrade.
UPDATE sentences SET uncertain_reason = NULL
WHERE status = 'skipped' AND plain_text = '' AND uncertain_reason LIKE 'The rewrite engine only works on English%';
