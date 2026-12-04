(() => {
  "use strict";
  const root = document.getElementById("leaderboard");
  const state = document.getElementById("leaderboard-state");
  const sample = document.getElementById("leaderboard-sample");
  const collection = document.getElementById("leaderboard-collection");
  const controls = document.getElementById("leaderboard-controls");
  const selector = document.getElementById("leaderboard-group");
  const details = document.getElementById("leaderboard-details");
  const results = document.getElementById("leaderboard-results");
  const caption = document.getElementById("leaderboard-caption");
  const entries = document.getElementById("leaderboard-entries");
  const retry = document.getElementById("leaderboard-retry");
  const performanceWorkloads = ["random", "repetitive", "periodic"];
  let groups = [];

  function validate(payload) {
    if (!payload || payload.schema_version !== 1 || !Array.isArray(payload.groups)) {
      throw new Error("Unsupported leaderboard format.");
    }
    for (const group of payload.groups) {
      if (!group || typeof group.comparison_id !== "string" || !group.host ||
          !group.config || !Array.isArray(group.entries)) {
        throw new Error("Invalid comparison group.");
      }
      for (const entry of group.entries) {
        if (!entry || typeof entry.participant !== "string" ||
            !(entry.rank === null || (Number.isInteger(entry.rank) && entry.rank > 0)) ||
            !Number.isInteger(entry.passed) || entry.passed < 0 ||
            !Number.isInteger(entry.required) || entry.required < 0) {
          throw new Error("Invalid leaderboard entry.");
        }
        for (const metric of ["wall_score_seconds", "cpu_score_seconds", "peak_rss_bytes"]) {
          if (entry[metric] != null &&
              (typeof entry[metric] !== "number" || !Number.isFinite(entry[metric]) || entry[metric] < 0)) {
            throw new Error("Invalid measurement.");
          }
        }
      }
    }
  }

  function metric(value, divisor = 1) {
    return value == null ? "—" : (value / divisor).toLocaleString(undefined, {
      minimumFractionDigits: 3, maximumFractionDigits: 3
    });
  }

  function commitLink(entry) {
    // The current exporter supplies only git_commit. Instructors may optionally
    // enrich an entry with repository_url without changing the benchmark harness.
    if (typeof entry.repository_url !== "string" ||
        typeof entry.git_commit !== "string" || !/^[a-f0-9]{7,40}$/i.test(entry.git_commit)) return null;
    try {
      const url = new URL(entry.repository_url);
      if (url.protocol !== "https:" || url.hostname !== "github.com" || url.username || url.password || url.port) return null;
      const path = url.pathname.replace(/\/$/, "").replace(/\.git$/, "");
      if (!/^\/[\w.-]+\/[\w.-]+$/.test(path)) return null;
      return `https://github.com${path}/commit/${entry.git_commit}`;
    } catch {
      return null;
    }
  }

  function cell(row, text) {
    const td = document.createElement("td");
    td.textContent = text;
    row.append(td);
    return td;
  }

  function showGroup() {
    const group = groups[Number(selector.value)];
    entries.replaceChildren();
    details.textContent = JSON.stringify({
      comparison_id: group.comparison_id, suite_id: group.suite_id,
      host: group.host, config: group.config, source: group.source,
      retained_from_previous_collection: group.stale === true
    }, null, 2);
    caption.textContent = selector.selectedOptions[0].textContent;
    results.hidden = group.entries.length === 0;
    state.textContent = group.entries.length ? "" : "No results in this comparison group yet.";
    // Preserve both the exporter's ranks and its entry order, including ties.
    for (const entry of group.entries) {
      const row = document.createElement("tr");
      cell(row, entry.rank === null ? "Unranked" : String(entry.rank));
      cell(row, entry.participant);
      const passed = entry.status ? entry.status === "eligible" : entry.eligible === true;
      const status = passed ? "Passed" : "Incomplete or failed";
      cell(row, `${entry.passed} / ${entry.required} — ${status}`);
      cell(row, metric(entry.wall_score_seconds));
      cell(row, metric(entry.cpu_score_seconds));
      cell(row, metric(entry.peak_rss_bytes, 1024 * 1024));
      const commit = cell(row, typeof entry.git_commit === "string" && entry.git_commit ? entry.git_commit : "—");
      const href = commitLink(entry);
      if (href) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = entry.git_commit;
        commit.replaceChildren(link);
      }
      entries.append(row);
    }
  }

  async function load() {
    state.textContent = "Loading leaderboard…";
    retry.hidden = controls.hidden = results.hidden = sample.hidden = collection.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(root.dataset.source, {cache: "no-store", signal: controller.signal});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      validate(payload);
      groups = payload.groups;
      sample.hidden = payload.sample_data !== true;
      const failures = Array.isArray(payload.collection_errors) ? payload.collection_errors : [];
      collection.hidden = failures.length === 0;
      collection.textContent = failures.length
        ? "Some sources could not be refreshed. Previous results are retained where available. Affected participants: " + failures.join(", ")
        : "";
      selector.replaceChildren();
      if (!groups.length) {
        state.textContent = "No benchmark results have been published yet.";
        return;
      }
      groups.forEach((group, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        const {cases, repeats, timeout} = group.config;
        const lengths = [...new Set((cases ?? [])
          .filter(workload => performanceWorkloads.includes(workload.name))
          .map(workload => workload.length)
          .filter(Number.isInteger))];
        option.textContent = [
          group.source?.participant,
          group.host.machine_id || "Machine unspecified",
          lengths.length && `${lengths.map(length => length.toLocaleString()).join(" / ")} bases`,
          Number.isInteger(repeats) && `${repeats} ${repeats === 1 ? "repeat" : "repeats"}`,
          Number.isFinite(timeout) && `${timeout.toLocaleString()} s timeout`,
          group.stale && "Previous results"
        ].filter(Boolean).join(" · ");
        selector.append(option);
      });
      controls.hidden = false;
      const defaultIndex = groups.findIndex(({host, config}) =>
        host.machine_id === "instructor-mac" && config.repeats === 3 && config.timeout === 900 &&
        performanceWorkloads.every(name =>
          config.cases?.some(workload => workload.name === name && workload.length === 100000)
        )
      );
      selector.value = String(Math.max(0, defaultIndex));
      showGroup();
    } catch {
      state.textContent = "Unable to load the leaderboard. Please try again or check back later.";
      retry.hidden = false;
    } finally {
      clearTimeout(timeout);
    }
  }
  selector.addEventListener("change", showGroup);
  retry.addEventListener("click", load);
  load();
})();
