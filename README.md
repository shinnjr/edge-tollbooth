# edge-tollbooth

Zero-dependency JavaScript edge middleware and Web Crypto toolkit implementing HTTP 402 AI crawler enforcement, HMAC-SHA256 pass tokens, single-use `x402` payment receipts, constant-time API & Stripe webhook verification, resilient D1/R2 primitives, and WCAG AA accessible HTML UI components.

## Workspace Packages

- **`packages/edge-gate`**: Crawler classifier (`GPTBot`, `ClaudeBot`, `PerplexityBot`, `Googlebot`, browsers), tiered HMAC pass minting/validation, replay-protected `x402` receipts, and `withEdge402Tollbooth()` middleware.
- **`packages/platform-core`**: Constant-time `timingSafeEqualStr`, Bearer/API-key auth, Stripe `v1` HMAC webhook verification, `x402` 402 header helpers, exponential-backoff D1 retries, path-traversal-safe R2 helpers, and `/api/v1/health`.
- **`packages/ui-kit`**: High-contrast accessible typography (`>= 18px`), WCAG AA contrast ratio checker, CSS variable renderer, and XSS-safe table/card/shell HTML generators.

## Quick Start

```bash
git clone https://github.com/shinnjr/edge-tollbooth.git
cd edge-tollbooth
npm test
```

## License

All Rights Reserved (Source-Available, View-Only). See [LICENSE](LICENSE).
