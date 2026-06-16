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
  config.columns.forEach(colName => {
    const line = document.createElement("div");
    line.className = "lifeline-line";
    line.style.left = `${getPct(colName)}%`;
    bg.appendChild(line);
  });
  area.appendChild(bg);

  // Create Lifeline text headers
  const headerRow = document.createElement("div");
  headerRow.className = "lifeline-header-row";
  config.columns.forEach(colName => {
    const header = document.createElement("div");
    header.className = "lifeline-header";
    header.style.left = `${getPct(colName)}%`;
    header.innerText = colName;
    headerRow.appendChild(header);
  });
  area.appendChild(headerRow);

  const eventsContainer = document.createElement("div");
  eventsContainer.className = "events-container";

  function renderEvent(item, parentNode) {
    const row = document.createElement("div");
    row.className = "event-row";

    if (item.type === "message") {
      const fromPct = getPct(item.from);
      const toPct = getPct(item.to);
      const minPct = Math.min(fromPct, toPct);
      const widthPct = Math.abs(toPct - fromPct);

      // Line arrow
      const arrow = document.createElement("div");
      arrow.className = `message-arrow ${fromPct < toPct ? 'arrow-ltr' : 'arrow-rtl'} ${item.isDouble ? 'arrow-double' : ''}`;
      arrow.style.left = `${minPct}%`;
      arrow.style.width = `${widthPct}%`;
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
        item.elements.forEach(ele => {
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
            ele.buttons.forEach(btn => {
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
      row.appendChild(content);
      row.style.height = `${80 + (item.elements ? item.elements.length * 60 : 0)}px`;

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
  }

  config.flow.forEach(flowItem => {
    if (flowItem.type === "scenario") {
      const sBox = document.createElement("div");
      sBox.className = "scenario-box";
      
      const sLabel = document.createElement("div");
      sLabel.className = "scenario-label";
      sLabel.innerText = flowItem.name;
      sBox.appendChild(sLabel);

      flowItem.flow.forEach(subItem => {
        renderEvent(subItem, sBox);
      });
      eventsContainer.appendChild(sBox);
    } else {
      renderEvent(flowItem, eventsContainer);
    }
  });

  area.appendChild(eventsContainer);
  wrapper.appendChild(area);
  container.appendChild(wrapper);
}
