(() => {
  'use strict';

  const REMOVE_SELECTORS = [
    '.feed-ssr.rythm-feed-ssr',
    '.body__content.body__content_feed_yes',
  ];

  const PRUNE_RULES = [
    {
      containerSelector: '.headline',
      keepSelector: '.headline__personal',
    },
    {
      containerSelector: '.body__content',
      keepSelector: '.body__content-spacer',
      // Чистим только .body__content со спейсером. Остальные .body__content
      // (например, обёртка поиска) должны остаться нетронутыми.
      onlyIfKeepExists: true,
    },
  ];

  function pruneContainer(container, keepSelector, onlyIfKeepExists) {
    // Не трогаем контейнеры, которые сами находятся внутри сохраняемого блока.
    if (!container.isConnected || container.closest(keepSelector)) {
      return;
    }

    const kept = container.querySelectorAll(keepSelector);

    if (onlyIfKeepExists && kept.length === 0) {
      return;
    }

    // Сохраняем каждый подходящий элемент и всю цепочку его родителей.
    const preserved = new Set();

    for (const keep of kept) {
      let node = keep;

      while (node && node !== container) {
        preserved.add(node);
        node = node.parentNode;
      }
    }

    // Удаляем всё остальное. Внутрь сохранённого элемента не заходим.
    const branches = [container];

    while (branches.length > 0) {
      const parent = branches.pop();

      for (const child of [...parent.childNodes]) {
        if (!preserved.has(child)) {
          child.remove();
        } else if (!child.matches(keepSelector)) {
          branches.push(child);
        }
      }
    }
  }

  function cleanUpPage() {
    // Ленту вырезаем из страницы целиком, вместе со всем её содержимым.
    for (const selector of REMOVE_SELECTORS) {
      for (const element of document.querySelectorAll(selector)) {
        element.remove();
      }
    }

    for (const {
      containerSelector,
      keepSelector,
      onlyIfKeepExists = false,
    } of PRUNE_RULES) {
      for (const container of document.querySelectorAll(containerSelector)) {
        pruneContainer(container, keepSelector, onlyIfKeepExists);
      }
    }
  }

  // Обрабатываем страницу, если нужные элементы уже успели появиться в DOM.
  cleanUpPage();

  // ya.ru обновляет страницу без перезагрузки, поэтому следим за DOM.
  const observer = new MutationObserver(cleanUpPage);

  observer.observe(document, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class']
  });
})();
