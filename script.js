(function () {
  const menuButton = document.querySelector(".nav__menu");
  const links = document.querySelector(".nav__links");

  if (menuButton && links) {
    menuButton.addEventListener("click", () => {
      const expanded = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!expanded));
      links.classList.toggle("is-open", !expanded);
    });

    links.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        menuButton.setAttribute("aria-expanded", "false");
        links.classList.remove("is-open");
      }
    });
  }

  const editableText = document.querySelectorAll("[data-pretext]");
  const prepared = new Map();

  function estimateLineHeight(element) {
    const computed = getComputedStyle(element);
    const parsed = Number.parseFloat(computed.lineHeight);
    if (Number.isFinite(parsed)) return parsed;
    return Number.parseFloat(computed.fontSize) * 1.1;
  }

  function prepareText(element) {
    const computed = getComputedStyle(element);
    prepared.set(element, {
      text: element.textContent || "",
      font: computed.font,
    });
  }

  function relayout() {
    for (const element of editableText) {
      const lineHeight = estimateLineHeight(element);
      const text = element.textContent || "";
      const width = Math.max(element.clientWidth, 1);
      const computed = getComputedStyle(element);
      const fontSize = Number.parseFloat(computed.fontSize) || 16;
      const averageGlyphWidth = fontSize * 0.52;
      const estimatedCharsPerLine = Math.max(Math.floor(width / averageGlyphWidth), 12);
      const lines = text.split(/\s+/).reduce(
        (state, word) => {
          const nextLength = state.current + word.length + 1;
          if (nextLength > estimatedCharsPerLine) {
            state.count += 1;
            state.current = word.length;
          } else {
            state.current = nextLength;
          }
          return state;
        },
        { count: 1, current: 0 }
      ).count;
      element.style.minHeight = `${Math.ceil(lines * lineHeight)}px`;
    }
  }

  document.fonts.ready.then(() => {
    editableText.forEach((element) => {
      prepareText(element);
      if (element.getAttribute("contenteditable") === "true") {
        new MutationObserver(() => {
          prepareText(element);
          relayout();
        }).observe(element, { characterData: true, childList: true, subtree: true });
      }
    });

    new ResizeObserver(relayout).observe(document.body);
    relayout();
  });

  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const button = form.querySelector("button");
      if (!button) return;
      button.textContent = "Subscribed";
      window.setTimeout(() => {
        button.textContent = "Subscribe";
      }, 2200);
    });
  });
})();
