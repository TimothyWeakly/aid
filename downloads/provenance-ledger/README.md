# AID Provenance Ledger 0.2.0.post1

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
pip install aid_provenance_ledger-0.2.0.post1-py3-none-any.whl
python demo.py
python -m pytest tests
```
**Requirements:** Python 3.10+ on Windows, macOS or Linux. No GPU, no service, no AID installation. The ledger never uses the network; only `anchor`, when you call it, sends a 32-byte fingerprint (below).

## Anchor the head outside (new in 0.2.0)
```
python -m aid_provenance_ledger.anchor my_ledger.jsonl
python -m aid_provenance_ledger.anchor --verify my_ledger.jsonl --cafile <authority CA> --untrusted <authority certificate>
```
- The head is written into a one-line file. Only that file's 32-byte SHA-256 leaves your machine, and only when you run `anchor`.
- **RFC 3161:** a timestamp authority (FreeTSA by default, or `--tsa URL`) signs that the file existed by its time. The signed token, the request and a receipt are kept beside the ledger (`<ledger>.anchors/`). openssl verifies it.
- **OpenTimestamps:** if the official `ots` client is installed (`pip install opentimestamps-client`), the same file is also committed toward a Bitcoin block. It is pending for some hours: `ots upgrade`, then `ots verify`.
- The anchoring becomes a row of the ledger itself (`kind: "anchor"`, the anchored head), so `verify(expected_head=...)` can check it later.
- **What an anchor proves:** the head, and with it every row before it, existed by the anchor's time. A later rewrite of the whole file shows.
- **What it never proves:** that any row is true, who wrote it, or anything about rows added after the anchor. Two independent anchors mean that neither one failing breaks the proof.

## Uses
- Records retention.
- Audit trails for AI outputs: log the prompt hash, the model and the output as witnesses.
- Lab and research provenance.
- Evidence and chain of custody for small firms.

## Boundaries
- The ledger detects tampering; it does not prevent it.
- Anchor `head()` externally when you need protection against an attacker who rewrites the whole file: `anchor` does it with a timestamp authority (and OpenTimestamps if installed); an email or a notary also works.
- Given freely under the AID Provenance Ledger Free Reception License 1.0 from Artificial Intelligence Drum LLC. See `LICENSE.txt`. 0.1.0.post1 is the same code as 0.1.0; only its licence and these words changed (24 Dec 2026). 0.2.0 adds `anchor` (24 Dec 2026); the ledger and custody code are unchanged. 0.2.0.post1 is the same code as 0.2.0; only the version its licence names changed (24 Dec 2026).
