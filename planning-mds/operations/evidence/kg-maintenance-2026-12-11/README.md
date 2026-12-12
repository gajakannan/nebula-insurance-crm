# Knowledge graph maintenance — 2026-12-11

Requested follow-up to the archived Nebula Agents F0010 review. This is product-owned
metadata/documentation maintenance on `nebula-insurance-crm`, based on `f857080cb72284cbfef11569a5e60c773b42422b`.
No new feature implementation or retrospective lifecycle approval is claimed.

## Role responsibilities

The same Codex session applied the in-place Nebula roles sequentially; these are role-scoped
checks, not independent-agent signoffs.

| Role | Work performed |
|---|---|
| Architect | Verify raw source; own semantic nodes and exact existing bindings; compile projections. |
| Product Manager | Reconcile feature/story coverage and existing policy/scope edges. |
| Technical Writer | Correct source/generated ownership and reproducible command guidance. |
| Quality Engineer | Execute existing KG suite, strict validators, tracker structure and bounded routing smokes. |
| Security | Compare graph policy metadata to existing CSV, F0016 scope and authorization matrix; record source conflict. |

## Repairs

Architect added source-verified F0037 access-scoping and distribution-rollup capabilities,
endpoint, response schema, policy metadata and implementation/test bindings. Product Manager
mapped the feature and all six delivered stories and removed only F0037's stale exclusion.
The compiler refreshed the ROADMAP completion description; historical STATUS signoffs,
archive date, run evidence and feature approval pointers were not rewritten.

Architect repaired missing bindings for hierarchy, producer ownership, territory,
carrier-market, queue/routing, broker insights, authorization helpers, test setup, document
taxonomy and BrokerRegion. Product Manager connected pre-existing broker/contact,
dashboard, submission, renewal and SLA schema nodes to their owning delivered features.

Technical Writer corrected the wiki's direct-edit instructions, the source README's
pre-cutover claim, generated projection headers and the outdated adoption pin narrative.
The framework pin itself remains a86b389. Both directories remain stages of one pipeline.

Security consistency review corrected only graph metadata: removed BrokerUser from
`policy_rule:account-read`, matching the actual CSV and the external-access exclusion in
F0016. The runtime policy file and role grants were not modified.

## Measured result

| Signal | Before | After |
|---|---:|---:|
| Orphan nodes | 16 | 0 |
| Unbound caller files flagged by coverage gate | 13 | 0 |
| Coverage-gap call sites | 119 | 0 |
| Mapped features | 38 | 39 |
| Mapped stories | 193 | 199 |
| Explicitly excluded features | 3 | 2 |
| Code bindings | 225 | 237 |
| Extracted symbols | 6256 | 6671 |

Zero gaps means the current detected incoming-call coverage gate passes; it is not a
claim of 100% repository coverage or complete semantic correctness. Exact baseline items
and their verified current bindings/references are in [dispositions.json](dispositions.json).

## Executed verification

- [Generation commands](generate-commands.json): compile, symbols, decisions and coverage regenerated.
- [Strict verification commands](verify-commands.json): shard validation, reproducibility,
  symbols, decisions, drift, orphan-as-error and coverage-gap-as-error checks all pass.
- [Existing KG suite](kg-tests.log): `233 passed in 61.91s (0:01:01)`. No production tooling or application code changed.
- [Tracker structure](tracker-structure.log): passes with feature-evidence validation explicitly
  skipped because this task neither reopens completed features nor requests a lifecycle acceptance audit.
- [Routing and scope checks](smoke-checks.json): bounded output, fresh complete extraction index,
  no binding gaps, and expected production/ADR paths present. Budget-truncated responses remain
  explicitly partial. Git diff confirms runtime source, raw contracts, ADRs and actual policy unchanged.

Raw command outputs are preserved alongside this record. The [baseline log](baseline-validation.log)
was captured during the preceding read-only review. Compiler and current validator warnings
remain visible in those logs.

## Retained dispositions and limits

- F0029 and F0031 remain planned and coverage-excluded; no delivered feature is now excluded.
- F0018 retains its low-confidence inferred future dependency on F0028. The current Policy
  entity still uses CarrierRef; this cleanup does not claim the future integration shipped.
- **Source conflict requiring Product Manager + Security ownership:** the Account table in
  `planning-mds/security/authorization-matrix.md` denies ProgramManager all Account access,
  while `planning-mds/security/policies/policy.csv` grants ProgramManager `account, read`.
  F0016 PRD does not list that role in its access table. Graph metadata follows the current
  CSV and carries an explicit conflict note. Resolve intended access in a separate
  product/security decision; no runtime permission change or security acceptance is claimed.
- Compile diagnostics retain name similarities and overlapping bindings for shared source.
  No warning filter, severity relaxation or blanket coverage exemption was added.

The [product guide](../../../knowledge-graph/README.md) explains authoring and regeneration.
