# Ace Data Cloud Short URL for FastGPT

![Short URL](logo.png)

Create a shareable short link for one HTTP or HTTPS destination. The tool uses the [Short URL API](https://docs.acedata.cloud/openapi/shorturl.json).

## Quick start

1. Install the plugin in FastGPT and configure its secret with a key from [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications) that can call `/shorturl`.
2. Add **Ace Data Cloud Short URL** to a workflow. Set the destination and enable **Confirm link creation** after checking that the destination may be shared.
3. Run the node once. Use **Short link** in a downstream node. Keep the **Trace ID** for support when the API returns one.

Use a publicly shareable destination. A created link is a public redirect. If creation is uncertain, check the original request history before running the node again.

## Build and validate

Use Node.js 22+ and pnpm 10. Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm run type-check`, `pnpm run build`, `pnpm run check`, and `pnpm run pack`. The tests use fixtures and create no public redirects.

[Privacy](PRIVACY.md) · [Apache 2.0 license](LICENSE)
