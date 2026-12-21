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
  ];

  function pruneContainer(container, keepSelector) {
    // Не трогаем контейнеры, которые сами находятся внутри сохраняемого блока.
    if (!container.isConnected || container.closest(keepSelector)) {
      return;
    }

    // Сохраняем каждый подходящий элемент и всю цепочку его родителей.
    const preserved = new Set();

    for (const keep of container.querySelectorAll(keepSelector)) {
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

    for (const { containerSelector, keepSelector } of PRUNE_RULES) {
      for (const container of document.querySelectorAll(containerSelector)) {
        pruneContainer(container, keepSelector);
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
