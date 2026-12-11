# Development knowledge graph

This directory contains generated retrieval indexes and their human-readable guides.
The single authored graph source is [`../kg-source/`](../kg-source/README.md).
The two directories are successive stages of one graph:

```text
kg-source/ → compile.py → knowledge-graph/ → lookup / hint / impact queries
                          ↑ symbols.py / decisions.py / validate.py
```

Architect owns node, policy and binding shards; Product Manager owns feature and story
mappings. Edit those shards, then regenerate. Do not hand-edit generated YAML or the
extraction manifest. Raw requirements, ADRs, contracts and source remain authoritative.
Planning-only bindings and explicit exclusions do not establish implementation or approval.

From this product's repository root, explicitly select it (to avoid an ambient root
pointing at another product), then regenerate and validate:

```bash
export NEBULA_PRODUCT_ROOT="$PWD"
python3 scripts/kg/compile.py
python3 scripts/kg/symbols.py
python3 scripts/kg/decisions.py
python3 scripts/kg/validate.py --write-coverage-report
python3 scripts/kg/validate.py --check-reproducible
python3 scripts/kg/validate.py --check-symbols --check-decisions --check-drift
python3 scripts/kg/validate.py --check-orphans --check-coverage-gaps
```

Use `lookup.py <feature> --view routing` for bounded discovery, then verify the returned
source. A partial result is not evidence of absence. Routing remains opt-in; merging the
directories or changing query defaults is outside this maintenance change.

The [2026-12-11 maintenance record](../operations/evidence/kg-maintenance-2026-12-11/README.md)
records the repairs, warning dispositions and executed validation.

See the [query and lifecycle guide](knowledge-graph-wiki.md) for CRM-specific examples.
