# Changelog

All notable changes to the `hommerzz/baldfade-mcp` listing, schemas, and documentation site are documented in this file.

## [1.0.0] - 2026-12-10

### Added
- Deployed interactive documentation portal and live Streamable HTTP MCP Playground on GitHub Pages (`docs/`).
- Added GEO / AI-agent discovery files: `llms.txt`, `docs/llms.txt`, `docs/llms-full.txt`, `docs/tools.json`, and `docs/.well-known/mcp/server-card.json`.
- Added SEO infrastructure: Schema.org JSON-LD (`WebAPI`, `HowTo`, `FAQPage`, `BreadcrumbList`), Open Graph & Twitter Cards, `docs/robots.txt`, `docs/sitemap.xml`, and `docs/404.html`.
- Added ready-to-copy client configuration examples in `examples/` (Cursor, VS Code / GitHub Copilot, Claude Desktop, Gemini CLI).
- Added automated validation and live MCP endpoint smoke-test script (`scripts/verify-mcp.mjs`) and GitHub Actions workflow (`.github/workflows/verify-mcp.yml`).
- Added `SECURITY.md` documenting read-only boundaries and responsible disclosure.

### Changed
- Enriched `server.json` per the official `2025-12-11` MCP Registry schema with `repository` metadata (including GitHub repository ID), verified 256x256 `icons` asset, and updated `description` covering all 41 styles and Norwood self-check info.
- Expanded `README.md` with complete tool schemas, 8 MCP client setup guides, searchable 41-style coverage breakdown, FAQ, and GEO fact grounding.

## [1.0.0] - 2026-10-29

### Added
- Initial public listing for `net.baldfade/baldfade` (`server.json`, `README.md`, `LICENSE`).
