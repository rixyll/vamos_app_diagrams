function drawDiagram(config, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "diagram-wrapper";

  // Create Header Diagram Title
  const title = document.createElement("div");
  title.className = "diagram-header";
  title.innerText = config.title;
  wrapper.appendChild(title);

  // Main interactive area coordinate map
  const area = document.createElement("div");
  area.className = "diagram-area";

  const numCols = config.columns.length;
  // Calculate percentage landmarks: e.g. [0%, 33.33%, 66.67%, 100%]
  function getPct(actor) {
    const index = config.columns.indexOf(actor);
    return (index / (numCols - 1)) * 100;
  }

  // Create background lines
  const bg = document.createElement("div");
  bg.className = "lifelines-bg";
  config.columns.forEach((colName) => {
    const line = document.createElement("div");
    line.className = "lifeline-line";
    line.style.left = `${getPct(colName)}%`;
    bg.appendChild(line);
  });
  area.appendChild(bg);

  // Create Lifeline text headers
  const headerRow = document.createElement("div");
  headerRow.className = "lifeline-header-row";
  config.columns.forEach((colName) => {
    const header = document.createElement("div");
    header.className = "lifeline-header";
    header.style.left = `${getPct(colName)}%`;
    header.innerText = colName;
    headerRow.appendChild(header);
  });
  area.appendChild(headerRow);

  const eventsContainer = document.createElement("div");
  eventsContainer.className = "events-container";

  // Pixel width reserved for an arrowhead triangle. The connecting line is
  // shortened by this amount on whichever end gets a head, and the head is
  // offset into that exact gap (see CSS) so the rectangle never overlaps
  // the triangle and can't poke through its anti-aliased tip.
  const ARROW_HEAD = 8;

  // Extra vertical room (in addition to the normal row gap) reserved
  // before/after a scenario's rows so the decorative box + label have
  // space to sit without overlapping neighboring rows.
  const SCENARIO_TOP_GAP = 50;
  const SCENARIO_BOTTOM_GAP = 20;

  function renderEvent(item, parentNode) {
    const row = document.createElement("div");
    row.className = "event-row";
    row.setAttribute("data-event-type", item.type);

    if (item.type === "message") {
      const fromPct = getPct(item.from);
      const toPct = getPct(item.to);
      const minPct = Math.min(fromPct, toPct);
      const widthPct = Math.abs(toPct - fromPct);
      const isLtr = fromPct < toPct;

      // Line arrow
      const arrow = document.createElement("div");
      arrow.className = `message-arrow ${isLtr ? "arrow-ltr" : "arrow-rtl"} ${item.isDouble ? "arrow-double" : ""}`.trim();

      if (item.isDouble) {
        // Shortened on both ends, a head sits in each gap
        arrow.style.left = `calc(${minPct}% + ${ARROW_HEAD}px)`;
        arrow.style.width = `calc(${widthPct}% - ${ARROW_HEAD * 2}px)`;
      } else if (isLtr) {
        // Shortened on the right end only, head sits in that gap
        arrow.style.left = `${minPct}%`;
        arrow.style.width = `calc(${widthPct}% - ${ARROW_HEAD}px)`;
      } else {
        // Shortened on the left end only, head sits in that gap
        arrow.style.left = `calc(${minPct}% + ${ARROW_HEAD}px)`;
        arrow.style.width = `calc(${widthPct}% - ${ARROW_HEAD}px)`;
      }
      row.appendChild(arrow);

      // Content Box positioned perfectly inside the arrow boundaries
      const content = document.createElement("div");
      content.className = "event-content-box";
      content.style.left = `${(fromPct + toPct) / 2}%`;

      if (item.title) {
        const titleEl = document.createElement("div");
        titleEl.className = "event-title";
        titleEl.innerText = item.title;
        content.appendChild(titleEl);
      }

      if (item.elements && item.elements.length > 0) {
        const stack = document.createElement("div");
        stack.className = "row-element-stack";
        item.elements.forEach((ele) => {
          const detail = document.createElement("div");
          detail.className = "row-element";

          if (ele.type === "image" || ele.type === "gif") {
            const img = document.createElement("img");
            img.src = ele.src;
            img.alt = "visual";
            detail.appendChild(img);
          } else {
            const text = document.createElement("span");
            text.innerText = ele.value;
            detail.appendChild(text);
          }

          if (ele.buttons && ele.buttons.length > 0) {
            const btns = document.createElement("div");
            btns.className = "element-buttons";
            ele.buttons.forEach((btn) => {
              const a = document.createElement("a");
              a.className = "element-btn";
              a.href = btn.url;
              a.target = "_blank";
              a.innerText = btn.text;
              btns.appendChild(a);
            });
            detail.appendChild(btns);
          }

          stack.appendChild(detail);
        });
        content.appendChild(stack);
      }
      // Attach image load listeners to trigger dynamic reflows
      content.querySelectorAll("img").forEach((img) => {
        img.addEventListener("load", relayout);
      });
      row.appendChild(content);
      row.style.height = `${85 + (item.elements ? item.elements.length * 56 : 0)}px`;
    } else if (item.type === "annotation") {
      const colPct = getPct(item.column);
      const pill = document.createElement("div");
      pill.className = "annotation-pill";
      pill.innerText = item.text;
      pill.style.left = `${colPct}%`;
      row.appendChild(pill);
      row.style.height = "60px";
    }

    parentNode.appendChild(row);
    return row;
  }

  // Scenarios are NOT a DOM parent of their rows. Their rows are rendered
  // as plain siblings directly into eventsContainer, in flow, so they use
  // exactly the same percentage coordinate space as every other row (this
  // is what keeps arrows aligned with the lifelines whether or not they're
  // inside a scenario). We just remember each scenario's first/last row so
  // a purely decorative box can be drawn around them afterward, and we add
  // a little extra margin around those rows to make room for that box.
  const scenarios = [];

  config.flow.forEach((flowItem) => {
    if (flowItem.type === "scenario") {
      const subRows = flowItem.flow.map((subItem) =>
        renderEvent(subItem, eventsContainer),
      );
      if (subRows.length > 0) {
        subRows[0].style.marginTop = `${SCENARIO_TOP_GAP}px`;
        subRows[subRows.length - 1].style.marginBottom = `${SCENARIO_BOTTOM_GAP}px`;
        scenarios.push({
          name: flowItem.name,
          firstRow: subRows[0],
          lastRow: subRows[subRows.length - 1],
        });
      }
    } else {
      renderEvent(flowItem, eventsContainer);
    }
  });

  // Build the decorative scenario boxes in their own non-flow layer. They
  // get their real top/height only once everything is in the live DOM
  // (see positionScenarioBoxes), but they're created here.
  const scenarioLayer = document.createElement("div");
  scenarioLayer.className = "scenario-layer";
  scenarios.forEach((s) => {
    const box = document.createElement("div");
    box.className = "scenario-box";

    const label = document.createElement("div");
    label.className = "scenario-label";
    label.innerText = s.name;
    box.appendChild(label);

    scenarioLayer.appendChild(box);
    s.boxEl = box;
  });
  eventsContainer.appendChild(scenarioLayer);

  // Position every scenario box from the actual rendered top/bottom of its
  // first/last row. Safe to call repeatedly (e.g. after image loads change
  // row heights), since it just re-reads current offsets.
  function positionScenarioBoxes() {
    scenarios.forEach((s) => {
      const top = s.firstRow.offsetTop - (SCENARIO_TOP_GAP - 10);
      const bottom =
        s.lastRow.offsetTop + s.lastRow.offsetHeight + (SCENARIO_BOTTOM_GAP - 5);
      s.boxEl.style.top = `${top}px`;
      s.boxEl.style.height = `${bottom - top}px`;
    });
  }

  // Define automatic size adjustment function
  function adjustHeights() {
    const rows = eventsContainer.querySelectorAll(
      '.event-row[data-event-type="message"]',
    );
    rows.forEach((row) => {
      const contentBox = row.querySelector(".event-content-box");
      if (contentBox) {
        // Calculate height dynamically based on the space occupied by the absolute box
        const height = contentBox.offsetHeight;
        row.style.height = `${height + 35}px`;
      }
    });
  }

  // Row heights can change after images load, which shifts every row
  // below them — so re-run both passes together, in order.
  function relayout() {
    adjustHeights();
    positionScenarioBoxes();
  }

  area.appendChild(eventsContainer);
  wrapper.appendChild(area);
  container.appendChild(wrapper);

  // Run first full layout pass now that everything is attached to the DOM
  relayout();
}
