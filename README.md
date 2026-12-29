# BaldFade MCP Server

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-net.baldfade%2Fbaldfade-0047ff)](https://registry.modelcontextprotocol.io/v0.1/servers?search=baldfade)
[![Transport](https://img.shields.io/badge/Transport-Streamable%20HTTP-111111)](https://baldfade.net/api/mcp)
[![Auth](https://img.shields.io/badge/Auth-None%20(No%20API%20Key)-15803d)](https://baldfade.net/mcp)
[![Tools](https://img.shields.io/badge/Tools-3%20Read--Only-0f172a)](#tools)
[![Interactive Docs](https://img.shields.io/badge/Docs%20%26%20Playground-Live-0047ff)](https://hommerzz.github.io/baldfade-mcp/)
[![License: MIT](https://img.shields.io/badge/License-MIT-334155)](./LICENSE)

**Interactive Docs & Live Playground:** [hommerzz.github.io/baldfade-mcp](https://hommerzz.github.io/baldfade-mcp/) · **Official MCP Page:** [baldfade.net/mcp](https://baldfade.net/mcp) · **Website:** [baldfade.net](https://baldfade.net) · **AI Guide:** [llms.txt](./llms.txt)

Remote, stateless, read-only [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for **[BaldFade](https://baldfade.net)** — the AI bald filter, buzz cut, and fade hairstyle preview tool. Connect Claude Code, Cursor, VS Code, Windsurf, Claude Desktop, Gemini CLI, ChatGPT, or Claude.ai to query all **41 supported hairstyles** (41 male / 40 female) and retrieve grounded **Norwood Hairline Self-Check** reference details with **no API key or account required**.

> This repository hosts the public MCP Registry listing (`server.json`), client configuration examples (`examples/`), machine-readable GEO files (`llms.txt`, `docs/llms-full.txt`, `docs/tools.json`), automated verification (`scripts/verify-mcp.mjs`), and the interactive documentation playground (`docs/`). The live MCP server itself is hosted by BaldFade at `https://baldfade.net/api/mcp`.

---

## Table of Contents

- [Quick Facts](#quick-facts)
- [Connect in 15 Seconds](#connect-in-15-seconds)
- [Tools & Schemas](#tools--schemas)
- [Supported Hairstyles (41 Styles)](#supported-hairstyles-41-styles)
- [Quick Verification](#quick-verification)
- [Example Prompts](#example-prompts)
- [Scope, Pricing & Privacy Boundaries](#scope-pricing--privacy-boundaries)
- [FAQ](#faq)
- [Machine-Readable & Official Links](#machine-readable--official-links)

---

## Quick Facts

| Property | Value |
|---|---|
| **Endpoint** | `https://baldfade.net/api/mcp` |
| **Transport** | Streamable HTTP (stateless JSON-RPC 2.0, MCP `2025-03-26`) |
| **Authentication** | None — no API key, no OAuth, no account needed |
| **Official MCP Registry ID** | `net.baldfade/baldfade` (`version: 1.0.0`) |
| **Tools** | `list_styles`, `get_style_detail`, `search_guides`, `norwood_info`, `get_pricing` (`readOnlyHint: true`, `openWorldHint: false`) |
| **Style Coverage** | 41 total styles (41 `male`, 40 `female`) |
| **Photo Uploads via MCP** | None — previews are generated on [baldfade.net](https://baldfade.net) |
| **CORS** | `Access-Control-Allow-Origin: *` (`POST`, `GET`, `OPTIONS`) |

---

## Connect in 15 Seconds

### Claude Code

```bash
claude mcp add --transport http baldfade https://baldfade.net/api/mcp
```

### Cursor (`~/.cursor/mcp.json` or `.cursor/mcp.json`)

See [`examples/cursor-mcp.json`](./examples/cursor-mcp.json):

```json
{
  "mcpServers": {
    "baldfade": {
      "url": "https://baldfade.net/api/mcp"
    }
  }
}
```

### VS Code / GitHub Copilot (`.vscode/mcp.json`)

See [`examples/vscode-mcp.json`](./examples/vscode-mcp.json):

```json
{
  "servers": {
    "baldfade": {
      "type": "http",
      "url": "https://baldfade.net/api/mcp"
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "baldfade": {
      "serverUrl": "https://baldfade.net/api/mcp"
    }
  }
}
```

### Claude Desktop & stdio-only Clients (via `mcp-remote`)

See [`examples/claude-desktop.json`](./examples/claude-desktop.json):

```json
{
  "mcpServers": {
    "baldfade": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://baldfade.net/api/mcp"]
    }
  }
}
```

### Gemini CLI (`~/.gemini/settings.json`)

See [`examples/gemini-cli.json`](./examples/gemini-cli.json):

```json
{
  "mcpServers": {
    "baldfade": {
      "httpUrl": "https://baldfade.net/api/mcp"
    }
  }
}
```

### ChatGPT / Claude.ai

Add a custom remote MCP connector pointing to `https://baldfade.net/api/mcp` with **Authentication: None**.

---

## Tools & Schemas

All five tools are free, read-only, stateless, and declare `readOnlyHint: true` and `openWorldHint: false`.

| Tool | Purpose | Input Arguments | Output Fields |
|---|---|---|---|
| `list_styles` | Lists all hairstyles BaldFade can preview (bald, buzz cut, fades, tapers, crops, specialty), optionally filtered by gender, with canonical links to each style page. | `gender?: "male" \| "female"` | `styles[]`: `{ slug, name, genders[], page_url }` |
| `get_style_detail` | Looks up one hairstyle by slug, with availability, a comparison table and FAQs where available. An unknown slug returns `isError: true` with suggested slugs. | `slug: string` (required) | `{ slug, name, genders[], page_url, summary, comparison, faqs[], preview_disclaimer }` |
| `search_guides` | Searches BaldFade's English haircut guides by title, summary or tags. Returns up to ten matches. | `query?: string`, `tag?: string`, `limit?: integer` | `guides[]`: `{ slug, title, summary, tags[], url, updated_at }` |
| `norwood_info` | Explains how the browser-based BaldFade Norwood Hairline Self-Check works and its non-diagnostic limits, with a link to the tool. | `{}` (none) | `{ summary, how_it_works[], limits, is_diagnosis, url }` |
| `get_pricing` | Returns current verified single-image and credit-pack pricing, free watermarked preview availability, refund rules and 30-day retention policy. | `{}` (none) | `{ currency, single_image_usd, credit_packs[], free_preview, refund_policy, retention, url }` |

<details>
<summary><strong>Sample JSON response — <code>list_styles</code></strong></summary>

```json
{
  "styles": [
    {
      "slug": "bald",
      "name": "Completely Bald",
      "genders": ["male", "female"],
      "page_url": "https://baldfade.net/styles/bald"
    },
    {
      "slug": "burst-fade",
      "name": "Burst Fade",
      "genders": ["male", "female"],
      "page_url": "https://baldfade.net/styles/burst-fade"
    }
  ]
}
```

</details>

<details>
<summary><strong>Sample JSON response — <code>norwood_info</code></strong></summary>

```json
{
  "summary": "The BaldFade Norwood Hairline Self-Check is a photo-based hairline estimate that runs in the browser. It uses geometric rules, not a validated medical assessment or a comparison with a measured adult population.",
  "how_it_works": [
    "Face landmarks anchor the brow line and chin.",
    "Image segmentation separates estimated hair pixels from skin.",
    "Geometric rules produce an illustrative Norwood label.",
    "The selected image is analyzed locally; models download from third-party hosts."
  ],
  "limits": "Lighting, hairstyle, framing and segmentation errors can change the estimate. A front photo may not show the crown. Do not use the result as a diagnosis, a measure of progression or a treatment recommendation.",
  "is_diagnosis": false,
  "url": "https://baldfade.net/norwood-test"
}
```

</details>

---

## Supported Hairstyles (41 Styles)

`list_styles` currently returns **41 styles** for `male` and **40 styles** for `female` (`bald-fade-ice-pick-sideburns` is male-only):

- **Bald & Buzz:** Completely Bald, Buzz Cut Fade, Gentleman's Buzz with Fade
- **Skin & Drop Fades:** Burst Fade, Smooth Drop Fade, Bleached Mid-Skin Fade, Wedged Drop Fade, Drop Fade with Curly Beard, Drop Skin Fade, High Skin Fade to Texture, Textured Skin Fade, Low Skin Fade, Low Skin Fade for Pronounced Back, Skin Fade with Natural Part, Mid-Skin Drop Fade with Hard Part, Contemporary Drop Fade to Skin, French Crop High Skin Fade, Mid-Skin Fade with Side Part, Gentleman's Cut with High Skin Fade, Swept Top with Skin Fade
- **Tapers & Crops:** High Taper, High Taper with Braids, Barely There Fade, Combover Taper Fade, Crop With Long Fringe and Natural Texture, Top Curls and Smooth Sides, Curly Fade, Taper Fade
- **Classic & Specialty Fades:** Fade to Flat Top, Pompadour Fade, Soft Pompadour Fade, High Bald Fade with Carved Part, Faded Undercut, Bald Fade with Ice Pick Sideburns *(male only)*, Mohawk Fade, Mullet Fade, Mid Fade, High Fade, Low Fade, Caesar Fade, Edgar Cut Fade

Browse and search all 41 styles interactively at **[hommerzz.github.io/baldfade-mcp/#styles](https://hommerzz.github.io/baldfade-mcp/#styles)** or fetch the structured JSON at **[docs/tools.json](./docs/tools.json)**.

---

## Quick Verification

### With `curl`

```bash
curl -sS -X POST https://baldfade.net/api/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### With Node.js (Schema + Live Endpoint + Docs Audit)

```bash
node scripts/verify-mcp.mjs
```

---

## Example Prompts

- *"What skin fade and drop fade haircuts can I preview on BaldFade?"*
- *"Show me BaldFade's bald and buzz cut styles available for women with links."*
- *"How does BaldFade's Norwood Hairline Self-Check work, and is it a medical diagnosis?"*
- *"Compare BaldFade's taper fade styles and link me to each preview page."*

---

## Scope, Pricing & Privacy Boundaries

- **MCP Server:** 100% free, read-only, and stateless. It receives only the tool name and its text arguments (`gender`, `slug`, `query`, `tag`, `limit`) — it **never** accepts photos, generates images, or processes payments.
- **Web Previews on [baldfade.net](https://baldfade.net):**
  - **Single HD image:** `$4.99 USD` per image, no account needed.
  - **Credit packs (sign-in required):** 3 credits `$9.99`, 5 credits `$14.99`, 10 credits `$24.99` (from `$2.50/image`, valid 365 days; soonest-expiring credits used first). Tax may apply depending on country.
  - **Input review & refunds:** Photos that fail input review are not charged. Failed paid generations retry once automatically; if generation still fails, a refund request is submitted automatically (processed within 5 business days). Credit failures return the credit automatically.
  - **Retention & license:** Approved photos and results stay available for 30 days (personal use only); unused uploads are cleaned up after 24 hours.
- **Medical disclaimer:** The Norwood Hairline Self-Check (`https://baldfade.net/norwood-test`) is an illustrative browser-side geometric estimate (`is_diagnosis: false`), not a medical diagnosis.

---

## FAQ

**Does the BaldFade MCP server require an API key?**
No. Connect directly to `https://baldfade.net/api/mcp` with no credentials.

**Can AI assistants upload my portrait via MCP?**
No. Photo uploads and HD AI previews happen directly on [baldfade.net](https://baldfade.net).

**How is `server.json` validated?**
`scripts/verify-mcp.mjs` (also run automatically via GitHub Actions) validates `server.json` against the official `2025-12-11` MCP Registry schema requirements and smoke-tests live `initialize`, `tools/list` and all five tool calls.

---

## Machine-Readable & Official Links

- **Interactive Docs & Live Playground:** https://hommerzz.github.io/baldfade-mcp/
- **LLMs Guide (`llms.txt`):** https://hommerzz.github.io/baldfade-mcp/llms.txt
- **Full Reference (`llms-full.txt`):** https://hommerzz.github.io/baldfade-mcp/llms-full.txt
- **Structured Tools & Styles JSON:** https://hommerzz.github.io/baldfade-mcp/tools.json
- **MCP Server Card:** https://hommerzz.github.io/baldfade-mcp/.well-known/mcp/server-card.json
- **Official Website:** https://baldfade.net
- **Official MCP Docs:** https://baldfade.net/mcp
- **Norwood Self-Check:** https://baldfade.net/norwood-test
- **Pricing:** https://baldfade.net/pricing
- **Privacy Policy:** https://baldfade.net/privacy
- **Terms of Service:** https://baldfade.net/terms
- **Acceptable Use Policy:** https://baldfade.net/acceptable-use
- **Security Policy:** [SECURITY.md](./SECURITY.md)
- **Support:** support@baldfade.net
