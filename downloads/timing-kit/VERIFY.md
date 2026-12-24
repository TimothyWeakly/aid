# Verifying your AID Timing Kit installation

```
python -m aid_timing_kit.verify
python -m aid_timing_kit.verify --json
```

## What it shows
It lists every claim exactly as the bundled `VALIDATION_STATUS.json` states it, with each claim's limitations. The four statuses are:

| Status | Meaning |
|---|---|
| SUPPORTED | evidence supports the claim |
| NOT_ESTABLISHED | not shown |
| UNKNOWN | cannot yet be said |
| WITHDRAWN | an earlier claim that no longer stands |

The verifier never upgrades a status, hides one or summarises one away.

## What it checks
1. **The install record.** It finds the install record (`aid_timing_kit-*.dist-info/RECORD`) next to the package by reading the files on disk. Then it checks every recorded file:
   - the package, the distribution metadata and the licence;
   - nothing is modified, nothing is missing, and nothing unrecorded is present.
2. **Required files.** All required package files and distribution files are present, the licence included.
3. **Distribution metadata.** `METADATA` names `aid-timing-kit`, and its version agrees with the package and the snapshot.
4. **The snapshot itself.** The snapshot is a JSON object with a supported schema, and its `snapshot_sha256` matches its contents.
5. **Each claim.** Every claim is well formed, and its status is one of the known statuses. Its `wording_sha256` and `evidence_fingerprint` are recomputed from its exact wording and its evidence references. The withdrawn and not-established summaries list exactly the right claims.
6. **Evidence shipped in the package.** Any cited evidence that ships in the package has the hash the claim recorded. Evidence that is not shipped (most of it is AID-internal) is counted and named. It needs separate custody and verification.

To compare against a snapshot digest you obtained separately, for example from your supplier, add `--expect-snapshot-sha256 HEX`.

## Exit codes

| Code | Result | Meaning |
|---|---|---|
| 0 | VERIFIED | every check passed |
| 1 | FAILED | something differs from what was installed or recorded: modified, unrecorded, inconsistent or malformed |
| 2 | INCOMPLETE | the installation is incomplete: required files or the install record are missing, or two records claim the package |
| 3 | UNSUPPORTED_SCHEMA | this verifier does not understand the snapshot's schema, so the claims were not interpreted |
| 4 | UNVERIFIABLE | evidence could not be checked (an unreadable file, a malformed reference or an unexpected verifier error) |

When several apply, FAILED comes before INCOMPLETE, then UNSUPPORTED_SCHEMA, then UNVERIFIABLE. The verifier never prints a traceback. A damaged installation is reported; the verifier does not crash on it.

## What it does not do
- It never writes, regenerates or repairs anything. A missing or damaged snapshot stays missing or damaged until you reinstall.
- It is an integrity check, **not a signature**. Someone who rewrites the package files, the snapshot and the install record together can make it pass.
- It is not physical validation. The claims say what was and was not established, and how.
- It uses only the Python standard library and needs nothing else from AID.
