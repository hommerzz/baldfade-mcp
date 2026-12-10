# Security Policy

## Scope & Data Boundaries

The BaldFade MCP server (`https://baldfade.net/api/mcp`, Registry ID `net.baldfade/baldfade`) is a **read-only, stateless** Streamable HTTP endpoint:

- **No authentication or credentials:** The server does not accept API keys, tokens, or user accounts.
- **No photo uploads:** The MCP server never receives portrait images, generates AI outputs, or handles payments. It only processes the tool name (`list_styles` or `norwood_info`) and optional `gender` (`male` / `female`) argument.
- **Tool annotations:** Both tools declare `readOnlyHint: true` and `openWorldHint: false`.

## Reporting a Vulnerability

If you discover a security or privacy issue in the BaldFade MCP endpoint (`https://baldfade.net/api/mcp`), the listing manifest (`server.json`), or the interactive documentation site:

1. **Do not** open a public issue with exploit details.
2. Email **support@baldfade.net** with the subject `Security Report: BaldFade MCP` and include reproduction steps and impact.
3. We aim to acknowledge reports within 2 business days.

For privacy, data retention, and acceptable use policies for the main BaldFade web application, see:
- Privacy Policy: https://baldfade.net/privacy
- Terms of Service: https://baldfade.net/terms
- Acceptable Use Policy: https://baldfade.net/acceptable-use
