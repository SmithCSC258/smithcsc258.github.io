(() => {
  "use strict";

  const plot = document.getElementById("benchmark-plot");
  const selector = document.getElementById("benchmark-k");
  const charts = Array.from(plot.querySelectorAll("[data-metric]"), panel => {
    const canvas = panel.querySelector("canvas");
    return {
      panel, canvas, context: canvas.getContext("2d"), legend: panel.querySelector("ul"),
      tooltip: panel.querySelector(".benchmark-chart-tooltip"), segments: []
    };
  });
  if (charts.some(chart => !chart.context)) return;

  const colors = [
    "#005ea2", "#a43a00", "#6f42a5", "#12705a",
    "#b32152", "#6f6100", "#007c91", "#783c20",
    "#4b7621", "#ad4d84", "#34459b", "#272733"
  ];
  const formatter = new Intl.NumberFormat("en", {notation: "compact"});
  const number = text => Number(text.replace(/,/g, "").trim());
  const canPlot = value => Number.isFinite(value) && value > 0;

  // Read the server export directly so the tables and chart share their source.
  const tables = Array.from(document.querySelectorAll(".csc258-benchmark-results table"))
    .filter(table => table.caption && table.tHead && table.tBodies.length)
    .map(table => ({
      title: table.caption.textContent.trim(),
      reads: Array.from(table.tHead.rows[0].cells).slice(1)
        .map(cell => number(cell.textContent.replace(/\s+reads?\s*$/i, ""))),
      rows: Array.from(table.tBodies[0].rows, row => ({
        name: row.cells[0].textContent.trim(),
        values: Array.from(row.cells).slice(1).map(cell => number(cell.textContent))
      }))
    }))
    .filter(table => table.reads.length && table.reads.every(reads => reads > 0));
  const byK = new Map();
  for (const table of tables) {
    const match = table.title.match(/^(.+?)\s*[—–-]\s*k\s*=\s*(\d+)$/i);
    if (!match) continue;
    const [, caption, k] = match;
    const metric = caption === "Peak memory (MiB)" ? "Peak RSS (MiB)" : caption;
    if (!charts.some(chart => chart.panel.dataset.metric === metric)) continue;
    if (!byK.has(k)) byK.set(k, new Map());
    byK.get(k).set(metric, {...table, rows: table.rows.filter(row => row.values.some(canPlot))});
  }
  if (!byK.size) return;
  for (const k of byK.keys()) selector.add(new Option(k, k));

  const names = new Set(tables.flatMap(table => table.rows.map(row => row.name)));
  const seriesColors = new Map(Array.from(names, (name, index) => [
    name, colors[index % colors.length]
  ]));

  function draw({canvas, context, segments, tooltip}, {title, reads, rows}) {
    segments.length = 0;
    tooltip.hidden = true;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 100 || height < 100) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.scale(pixelRatio, pixelRatio);
    context.font = "12px system-ui, sans-serif";
    const foreground = getComputedStyle(plot).color;
    canvas.setAttribute("aria-label", title + " by read count. Exact values are in the tables below.");

    const values = rows.flatMap(row => row.values).filter(canPlot);
    if (!values.length) {
      context.fillStyle = foreground;
      context.fillText("No successful measurements for this configuration.", 10, 22);
      return;
    }

    const left = 52;
    const right = width - 22;
    const top = 15;
    const bottom = height - 50;
    const firstPower = Math.floor(Math.log10(Math.min(...values)));
    const lastPower = Math.max(firstPower + 1, Math.ceil(Math.log10(Math.max(...values))));
    const minRead = Math.log10(Math.min(...reads));
    const maxRead = Math.log10(Math.max(...reads));
    const x = count => minRead === maxRead ? (left + right) / 2 :
      left + (Math.log10(count) - minRead) / (maxRead - minRead) * (right - left);
    const y = value => bottom - (Math.log10(value) - firstPower) / (lastPower - firstPower) * (bottom - top);

    context.fillStyle = foreground;
    context.strokeStyle = foreground;
    context.textAlign = "right";
    context.textBaseline = "middle";
    for (let power = firstPower; power <= lastPower; power += 1) {
      const value = 10 ** power;
      const rowY = y(value);
      context.globalAlpha = 0.22;
      context.beginPath();
      context.moveTo(left, rowY);
      context.lineTo(right, rowY);
      context.stroke();
      context.globalAlpha = 1;
      context.fillText(formatter.format(value), left - 8, rowY);
    }
    context.textAlign = "center";
    const labelSpacing = Math.max(1, Math.ceil(reads.length / Math.max(1, Math.floor((right - left) / 42))));
    reads.forEach((count, index) => {
      if (index % labelSpacing === 0 || index === reads.length - 1) {
        context.fillText(formatter.format(count), x(count), bottom + 15);
      }
    });
    context.fillText("Number of reads", (left + right) / 2, bottom + 34);

    for (const row of rows) {
      const color = seriesColors.get(row.name);
      context.strokeStyle = context.fillStyle = color;
      context.lineWidth = 2;
      context.beginPath();
      let previous = null;
      const points = reads.map((count, position) => {
        const value = row.values[position];
        return canPlot(value) ? {x: x(count), y: y(value)} : null;
      });
      for (const point of points) {
        if (point) {
          if (previous) context.lineTo(point.x, point.y);
          else context.moveTo(point.x, point.y);
          segments.push({name: row.name, start: previous ?? point, end: point});
        }
        previous = point;
      }
      context.stroke();
      for (const point of points) {
        if (!point) continue;
        context.beginPath();
        context.arc(point.x, point.y, 3.5, 0, 2 * Math.PI);
        context.fill();
      }
    }
  }

  function showTooltip(event, {canvas, segments, tooltip}) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    let nearestDistance = 8;
    let names = new Set();
    for (const {name, start, end} of segments) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy;
      const projection = lengthSquared ? ((x - start.x) * dx + (y - start.y) * dy) / lengthSquared : 0;
      const fraction = Math.max(0, Math.min(1, projection));
      const distance = Math.hypot(x - start.x - fraction * dx, y - start.y - fraction * dy);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        names = new Set([name]);
      } else if (distance === nearestDistance && names.size) {
        names.add(name);
      }
    }
    tooltip.hidden = !names.size;
    if (tooltip.hidden) return;
    tooltip.textContent = [...names].join(" / ");
    tooltip.style.left = Math.max(0, Math.min(x + 10, bounds.width - tooltip.offsetWidth)) + "px";
    tooltip.style.top = Math.max(0, y - tooltip.offsetHeight - 8) + "px";
  }

  function updateLegend(legend, rows) {
    legend.replaceChildren(...rows.map(row => {
      const item = document.createElement("li");
      const marker = document.createElement("span");
      marker.textContent = "● ";
      marker.style.color = seriesColors.get(row.name);
      marker.setAttribute("aria-hidden", "true");
      item.append(marker, row.name);
      return item;
    }));
  }

  function selectedTable(chart) {
    return byK.get(selector.value).get(chart.panel.dataset.metric);
  }

  function update() {
    for (const chart of charts) {
      const table = selectedTable(chart);
      chart.panel.hidden = !table;
      if (!table) continue;
      updateLegend(chart.legend, table.rows);
      draw(chart, table);
    }
  }

  plot.hidden = false;
  selector.addEventListener("change", update);
  const observer = new ResizeObserver(() => {
    for (const chart of charts) {
      const table = selectedTable(chart);
      if (table) draw(chart, table);
    }
  });
  for (const chart of charts) {
    observer.observe(chart.canvas);
    chart.canvas.addEventListener("pointermove", event => showTooltip(event, chart));
    chart.canvas.addEventListener("pointerleave", () => { chart.tooltip.hidden = true; });
  }
  update();
})();
