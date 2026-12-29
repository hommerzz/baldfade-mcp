#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

const ROOT = process.cwd();
const ENDPOINT = "https://baldfade.net/api/mcp";
const SKIP_LIVE = process.argv.includes("--offline");

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), "utf8"));
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

async function rpc(method, params) {
  const body = params !== undefined
    ? { jsonrpc: "2.0", id: 1, method, params }
    : { jsonrpc: "2.0", id: 1, method };
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(body),
  });
  assert.equal(res.status, 200, `Expected HTTP 200 for ${method}, got ${res.status}`);
  return res.json();
}

async function main() {
  console.log("1. Validating server.json & docs/server.json...");
  const server = readJson("server.json");
  const docsServer = readJson("docs/server.json");
  assert.deepEqual(server, docsServer, "docs/server.json must match root server.json");
  assert.equal(server.$schema, "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json");
  assert.equal(server.name, "net.baldfade/baldfade");
  assert.ok(server.description.length >= 1 && server.description.length <= 100, `description must be 1..100 chars, got ${server.description.length}`);
  assert.equal(server.version, "1.0.0");
  assert.equal(server.websiteUrl, "https://baldfade.net/mcp");
  assert.equal(server.repository?.source, "github");
  assert.equal(server.repository?.url, "https://github.com/hommerzz/baldfade-mcp");
  assert.ok(Array.isArray(server.icons) && server.icons.length >= 1, "icons array must contain at least 1 icon");
  assert.ok(server.icons[0].src.startsWith("https://"), "icon src must be HTTPS");
  assert.equal(server.remotes?.[0]?.type, "streamable-http");
  assert.equal(server.remotes?.[0]?.url, ENDPOINT);

  console.log("2. Validating GEO & SEO artifacts...");
  const toolsCatalog = readJson("docs/tools.json");
  assert.equal(toolsCatalog.styles.length, 41, "Expected 41 styles in docs/tools.json");
  assert.equal(toolsCatalog.counts.maleStyles, 41);
  assert.equal(toolsCatalog.counts.femaleStyles, 40);

  const serverCard = readJson("docs/.well-known/mcp/server-card.json");
  assert.equal(serverCard.transport.endpoint, ENDPOINT);
  assert.equal(serverCard.transport.authentication, "none");

  const html = readText("docs/index.html");
  assert.ok(html.includes('<link rel="canonical" href="https://hommerzz.github.io/baldfade-mcp/"'), "Missing canonical link");
  assert.ok(html.includes('property="og:image"'), "Missing Open Graph image");
  assert.ok(html.includes('name="twitter:card"'), "Missing Twitter Card");
  assert.ok(html.includes('type="application/ld+json"'), "Missing JSON-LD script");
  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLdMatch, "Failed to extract JSON-LD block");
  const jsonLd = JSON.parse(jsonLdMatch[1]);
  assert.ok(Array.isArray(jsonLd["@graph"]) && jsonLd["@graph"].length >= 4, "JSON-LD @graph must include at least 4 entities");

  const h1Matches = html.match(/<h1[\s>]/g) || [];
  assert.equal(h1Matches.length, 1, `Expected exactly 1 <h1>, found ${h1Matches.length}`);

  const robots = readText("docs/robots.txt");
  assert.ok(robots.includes("Sitemap: https://hommerzz.github.io/baldfade-mcp/sitemap.xml"), "Missing sitemap in robots.txt");

  const sitemap = readText("docs/sitemap.xml");
  assert.ok(sitemap.includes("<loc>https://hommerzz.github.io/baldfade-mcp/</loc>"), "Missing homepage in sitemap.xml");
  assert.ok(sitemap.includes("<loc>https://hommerzz.github.io/baldfade-mcp/llms.txt</loc>"), "Missing llms.txt in sitemap.xml");

  const rootLlms = readText("llms.txt");
  const docsLlms = readText("docs/llms.txt");
  assert.equal(rootLlms, docsLlms, "Root llms.txt must stay in sync with docs/llms.txt");

  for (const ex of ["cursor-mcp.json", "vscode-mcp.json", "claude-desktop.json", "gemini-cli.json"]) {
    const parsed = readJson(`examples/${ex}`);
    assert.ok(parsed && typeof parsed === "object", `examples/${ex} must be valid JSON`);
  }

  if (SKIP_LIVE) {
    console.log("3. Skipping live endpoint checks (--offline).");
    console.log("ALL OFFLINE CHECKS PASSED.");
    return;
  }

  console.log("3. Running live Streamable HTTP MCP checks against", ENDPOINT, "...");
  const initRes = await rpc("initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "baldfade-mcp-verifier", version: "1.0.0" },
  });
  assert.equal(initRes.result?.serverInfo?.name, "baldfade");

  const listRes = await rpc("tools/list");
  const toolNames = (listRes.result?.tools || []).map((t) => t.name).sort();
  const documented = toolsCatalog.tools.map((t) => t.name).sort();
  assert.deepEqual(toolNames, documented, "Live tools drifted from docs/tools.json; update the docs");
  assert.deepEqual(serverCard.tools.map((t) => t.name).sort(), documented, "server-card.json tools must match docs/tools.json");
  for (const file of ["README.md", "llms.txt", "docs/llms-full.txt", "docs/index.html"]) {
    const text = readText(file);
    for (const name of documented) assert.ok(text.includes(name), `${file} does not mention ${name}`);
  }

  const stylesAll = await rpc("tools/call", { name: "list_styles", arguments: {} });
  const liveStyles = stylesAll.result?.structuredContent?.styles || [];
  assert.equal(liveStyles.length, toolsCatalog.styles.length, "Live style count drifted from docs/tools.json");

  const stylesFemale = await rpc("tools/call", { name: "list_styles", arguments: { gender: "female" } });
  assert.equal(stylesFemale.result?.structuredContent?.styles?.length, toolsCatalog.counts.femaleStyles);

  const detail = await rpc("tools/call", { name: "get_style_detail", arguments: { slug: "taper-fade" } });
  assert.equal(detail.result?.structuredContent?.slug, "taper-fade");
  assert.equal(detail.result?.structuredContent?.page_url, "https://baldfade.net/styles/taper-fade");

  const guides = await rpc("tools/call", { name: "search_guides", arguments: { query: "fade", limit: 2 } });
  const guideList = guides.result?.structuredContent?.guides || [];
  assert.equal(guideList.length, 2);
  assert.ok(guideList.every((g) => g.url.startsWith("https://baldfade.net/blog/")));

  const norwood = await rpc("tools/call", { name: "norwood_info", arguments: {} });
  assert.equal(norwood.result?.structuredContent?.is_diagnosis, false);
  assert.equal(norwood.result?.structuredContent?.url, "https://baldfade.net/norwood-test");

  const pricing = await rpc("tools/call", { name: "get_pricing", arguments: {} });
  assert.equal(pricing.result?.structuredContent?.single_image_usd, 4.99);
  assert.equal(pricing.result?.structuredContent?.url, "https://baldfade.net/pricing");

  console.log(`ALL CHECKS PASSED (${liveStyles.length} live styles verified, JSON-LD valid, server.json valid).`);
}

main().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
