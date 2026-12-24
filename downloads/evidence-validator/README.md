# AID Evidence Receipt Validator 0.1.1.post1

A report says "I made these files, and here are their hashes." This tool checks that claim **without trusting whoever wrote the report**. It runs on the Python standard library alone and never writes anything.

- `validate_receipt(receipt, source_root=..., contracts=...)` reads one JSON receipt and finds every file it references:
  - keys named `path`, `file`, `artifact`, `image`, `report`, `archive`, or ending in `_path` / `_file`, with a sibling `sha256` or `<name>_sha256`;
  - maps and lists under `files`, `hashes`, `file_hashes`, `file_sha256` or `sha256s`: `{ "relative/path": "<sha256>" }`, `{ "relative/path": { "sha256": "..." } }`, `[ { "name": "relative/path", "sha256": "..." } ]`, or a plain list of names. A digest may be written `sha256:...`.
- Each referenced file is hashed and compared with the recorded hash.
- **Boundary:** a reference that resolves outside the source root is never read. It is reported UNKNOWN.
- **Contracts (optional):** `{ "<schema>": ["required.field", ...] }` lists the fields a receipt with that `schema` must carry.
- **Result:**
  - **VALID** only if every check passes;
  - **INVALID** if any check fails (wrong hash, malformed hash, missing required field, broken JSON);
  - **UNKNOWN** for anything that cannot be established (a missing file, no SHA-256 recorded for a listed file, outside the root, no contract).
- **Digests without a file:** a SHA-256 in the receipt that names no file is listed in `digests_not_compared`. VALID says nothing about those.
- Fields that the receipt itself marks `UNKNOWN` are listed back, so an honest receipt's gaps stay visible.

## Changed since 0.1.0

**Use 0.1.1 in place of 0.1.0, above all for receipts that come from someone else.**

- A reference to a network or device path (`\\machine\share\...`) is UNKNOWN by its spelling alone. 0.1.0 reported it UNKNOWN too, but contacted the machine it named first.
- Every file listed under `files` or `hashes` is examined, in whichever way it is written. 0.1.0 read only `{name: digest}` with a name that has an extension, so a receipt could be VALID while a file it listed was wrong.
- A receipt or referenced JSON file nested too deeply, or holding a number too long to read, is UNKNOWN. 0.1.0 stopped with an error.
- A receipt that gives one name twice in one object is INVALID: two readers can see two different receipts.
- A digest given as something other than text is a failed check. 0.1.0 stopped with an error.
- A referenced JSON file over 16 MB is UNKNOWN for its JSON check (0.1.0: FAIL). Its SHA-256 is still compared.
- The result names the digests that stand beside no file name, in `digests_not_compared`: nothing was compared with them.
- The command prints plain ASCII JSON, so a file name in another script no longer stops it on Windows.

## Install
```
pip install aid_evidence_validator-0.1.1.post1-py3-none-any.whl
python demo.py
python -m aid_evidence_validator receipt.json --source-root C:\path\to\evidence
```
**Requirements:** Python 3.10+ on Windows, macOS or Linux. No GPU, no network, no service, no AID installation.

## Uses
- Checking AI-generated reports that claim to have produced files.
- Lab and audit hand-offs.
- Build and release manifests.
- Evidence packets passed between firms.

## Boundaries
- Hash equality establishes file **identity** only. It does not establish truth, authorship or time.
- A receipt can be rewritten together with its files. Anchor the receipt's own SHA-256 elsewhere when that matters. The AID Provenance Ledger does this.
- Given freely under the AID Evidence Receipt Validator Free Reception License 1.0 from Artificial Intelligence Drum LLC. See `LICENSE.txt`. 0.1.1.post1 is the same code as 0.1.1; only its licence and these words changed (24 Dec 2026).
