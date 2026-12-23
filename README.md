# Beautiful Yandex (Красивый Яндекс)
<div align=center>
 	<img alt="icon128" src="icons/icon128.png">
</div>
Расширение для Google Chrome, которое делает главную ya.ru чище:

- очищает блок `.headline` — все его дочерние элементы удаляются, кроме
  `.headline__personal`; сам элемент `.headline__personal` вместе со всем его
  содержимым остаётся на странице;
- в блоке `.body__content` со спейсером `.body__content-spacer` удаляет всё
  остальное содержимое: плитки, промо, панель Алисы и любые другие дочерние
  элементы и текстовые узлы. Сам `.body__content-spacer` остаётся на месте.
  Другие блоки `.body__content` (например, обёртка поиска
  `.search3__wrapper.body__content`) не затрагиваются;
- полностью удаляет из DOM элементы `.feed-ssr.rythm-feed-ssr` и
  `.body__content.body__content_feed_yes`, если они есть на странице.

Элементы из первых двух пунктов могут появляться и после клиентской отрисовки,
поэтому расширение следит за DOM и очищает блоки, как только они возникнут.

Работает на ya.ru и www.ya.ru, ничего не отправляет в сеть и не запрашивает
дополнительных разрешений. Обрабатывает страницу как при первой загрузке, так и
при последующей динамической отрисовке. Если `headline__personal` вложен глубже,
сохраняются также его родительские элементы внутри `.headline`; так же
сохраняется и цепочка родителей `.body__content-spacer` внутри `.body__content`.

## Установка

1. Если вы скачали архив `beautiful-yandex.zip`, распакуйте его в удобную папку.
2. Откройте в браузере адрес `chrome://extensions`.
3. Включите **Режим разработчика** справа вверху.
4. Нажмите **Загрузить распакованное расширение** и выберите папку
   `beautiful-yandex` (ту, в которой лежит `manifest.json`).
5. Откройте или обновите `https://ya.ru`.

Расширение работает автоматически, кнопка на панели не нужна. После обновления
файлов нажмите кнопку обновления расширения на странице управления расширениями
и перезагрузите вкладку `ya.ru`.

## Как проверить

Откройте консоль разработчика на `ya.ru` и выполните:

```js
const headline = document.querySelector('.headline');

// Элемент headline__personal должен остаться.
headline.querySelector('.headline__personal');

// Этот список должен быть пустым.
[...headline.querySelectorAll('*')].filter(
  (element) =>
    !element.matches('.headline__personal') &&
    !element.closest('.headline__personal') &&
    !element.querySelector('.headline__personal'),
);
```

Первая команда должна вернуть элемент, а вторая — `[]`.

Теперь блок `.body__content` со спейсером:

```js
const content = [...document.querySelectorAll('.body__content')].find((element) =>
  element.querySelector('.body__content-spacer'),
);

// Спейсер должен остаться, а всё остальное содержимое — исчезнуть.
content.querySelectorAll('.body__content-spacer').length; // 1
[...content.childNodes].filter(
  (node) => !node.matches?.('.body__content-spacer'),
); // []
```

Поиск при этом продолжает работать: форма `.search3` остаётся на месте.

Элементы ленты должны полностью отсутствовать в DOM:

```js
document.querySelector('.feed-ssr.rythm-feed-ssr'); // null
document.querySelector('.body__content.body__content_feed_yes'); // null
```

## Если Яндекс изменит вёрстку

Правила заданы в начале `content.js`: `PRUNE_RULES` содержит контейнеры для
очистки и классы сохраняемых элементов, а `REMOVE_SELECTORS` — селекторы
полностью удаляемых элементов. Если Яндекс переименует блоки, обновите эти
константы и селекторы в `hide.css`, затем нажмите кнопку обновления расширения
на `chrome://extensions` и перезагрузите вкладку.

## Состав

- `manifest.json` — описание расширения (Manifest V3);
- `content.js` — очистка шапки и `.body__content`, удаление ленты и наблюдение
  за изменениями DOM;
- `hide.css` — мгновенное скрытие лишних элементов, чтобы они не мелькали до
  удаления;
- `icons/` — значки расширения в стиле macOS: красный сквиркл с белой «Я» и белой Полярной звездой в правом верхнем углу.
