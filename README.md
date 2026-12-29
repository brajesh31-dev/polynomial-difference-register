# Polynomial Difference Register

An independent algebra workbench for exact finite differences of a declared polynomial of degree at most three. Produce five equally spaced samples, see every successive difference, and reconstruct the next value from the right edge of the difference triangle. This is not forecasting unknown data.

![Original stepped difference illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/polynomial-difference-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore a declared polynomial
Use native integer controls for f(x)=ax³+bx²+cx+d, with each coefficient −3..3 and first x −2..2. The function is evaluated at x=start through start+4 with unit spacing. Each subsequent difference row subtracts the preceding element from the next element of the row above. The full triangle contains 5,4,3,2,1 values. Its right edge is highlighted. The fourth difference is zero for every declared polynomial of degree at most3. Add all five right-edge values to obtain the exact next sample at start+5. The zero polynomial is labeled separately; its degree is not assigned a nonnegative value.

| Polynomial | Start | Five samples | Next |
|---|---:|---|---:|
| x² | 0 | 0,1,4,9,16 | 25 |
| x³ | 0 | 0,1,8,27,64 | 125 |
| 2x+1 | −2 | −3,−1,1,3,5 | 7 |
| 3 | 2 | 3,3,3,3,3 | 3 |
| 0 | 0 | 0,0,0,0,0 | 0 |

The applied triangle and graph show actual computed values. The separately drawn draft graph and receipt update as native controls change, with Apply committing only valid distinct snapshots. Undo restores the prior applied polynomial/start, Reset returns to x² at start0. Invalid typed values block Apply and clear the draft graph except its axis, preserving applied state. Presets remain draft-only until Apply.

## Exact arithmetic and geometry
Production evaluates by Horner arithmetic, then repeatedly subtracts neighboring values. Signed zero is canonicalized to zero. The next value is the sum of the right edge because extending a row adds its final difference from the row below; starting with fourth difference zero yields the exact cubic progression. The independent oracle uses BigInt direct powers and weighted binomial difference expressions for each triangle cell, and direct evaluation of the next sample.

The diagram uses actual SVG sample point coordinates, equal horizontal spacing and a symmetric vertical scale chosen from the largest absolute sample/next magnitude (at least1). The next sample is gold and the extension dashed. Applied and draft diagrams scale independently; exact numeric receipts, not apparent slope comparisons, are authoritative. The line segment connections indicate sample order only; they are not continuous polynomial graphs.

```mermaid
flowchart TD
 A[Draft declared coefficients and x start] --> B{Valid bounded integers?}
 B -- No --> C[Applied triangle retained]
 B -- Yes --> D[Five exact Horner samples]
 D --> E[Successive neighbor subtraction]
 E --> F[Sum right edge for next declared value]
 F --> G[Draft receipt and sample diagram]
 G --> H[Apply distinct snapshot]
 H --> I[Applied triangle and diagram]
 I --> J[Undo or reset]
```

## Run and verify
Serve static site directory over HTTP; runtime dependency-free. Node24 npm test covers all12005 bounded combinations, each of 15 triangle cells, all direct samples and next values against independent BigInt oracle, degree cases, bounds and history. Hosted browser tests actual table cells and SVG markers, draft isolation, Apply/Undo/Reset, cubic/linear/constant/zero cases, keyboard/touch and narrow viewports. These gates passed on the verified published source; see the evidence below.

## Verified deployment (2026-12-29)

The exact original 26-file source commit [cf41915](https://github.com/brajesh31-dev/polynomial-difference-register/commit/cf419156637cfd085c33ba70fc1e3602b3b5969b) passed [Pages run 52512804210](https://github.com/brajesh31-dev/polynomial-difference-register/actions/runs/52512804210): three Node suites, real Chromium fixtures at eight viewport/motion combinations, artifact and deployment. [CodeQL run 52512804257](https://github.com/brajesh31-dev/polynomial-difference-register/actions/runs/52512804257) passed both analyses; the logs confirm 4/4 JavaScript files, 2/2 Actions files and 1/1 HTML file extracted, with results uploaded. The original sitemap was validated as balanced XML with its one exact canonical route. A manifest check paused the standard generated-output `.gitignore` at 11 files; the exact reviewed manifest and harmless three exclusions were reconciled through the normal approval process, preserving all original paths and contents.

The model fixture passed 300,137 strict assertions, and a separate closed-form forward-difference BigInt oracle passed another 360,150 strict comparisons across all 12,005 bounded states, including degree, scale, samples, all triangle cells and next declared sample.

An independent live browser replay confirmed the default x² rows [0,1,4,9,16], [1,3,5,7], [2,2,2], [0,0], [0], right-edge sum 25 and next marker (235,25). Drafting x³ left the applied table at 25 until Apply, after which f(5)=125, third differences [6,6] and right-edge 64+37+18+6+0. The linear preset 2x+1 at start −2 gave [−3,−1,1,3,5] and next 7; constant 3 produced next 3; the zero polynomial produced next 0 and all marker y coordinates 100. Undo restored the constant; coefficient 4 invalidated the draft without changing the applied table; Reset restored x² and history zero. No desktop document overflow or app-origin error was observed.

At the checked checkpoint GitHub showed zero open code scanning, dependency vulnerability, malware and secret scanning alerts, main only, and no open pull requests or issues. This is a dated verification observation, not a universal security, accessibility or forecasting claim.

## Sources and limits
Official [NIST DLMF interpolation](https://dlmf.nist.gov/3.3) supplies general divided-difference and known-polynomial context. No source tables, lecture examples, art, prose or implementation copied. NASA Space Apps Create Your Own Challenge is broad independent educational inspiration only, no official participation or affiliation. This model uses explicitly declared synthetic polynomials; no real observations, statistical inference, forecasting, investment/medical/hazard claims, personal data, storage, external runtime or audio.

See [security](SECURITY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Public source availability does not grant a distribution license.
