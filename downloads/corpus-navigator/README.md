# AID Corpus Navigator 0.2.0.post2

The navigator answers "where does it say that?" from **your own documents only**. Every answer is a verbatim quote and names where it stands. It never generates text, uses no AI model and runs on the Python standard library alone.

- `Corpus(folder)` reads `.md` and `.txt` files and splits them into sections at headings or `Chapter N` lines.
- `locate(phrase)` finds every section where the exact words stand. Failing that, it returns the closest sentences, which must hold at least 75% of the phrase's information.
- `mentions(name)`, `search(question, k)` (TF-IDF ranking with the best sentence from each section), `sections(doc)` and `read(doc, n)`.
- **Release gating:** `RELEASES.json` lists the documents that may be read whole. Unpublished documents are located by label but never returned whole.
- **Quote receipts:** every quote from a published document carries a receipt (the file, its SHA-256, the character offsets and the quote's own SHA-256). `verify_receipt(folder, receipt)` re-checks it later: VALID if the file is unchanged, INVALID if it changed, UNKNOWN if the file is missing or outside the folder.

## Install
```
pip install aid_corpus_navigator-0.2.0.post2-py3-none-any.whl
python demo.py                  # the fictional sample corpus
python demo.py C:\path\to\docs  # your own folder
```

## Boundaries
- English tokenization with a light suffix stemmer. No semantic matching: synonyms are not found.
- The bundled sample corpus is fictional. **No AID or GWB text is included**, and none may be loaded under this license.
- Try it for 30 days under the evaluation licence in `LICENSE.txt`; keep it under the AID Corpus Navigator Star License 1.0 (one person or one organization) from Artificial Intelligence Drum LLC.


## 0.2.0: what the pressure test found and changed (23 Dec 2026)
The founder asked to pressure-test and upgrade the navigator, with Jedidiah. Jedidiah wrote 12 asks from a real book (exact quotes, paraphrases,
claims with roles reversed or negated, and claims the book never makes, one of them with a false premise). The same asks ran on 0.1.0 and 0.2.0.

| Break in 0.1.0 | 0.2.0 |
|---|---|
| A book with headings like `GENESIS 43 — THE CUP OF YIELDING` was read as ONE section | All-capitals numbered heading lines split sections (Genesis: 52 sections - its 50 chapters, a title block and the closing) |
| With one or two documents the scoring went to zero or below: `search` found nothing, and unrelated claims came back "closest" | Smoothed weighting, never zero or negative |
| A negated claim ("was **not** seventeen") came back "closest" | A sentence whose negation differs is never offered as closest |
| Reversed roles ("Joseph sold his brothers") came back "closest" | The first shared words must keep their order; the answer says why nothing is offered |
| **An unpublished document's sentence was returned word for word by `locate`** | Unpublished documents are located by label, never quoted |
| A phrase spanning sentences could return the asker's own words as the "quote" | The quote is always the document's own words |

Still true (boundaries): `search` ranks by words, not meaning. Asked about "the Ark of the Covenant", it returns a sentence about Noah's ark,
because the word matches. The navigator never claims a sentence answers a question. It shows where the words stand.
Released 24 Dec 2026 after AID's Factory examined it. 0.2.0.post1 is the same code as 0.2.0 with these words corrected (0.2.0 still called itself a candidate); 0.2.0.post2 is the same code again, its licence naming the Star License instead of an internal folder.
