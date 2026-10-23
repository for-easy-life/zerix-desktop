# Documentation languages

This repo's documentation is read by people and agents both inside and outside the company. Its languages are **English (default) and Indonesian (Bahasa Indonesia)**.

## Policy

- **English is the default and canonical language of every document.** New documents are authored in English unless there is a reason to author them in Indonesian.
- **Indonesian documents are first-class and never deleted.** A document already written in Indonesian stays; it is maintained by its subject area like any English sibling. `BRAND_GUIDELINES.id.md` is the canonical example.
- **There is no pairing obligation.** A document has no required counterpart in any other language. The repository carries no translation-pairing records, no pairing gate, and no language switcher lines. If a bilingual reader needs both languages, the two documents are edited independently and reviewed on their own merits.
- **Language suffixes name standalone files.** A non-English document uses the conventional suffix on its stem (`foo.id.md`), sits next to its subject, and is linked where it helps the reader. Nothing verifies it against its English sibling.

## History

Earlier revisions of this repository inherited a Simplified-Chinese documentation layer from upstream: every in-scope document was a three-file pair (`foo.md`, `foo.zh.md`, `foo.i18n.yaml`), maintained through a pairing contract, a translation gate (`verify-translation-pairing`), and a translation workflow skill. That apparatus — the Chinese documents, the pairing records, the gate, and the tooling — was removed wholesale (issue #49) because the maintainers cannot review Chinese well enough to keep it honest. The historical decision records under [.agents/notes/archived/](../../.agents/notes/archived/) describe the retired contract as it existed at the time and are frozen as written.
