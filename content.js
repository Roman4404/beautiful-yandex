(() => {
  'use strict';

  const REMOVE_SELECTORS = [
    '.feed-ssr.rythm-feed-ssr',
    '.nova',
  ];

  // Поисковую обёртку и всё, что внутри неё, не трогаем вообще.
  const PROTECTED_SELECTOR = '.search3__wrapper.body__content';

  const PRUNE_RULES = [
    {
      containerSelector: '.headline',
      keepSelector: '.headline__personal',
    },
    {
      containerSelector: '.body__content',
      keepSelector: '.body__content-spacer',
    },
  ];

  function pruneContainer(container, keepSelector) {
    // Не трогаем сохраняемые блоки и поисковую обёртку с её содержимым.
    if (
      !container.isConnected ||
      container.closest(keepSelector) ||
      container.closest(PROTECTED_SELECTOR)
    ) {
      return;
    }

    const kept = [
      ...container.querySelectorAll(keepSelector),
      ...container.querySelectorAll(PROTECTED_SELECTOR),
    ];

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
        } else if (
          !child.matches(keepSelector) &&
          !child.matches(PROTECTED_SELECTOR)
        ) {
          branches.push(child);
        }
      }
    }
  }

  function cleanUpPage() {
    // Ленту вырезаем из страницы целиком, вместе со всем её содержимым.
    for (const selector of REMOVE_SELECTORS) {
      for (const element of document.querySelectorAll(selector)) {
        if (
          element.closest(PROTECTED_SELECTOR) ||
          element.querySelector(PROTECTED_SELECTOR)
        ) {
          continue;
        }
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
