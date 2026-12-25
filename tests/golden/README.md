# Golden snapshots (frozen)

`prealgebra.json`, `sat-math.json` and `act-math.json` were captured from the v1 engines at git tag `v1.3.2-pre-v2`. The v1 engines and the capture script are no longer in the tree and the snapshots are not regenerated. Never edit them.

- `prealgebra-v1-digests.json`: compact digests of the same v1 output, checked against the v2 engine by `tests/prealgebra/prealgebra-golden.test.ts`.
- `tests/kernel/v1-parity.fixtures.json`: v1 PRNG draws and currency-span results used by `tests/kernel/prng-richtext.test.ts`.
- `shared-figures.json`: 992 SAT and ACT drawings (angle figures, circles, solids) recorded just before their code moved from `courses/sat-math/visuals.ts` to `packages/core/visuals/plane-solid.ts`. Checked by `tests/sat/shared-figures.test.ts`. A mismatch means a SAT or ACT figure changed.

To recapture the v1 snapshots, check out the tag and use `scripts/golden/` from that commit.
