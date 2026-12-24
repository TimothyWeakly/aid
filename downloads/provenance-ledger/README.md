# AID Provenance Ledger 0.1.0.post1

The ledger proves that a record was not changed afterwards. It runs on the Python standard library alone.

- **`Ledger(path)`**: an append-only JSONL ledger, hash-chained.
  - `verify()` reports the exact row where an **edit, removal, insertion or reordering** happened.
  - `head()` gives a value you can publish or countersign elsewhere. `verify(expected_head=...)` then also catches truncation or a rewrite of the whole file.
  - Several processes can append to one ledger safely (with a file lock).
- **`Custody(root)`**: content-addressed preservation.
  - Each file is copied and stored under its SHA-256, then re-hashed before it is accepted.
  - A changed preserved copy is reported and never silently overwritten.
  - Witnesses (approvals, reviews, AI outputs) attach to a source.
  - Every action is written to the ledger. `Custody.verify()` re-hashes everything.

## Install
```
pip install aid_provenance_ledger-0.1.0.post1-py3-none-any.whl
python demo.py
python -m pytest tests
```
**Requirements:** Python 3.10+ on Windows, macOS or Linux. No GPU, no network, no service, no AID installation.

## Uses
- Records retention.
- Audit trails for AI outputs: log the prompt hash, the model and the output as witnesses.
- Lab and research provenance.
- Evidence and chain of custody for small firms.

## Boundaries
- The ledger detects tampering; it does not prevent it.
- Anchor `head()` externally (an email, a notary, a transparency log) when you need protection against an attacker who rewrites the whole file.
- Given freely under the AID Provenance Ledger Free Reception License 1.0 from Artificial Intelligence Drum LLC. See `LICENSE.txt`. 0.1.0.post1 is the same code as 0.1.0; only its licence and these words changed (24 Dec 2026).
