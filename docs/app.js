const MCP_ENDPOINT = "https://baldfade.net/api/mcp";

const CLIENT_CONFIGS = {
  "claude-code": {
    path: "Terminal command (Claude Code CLI)",
    code: `claude mcp add --transport http baldfade ${MCP_ENDPOINT}`,
    note: "Registers BaldFade as a native Streamable HTTP MCP server in Claude Code with zero authentication.",
  },
  cursor: {
    path: "~/.cursor/mcp.json or .cursor/mcp.json",
    code: JSON.stringify(
      {
        mcpServers: {
          baldfade: {
            url: MCP_ENDPOINT,
          },
        },
      },
      null,
      2
    ),
    note: "Paste into your global or project Cursor MCP config file, then reload MCP servers.",
  },
  vscode: {
    path: ".vscode/mcp.json (VS Code / GitHub Copilot)",
    code: JSON.stringify(
      {
        servers: {
          baldfade: {
            type: "http",
            url: MCP_ENDPOINT,
          },
        },
      },
      null,
      2
    ),
    note: "Works in VS Code Agent Mode with GitHub Copilot using the native Streamable HTTP transport.",
  },
  windsurf: {
    path: "~/.codeium/windsurf/mcp_config.json",
    code: JSON.stringify(
      {
        mcpServers: {
          baldfade: {
            serverUrl: MCP_ENDPOINT,
          },
        },
      },
      null,
      2
    ),
    note: "Add to Windsurf Cascade MCP configuration and refresh tools.",
  },
  "claude-desktop": {
    path: "claude_desktop_config.json (stdio bridge via mcp-remote)",
    code: JSON.stringify(
      {
        mcpServers: {
          baldfade: {
            command: "npx",
            args: ["-y", "mcp-remote", MCP_ENDPOINT],
          },
        },
      },
      null,
      2
    ),
    note: "For Claude Desktop and other stdio-only MCP clients; requires Node.js to bridge to Streamable HTTP.",
  },
  "gemini-cli": {
    path: "~/.gemini/settings.json (Gemini CLI)",
    code: JSON.stringify(
      {
        mcpServers: {
          baldfade: {
            httpUrl: MCP_ENDPOINT,
          },
        },
      },
      null,
      2
    ),
    note: "Connects Gemini CLI directly to the stateless Streamable HTTP endpoint.",
  },
  "web-connectors": {
    path: "ChatGPT / Claude.ai Custom Connector",
    code: `Name: BaldFade\nServer URL: ${MCP_ENDPOINT}\nTransport: Streamable HTTP\nAuthentication: None`,
    note: "In Claude.ai or ChatGPT connector settings, add a custom remote MCP server with no authentication.",
  },
  curl: {
    path: "Direct JSON-RPC 2.0 test via cURL",
    code: `curl -sS -X POST ${MCP_ENDPOINT} \\\n  -H 'Content-Type: application/json' \\\n  -H 'Accept: application/json, text/event-stream' \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
    note: "Verifies live server availability and returns the full list_styles and norwood_info tool schemas.",
  },
};

async function copyText(text, button, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    document.body.removeChild(area);
    button.textContent = "Copied";
  }
  window.setTimeout(() => {
    button.textContent = defaultLabel;
  }, 1600);
}

// Endpoint copy
const copyEndpointBtn = document.getElementById("copy-endpoint-btn");
if (copyEndpointBtn) {
  copyEndpointBtn.addEventListener("click", () => {
    copyText(MCP_ENDPOINT, copyEndpointBtn, "Copy endpoint");
  });
}

// Client Tabs with full keyboard support
const tabButtons = Array.from(document.querySelectorAll("#client-tablist [role='tab']"));
const tabPanel = document.getElementById("client-tabpanel");
const clientPathEl = document.getElementById("client-path");
const clientCodeEl = document.getElementById("client-code");
const clientNoteEl = document.getElementById("client-note");
const copyClientBtn = document.getElementById("copy-client-btn");
let activeClientKey = "claude-code";

function selectClientTab(key, focusTab = false) {
  const cfg = CLIENT_CONFIGS[key];
  if (!cfg) return;
  activeClientKey = key;

  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.client === key;
    btn.setAttribute("aria-selected", String(isActive));
    btn.tabIndex = isActive ? 0 : -1;
    if (isActive && focusTab) btn.focus();
    if (isActive && tabPanel) tabPanel.setAttribute("aria-labelledby", btn.id);
  });

  if (clientPathEl) clientPathEl.textContent = cfg.path;
  if (clientCodeEl) clientCodeEl.textContent = cfg.code;
  if (clientNoteEl) clientNoteEl.textContent = cfg.note;
}

tabButtons.forEach((btn, idx) => {
  btn.addEventListener("click", () => selectClientTab(btn.dataset.client));
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = tabButtons[(idx + 1) % tabButtons.length];
      selectClientTab(next.dataset.client, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = tabButtons[(idx - 1 + tabButtons.length) % tabButtons.length];
      selectClientTab(prev.dataset.client, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectClientTab(tabButtons[0].dataset.client, true);
    } else if (e.key === "End") {
      e.preventDefault();
      selectClientTab(tabButtons[tabButtons.length - 1].dataset.client, true);
    }
  });
});

if (copyClientBtn) {
  copyClientBtn.addEventListener("click", () => {
    const cfg = CLIENT_CONFIGS[activeClientKey];
    if (cfg) copyText(cfg.code, copyClientBtn, "Copy snippet");
  });
}

// Live MCP Playground
const pgMethod = document.getElementById("pg-method");
const pgGenderWrap = document.getElementById("pg-gender-wrap");
const pgGender = document.getElementById("pg-gender");
const pgRequestCode = document.getElementById("pg-request-code");
const pgResponseCode = document.getElementById("pg-response-code");
const pgStatus = document.getElementById("pg-status");
const pgRunBtn = document.getElementById("pg-run-btn");
const pgCopyCurlBtn = document.getElementById("pg-copy-curl-btn");
const pgCopyResBtn = document.getElementById("pg-copy-res-btn");

function buildRpcPayload() {
  const mode = pgMethod?.value || "tools/list";
  if (mode === "initialize") {
    return {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "baldfade-mcp-docs", version: "1.0.0" },
      },
    };
  }
  if (mode === "list_styles") {
    const gender = pgGender?.value || "";
    const args = gender ? { gender } : {};
    return {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: { name: "list_styles", arguments: args },
    };
  }
  if (mode === "norwood_info") {
    return {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: { name: "norwood_info", arguments: {} },
    };
  }
  const exampleArgs = {
    get_style_detail: { slug: "taper-fade" },
    search_guides: { query: "fade", limit: 3 },
    get_pricing: {},
  };
  if (Object.hasOwn(exampleArgs, mode)) {
    return {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: mode, arguments: exampleArgs[mode] },
    };
  }
  return {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/list",
  };
}

function updatePlaygroundPreview() {
  const mode = pgMethod?.value || "tools/list";
  if (pgGenderWrap) pgGenderWrap.hidden = mode !== "list_styles";
  if (pgRequestCode) {
    pgRequestCode.textContent = JSON.stringify(buildRpcPayload(), null, 2);
  }
}

if (pgMethod) pgMethod.addEventListener("change", updatePlaygroundPreview);
if (pgGender) pgGender.addEventListener("change", updatePlaygroundPreview);
updatePlaygroundPreview();

async function runLiveRpc() {
  if (!pgRunBtn || !pgResponseCode || !pgStatus) return;
  const payload = buildRpcPayload();
  pgRunBtn.disabled = true;
  pgRunBtn.textContent = "Running...";
  pgStatus.textContent = "Requesting...";
  pgStatus.removeAttribute("data-state");

  const start = performance.now();
  try {
    const res = await fetch(MCP_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify(payload),
    });
    const elapsed = Math.round(performance.now() - start);
    const text = await res.text();
    let formatted = text;
    try {
      formatted = JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      // Keep raw response if non-JSON (e.g. SSE stream)
    }

    pgStatus.textContent = `HTTP ${res.status} · ${elapsed} ms`;
    pgStatus.dataset.state = res.ok ? "ok" : "error";
    pgResponseCode.textContent = formatted;
  } catch (err) {
    pgStatus.textContent = "Network error";
    pgStatus.dataset.state = "error";
    pgResponseCode.textContent = `Could not reach ${MCP_ENDPOINT}: ${err?.message || "Unknown error"}`;
  } finally {
    pgRunBtn.disabled = false;
    pgRunBtn.textContent = "Run live request";
  }
}

if (pgRunBtn) pgRunBtn.addEventListener("click", runLiveRpc);

if (pgCopyCurlBtn) {
  pgCopyCurlBtn.addEventListener("click", () => {
    const body = JSON.stringify(buildRpcPayload());
    const cmd = `curl -sS -X POST ${MCP_ENDPOINT} \\\n  -H 'Content-Type: application/json' \\\n  -H 'Accept: application/json, text/event-stream' \\\n  -d '${body}'`;
    copyText(cmd, pgCopyCurlBtn, "Copy cURL");
  });
}

if (pgCopyResBtn) {
  pgCopyResBtn.addEventListener("click", () => {
    copyText(pgResponseCode?.textContent || "", pgCopyResBtn, "Copy JSON");
  });
}

// 41-Style Explorer
const stylesGrid = document.getElementById("styles-grid");
const stylesCount = document.getElementById("styles-count");
const styleSearch = document.getElementById("style-search");
const genderChips = Array.from(document.querySelectorAll("[data-gender]"));
const catChips = Array.from(document.querySelectorAll("[data-cat]"));

let allStyles = [];
let selectedGender = "all";
let selectedCat = "all";
let searchQuery = "";

function renderStyles() {
  if (!stylesGrid || !stylesCount) return;
  const q = searchQuery.trim().toLowerCase();
  const filtered = allStyles.filter((item) => {
    const genderOk = selectedGender === "all" || item.genders.includes(selectedGender);
    const catOk = selectedCat === "all" || item.category === selectedCat;
    const textOk =
      !q || item.name.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
    return genderOk && catOk && textOk;
  });

  stylesCount.textContent = `Showing ${filtered.length} of ${allStyles.length} verified BaldFade styles`;

  if (filtered.length === 0) {
    stylesGrid.innerHTML = `<p class="section-desc">No styles match "${q.replace(/[<>&"]/g, "")}". Try clearing filters or searching for "fade", "bald", or "taper".</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtered.forEach((style) => {
    const card = document.createElement("a");
    card.className = "style-card";
    card.href = style.page_url;
    card.target = "_blank";
    card.rel = "noopener";

    const top = document.createElement("div");
    const nameEl = document.createElement("div");
    nameEl.className = "style-name";
    nameEl.textContent = style.name;

    const slugEl = document.createElement("div");
    slugEl.className = "style-slug";
    slugEl.textContent = style.slug;

    top.appendChild(nameEl);
    top.appendChild(slugEl);

    const foot = document.createElement("div");
    foot.className = "style-foot";

    const badges = document.createElement("div");
    badges.className = "badges";
    style.genders.forEach((g) => {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = g;
      badges.appendChild(b);
    });

    const cta = document.createElement("span");
    cta.className = "style-cta";
    cta.textContent = "Preview ->";

    foot.appendChild(badges);
    foot.appendChild(cta);

    card.appendChild(top);
    card.appendChild(foot);
    fragment.appendChild(card);
  });

  stylesGrid.innerHTML = "";
  stylesGrid.appendChild(fragment);
}

genderChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    selectedGender = chip.dataset.gender || "all";
    genderChips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    renderStyles();
  });
});

catChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    selectedCat = chip.dataset.cat || "all";
    catChips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    renderStyles();
  });
});

if (styleSearch) {
  styleSearch.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    renderStyles();
  });
}

async function loadStyles() {
  try {
    const res = await fetch("./tools.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allStyles = Array.isArray(data.styles) ? data.styles : [];
    renderStyles();
  } catch {
    if (stylesCount) {
      stylesCount.textContent = "Unable to load local style catalog. View all styles at baldfade.net/styles.";
    }
  }
}

loadStyles();
