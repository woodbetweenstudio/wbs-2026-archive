(() => {
  const state = {
    repos: [...window.WBS_SNAPSHOT.repos],
    articles: [...window.WBS_SNAPSHOT.articles],
    capsules: [...window.WBS_SNAPSHOT.capsules],
    category: "All",
    selectedDate: null,
    query: "",
    notes: []
  };

  try {
    state.notes = JSON.parse(localStorage.getItem("wbs_2027_notes") || "[]");
  } catch { state.notes = []; }

  const $ = (id) => document.getElementById(id);

  function allItems() {
    const repoItems = state.repos.map(r => ({
      type: "repo",
      title: r.name,
      description: r.description || "Open-source project by Wood Between Studio.",
      date: r.createdAt || r.pushedAt,
      category: r.category || "Dev Tools",
      url: r.url,
      liveUrl: r.homepage || "",
      chips: [r.language || "Multi", r.category || "Dev Tools"]
    }));
    const postItems = state.articles.map(a => ({
      type: "post",
      title: a.title,
      description: a.description || "Published on DEV.to.",
      date: a.publishedAt,
      category: "Writing (DEV)",
      url: a.url,
      liveUrl: "",
      chips: [...(a.tags || []).slice(0, 3).map(t => "#" + t), (a.readingTime || 3) + " min read"]
    }));
    return [...repoItems, ...postItems].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  }

  function renderStats() {
    const items = allItems();
    const langs = new Set(state.repos.map(r => r.language).filter(Boolean));
    const days = new Set(items.map(i => i.date).filter(Boolean));
    const stats = [
      { val: state.repos.length, label: "Original Public Repos" },
      { val: state.articles.length, label: "DEV.to Articles" },
      { val: langs.size, label: "Languages Used" },
      { val: days.size, label: "Active Shipping Days" }
    ];
    $("stats-grid").innerHTML = stats.map(s =>
      `<div class="stat-card"><div class="stat-val">${s.val}</div><div class="stat-label">${s.label}</div></div>`
    ).join("");
  }

  function renderChart() {
    const byDate = new Map();
    for (const item of allItems()) {
      if (!item.date) continue;
      if (!byDate.has(item.date)) byDate.set(item.date, { date: item.date, repo: 0, post: 0 });
      byDate.get(item.date)[item.type]++;
    }
    const rows = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    const maxVal = Math.max(1, ...rows.map(r => r.repo + r.post));
    const w = Math.max(640, rows.length * 46 + 40);
    const h = 175;
    const chartH = 115;
    const barW = 24;

    const bars = rows.map((r, idx) => {
      const x = 24 + idx * 46;
      const repoH = (r.repo / maxVal) * chartH;
      const postH = (r.post / maxVal) * chartH;
      const repoY = 20 + (chartH - repoH);
      const postY = repoY - postH;
      const label = r.date.slice(5);
      const active = state.selectedDate === r.date ? "active" : "";
      return `<g class="bar-group ${active}" data-date="${r.date}" tabindex="0" role="button" aria-label="${r.date}: ${r.repo} repos, ${r.post} posts">
        <rect class="hit" x="${x - 8}" y="10" width="40" height="145" rx="6" fill="transparent" />
        ${r.repo ? `<rect x="${x}" y="${repoY}" width="${barW}" height="${repoH}" rx="4" fill="#f5b952" />` : ""}
        ${r.post ? `<rect x="${x}" y="${postY}" width="${barW}" height="${postH}" rx="4" fill="#57c7b6" />` : ""}
        <text x="${x + barW / 2}" y="152" text-anchor="middle" fill="#9aa7bd" font-size="10">${label}</text>
        <text x="${x + barW / 2}" y="${Math.max(14, postY - 4)}" text-anchor="middle" fill="#eef2f7" font-size="10" font-weight="600">${r.repo + r.post}</text>
      </g>`;
    }).join("");

    $("timeline-chart").innerHTML = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
      <line x1="16" y1="135" x2="${w - 16}" y2="135" stroke="#2c3648" stroke-width="1" />
      ${bars}
    </svg>`;

    $("timeline-chart").querySelectorAll(".bar-group").forEach(el => {
      const toggle = () => {
        const d = el.getAttribute("data-date");
        state.selectedDate = state.selectedDate === d ? null : d;
        renderChart();
        renderCards();
      };
      el.addEventListener("click", toggle);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
    });
  }

  function renderFilters() {
    const cats = ["All", "Games & Audio", "Dev Tools", "AI & Civic Apps", "Open Data & Catalogs", "Writing (DEV)"];
    $("filter-bar").innerHTML = cats.map(c =>
      `<button type="button" class="filter-pill ${state.category === c ? "active" : ""}" data-cat="${c}">${c}</button>`
    ).join("");
    $("filter-bar").querySelectorAll(".filter-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        state.category = btn.getAttribute("data-cat");
        renderFilters();
        renderCards();
      });
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }

  function renderCards() {
    const q = state.query.trim().toLowerCase();
    const filtered = allItems().filter(item => {
      if (state.category !== "All" && item.category !== state.category) return false;
      if (state.selectedDate && item.date !== state.selectedDate) return false;
      if (q) {
        const hay = [item.title, item.description, item.category, ...(item.chips || [])].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const dateNote = state.selectedDate ? ` on ${state.selectedDate}` : "";
    $("result-count").textContent = `Showing ${filtered.length} of ${allItems().length} shipped items${dateNote}`;
    $("btn-clear").hidden = !(state.category !== "All" || state.selectedDate || q);

    if (!filtered.length) {
      $("cards-grid").innerHTML = `<p class="muted">No archive items match this filter. Try clearing your search or date selection.</p>`;
      return;
    }

    $("cards-grid").innerHTML = filtered.map(item => `
      <article class="card">
        <div class="card-top">
          <span class="type-tag ${item.type}">${item.type === "repo" ? "GitHub Repo" : "DEV Post"}</span>
          <span class="card-date">${esc(item.date)}</span>
        </div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.description)}</p>
        <div class="card-meta">
          ${item.chips.map(c => `<span class="chip">${esc(c)}</span>`).join("")}
        </div>
        <div class="card-links">
          <a href="${esc(item.url)}" target="_blank" rel="noopener">${item.type === "repo" ? "View Repo →" : "Read Article →"}</a>
          ${item.liveUrl ? `<a href="${esc(item.liveUrl)}" target="_blank" rel="noopener">Live Demo →</a>` : ""}
        </div>
      </article>
    `).join("");
  }

  function renderCapsules() {
    $("capsule-grid").innerHTML = state.capsules.map(c => `
      <article class="capsule-card">
        <div class="card-top"><span class="chip">${esc(c.category)}</span><span class="card-date">${esc(c.date)}</span></div>
        <h3 style="margin-top:8px">${esc(c.title)}</h3>
        <p class="muted" style="margin-top:6px">${esc(c.summary)}</p>
        <div class="takeaway">2027 Rule: ${esc(c.takeaway)}</div>
      </article>
    `).join("");
  }

  function renderNotes() {
    $("note-list").innerHTML = state.notes.map((n, i) => `
      <li class="note-item">
        <span>${esc(n.text)} <small class="muted">(${esc(n.at)})</small></span>
        <button type="button" data-idx="${i}" aria-label="Remove note">Remove</button>
      </li>
    `).join("");
    $("note-list").querySelectorAll("button").forEach(b => {
      b.addEventListener("click", () => {
        state.notes.splice(Number(b.getAttribute("data-idx")), 1);
        try { localStorage.setItem("wbs_2027_notes", JSON.stringify(state.notes)); } catch {}
        renderNotes();
      });
    });
  }

  async function refreshLive() {
    const pill = $("data-source-pill");
    const btn = $("btn-refresh");
    btn.disabled = true;
    btn.textContent = "Fetching live data…";
    try {
      const [ghRes, devRes] = await Promise.all([
        fetch("https://api.github.com/users/woodbetweenstudio/repos?per_page=100&sort=updated"),
        fetch("https://dev.to/api/articles?username=woodbetweenstudio&per_page=50")
      ]);
      if (ghRes.ok) {
        const gh = await ghRes.json();
        const orig = gh.filter(r => !r.fork).map(r => ({
          name: r.name,
          description: r.description || "",
          url: r.html_url,
          homepage: r.homepage || "",
          language: r.language || "Multi",
          createdAt: (r.created_at || "").slice(0, 10),
          pushedAt: (r.pushed_at || "").slice(0, 10),
          category: /lantern|html5-games|godot|sfx|lamplight/.test(r.name) ? "Games & Audio"
            : /vscode|epoch-cron|decision-trail|frontispiece/.test(r.name) ? "Dev Tools"
            : /signdesk|shelfwise|ugly-sweater|porchlight/.test(r.name) ? "AI & Civic Apps"
            : "Open Data & Catalogs"
        }));
        if (orig.length) state.repos = orig;
      }
      if (devRes.ok) {
        const arts = await devRes.json();
        if (Array.isArray(arts) && arts.length) {
          state.articles = arts.map(a => ({
            title: a.title,
            url: a.url,
            publishedAt: (a.published_at || "").slice(0, 10),
            tags: a.tag_list || [],
            readingTime: a.reading_time_minutes || 3,
            description: a.description || ""
          }));
        }
      }
      pill.textContent = "Live API · Synced " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      renderStats();
      renderChart();
      renderCards();
    } catch {
      pill.textContent = "Snapshot · Offline fallback";
    } finally {
      btn.disabled = false;
      btn.textContent = "Refresh Live from GitHub & DEV";
    }
  }

  $("search-input").addEventListener("input", e => { state.query = e.target.value; renderCards(); });
  $("btn-clear").addEventListener("click", () => {
    state.category = "All"; state.selectedDate = null; state.query = "";
    $("search-input").value = "";
    renderFilters(); renderChart(); renderCards();
  });
  $("btn-refresh").addEventListener("click", refreshLive);
  $("btn-add-note").addEventListener("click", () => {
    const val = $("note-title").value.trim();
    if (!val) return;
    state.notes.unshift({ text: val, at: new Date().toISOString().slice(0, 10) });
    $("note-title").value = "";
    try { localStorage.setItem("wbs_2027_notes", JSON.stringify(state.notes)); } catch {}
    renderNotes();
  });
  $("btn-export-notes").addEventListener("click", () => {
    const lines = ["# 2027 Time-Capsule Notes", "", ...(state.notes.length ? state.notes.map(n => `- [${n.at}] ${n.text}`) : ["- (No notes sealed yet)"])];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "2027-time-capsule.md";
    a.click();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && document.activeElement !== $("search-input") && document.activeElement !== $("note-title")) {
      e.preventDefault();
      $("search-input").focus();
    }
  });

  renderStats();
  renderChart();
  renderFilters();
  renderCards();
  renderCapsules();
  renderNotes();
})();
