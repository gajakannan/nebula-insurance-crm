# Framework adoption

CRM opts into the product-owned instruction and check contract through
`.nebula-project.yaml`. The framework pin is
`45c74111d7568f82ec0d806151d12e867f3883dd`; the workflow pin and
`planning-mds/BLUEPRINT.md` binding must advance together.

The declared `evidence-durability` check runs at the framework's supported
`plan-review` PR2 extension point. It invokes
`scripts/validation/validate_evidence_durability.py` through
`agents/scripts/project_checks.py`, so the framework records the resolved
command, input hashes, structured result, and stdout/stderr under the base run.
The check is additive and does not replace framework validators or approvals.

The check delegates to `scripts/validate-evidence-package.py`. That guard has
one explicit historical boundary: packages recorded before `2026-09-07` are
skipped under the accepted repository-review concession. Packages at or after
that boundary must satisfy the current durability contract. No historical
placeholder or backdated evidence is generated.

`scripts/run-lifecycle-gates.py` is a separate product-owned runner for the
gates in `lifecycle-stage.yaml`. It runs from the CRM repository root and is
invoked by the product CI job. It is not a native host hook and does not alter
the framework's action approvals.

For local framework sessions, use an explicit product root:

```bash
cd ../nebula-agents
python3 agents/scripts/project_context.py \
  --product-root ../nebula-insurance-crm --action plan-review
```

## KG tooling adoption and maintenance

F0010 reliable extraction and bounded routing were adopted on 2026-12-07 in
commit `792c948` (PR #78), using framework revision `a86b389`. The product-owned
`scripts/kg/` copy retains CRM tracker formatting, finance roles and product fixtures.
Generated symbol, coverage and extraction outputs were refreshed during adoption.
Routing remains opt-in (`--view routing`); adoption did not merge the authored and
generated directories or establish complete semantic coverage.

The [development graph guide](../planning-mds/knowledge-graph/README.md) describes
source ownership and regeneration. The [2026-12-11 maintenance record](../planning-mds/operations/evidence/kg-maintenance-2026-12-11/README.md)
tracks the subsequent as-built binding and F0037 mapping repairs.

## Governed exploration adoption (F0011, 2026-12-25)

This adds nebula-agents F0011: `kg_explore`, which returns the decisions governing a feature or story and one verified source range in a single bounded response. It is off by default. Each checkout opts in with a local setting that is never committed. No authored graph data was migrated or changed.

| Field | Value |
|---|---|
| Previous framework revision | `a86b389470a811bc99526183e447e8c230e8f3af` |
| New framework revision | `a6eff518e438e0f369116a0e389e9b8da092ebd8` (nebula-agents PR #111, merged 2026-12-26). The tooling was prepared from the PR head `1e02351`, whose tree is identical to the merge commit |
| Merge | Three-way merge of `scripts/kg/` and the graph schemas. Customized files merged: `validate.py`, which keeps CRM's finance roles. `compile.py`, `tracker_gen.py`, `feature.schema.json` and the CRM test data were not touched |
| Authored shard snapshot (`git ls-files -s planning-mds/kg-source`, sha256, first 16) | `b5f477fe3fd9a5f7` |
| `kg-explore-v1.schema.json` sha256 (first 16) | `2ea1ea92c3cbcf9d`, identical to the framework copy |
| Extraction implementation hash | the `implementation` field of `planning-mds/knowledge-graph/extraction-manifest.json` |
| Dependencies | No new ones |
| Tests | `scripts/kg/tests`: 549 passed, 3 skipped |
| Validators | `validate.py` with no flags, `--check-symbols`, `--check-reproducible`, `--check-drift` and `--check-extraction-inputs` pass |
| CI | `kg-reproducibility` also runs `--check-extraction-inputs`, which needs no Node or .NET |
| Smoke | F0007-S0003: `complete`, 3 decisions, 63 routes, 11,051 bytes, 0.6 s. A symbol request took 2.6 s with a current index |
| Opt-in rehearsal | Enable, list and call over MCP, CLI requests, disable: the tool appears only while enabled, and no tracked file changes |
| Economics | Inconclusive: model trials were declined, so no saving is claimed |
| Rollback | One checkout: `explore.py --disable`. The repository: revert the adoption commit |

To use it in a checkout:

```bash
python3 scripts/kg/explore.py --enable    # then restart the MCP server
python3 scripts/kg/explore.py --scope F0007-S0003
python3 scripts/kg/explore.py --disable
```

The first symbol request after a code edit rebuilds a private index under `.kg-state/`, which needs the usual extractor dependencies.

### Review fixes (2026-12-27)

The framework's review of F0011 found three defects in the copy adopted above. nebula-agents PR #112 fixes them. Do not enable `kg_explore` in a checkout that lacks this update.

- **F0011-R01 (High):** a link inside the private cache could redirect an index refresh outside the checkout and delete folders there.
- **F0011-R02 (Medium):** the evaluation scorer accepted text where numbers are required, and extra fields.
- **F0011-R03 (Medium):** replacing the staging folder during extraction could redirect the extractor's output files.

| Field | Value |
|---|---|
| Framework revision | `a6eff51` → `0fb6a974351d7df82aa455c88032768d314d2653` (nebula-agents PR #112). Both the pin and the tooling move |
| Merge | The seven changed files were unmodified framework copies and were replaced |
| Tests | `scripts/kg/tests`: 560 passed, 3 skipped |
| Validators | `validate.py` with no flags, `--check-symbols`, `--check-reproducible`, `--check-drift` and `--check-extraction-inputs` pass |
| Setting | Still off by default; nothing was enabled |
| Rollback | Revert the commit, and keep `kg_explore` disabled |

### Harness-neutral MCP launch (2026-12-27)

The graph MCP server now starts with one command in any MCP-capable harness:

```bash
python3 /absolute/path/to/this/repo/scripts/kg/mcp_server.py
```

Register that command in the harness's own MCP settings. The server serves this repository whatever folder or shell starts it, and ignores a `NEBULA_PRODUCT_ROOT` that names another product. `--product-root` selects another one explicitly. The committed `.mcp.json`, which used one harness's format, is removed.

| Field | Value |
|---|---|
| Framework revision | `0fb6a97` → `45c74111d7568f82ec0d806151d12e867f3883dd` (nebula-agents PRs #113–#116). #115 carries the tooling change; #114 exempts recorded story deferrals from the tracker signoff check; #113 and #116 change no tooling |
| Merge | The three changed files were unmodified framework copies and were replaced |
| Tests | `scripts/kg/tests`: 566 passed, 3 skipped |
| Validators | `validate.py` with no flags, `--check-symbols`, `--check-reproducible`, `--check-drift` and `--check-extraction-inputs` pass |
| Setting | `kg_explore` is still off by default |
| Rollback | Revert the commit |
