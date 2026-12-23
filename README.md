# Beautiful Yandex✨ (Красивый Яндекс)
<div align=center>
 	<img alt="icon128" src="icons/icon128.png">
</div>
Расширение для бразеров на Chromium (Google Chrome, Яндекс Браузер, Edge, Opera, Brave и другие), которое делает главную ya.ru чище

## Вкратком что делает расширение
Удаляет весь выделенный мусор на изображение
<div align=center>
 	<img alt="imgYandex" src="image/Whats_doing_addon_1_RM.png">
</div>

## Как выглядит страница с Beautiful Yandex✨
<div align=center>
 	<img alt="imgYandex" src="image/Whats_doing_addon_2.png">
</div>

## Установка

1. Если вы скачали архив `beautiful-yandex.zip`, распакуйте его в удобную папку.
2. Откройте в браузере адрес (Для Chrome) -> `chrome://extensions` или (Для других браузеров) -> `browser://extensions/`.
3. Включите **Режим разработчика** справа вверху.
4. Нажмите **Загрузить распакованное расширение** и выберите папку
   `beautiful-yandex` (ту, в которой лежит `manifest.json`).
5. Откройте или обновите `https://ya.ru`.

## Подробно что делает расширение

- очищает все блоки `.body__content`, **кроме** поисковой обёртки
  `.search3__wrapper.body__content`: их содержимое (плитки, промо, панель
  Алисы, баннеры, вложенные стили, текстовые узлы и т. д.) удаляется, кроме
  элементов `.body__content-spacer`. Сами контейнеры `.body__content` и
  спейсеры остаются на месте. Если спейсера внутри нет, контейнер становится
  пустым;
- поисковую обёртку `.search3__wrapper.body__content` и всё её содержимое
  расширение не трогает вообще — поиск на главной продолжает работать;
- очищает блок `.headline` — все его дочерние элементы удаляются, кроме
  `.headline__personal`; сам элемент `.headline__personal` вместе со всем его
  содержимым остаётся на странице;
- полностью удаляет из DOM элементы `.feed-ssr.rythm-feed-ssr` и элементы
  с классом `.nova`, если они есть на странице (кроме случая, когда они
  находятся внутри поисковой обёртки).

Содержимое этих блоков может появляться и после клиентской отрисовки, поэтому
расширение следит за DOM и очищает блоки, как только они возникнут.

Работает на ya.ru ничего не отправляет в сеть и не запрашивает
дополнительных разрешений. Обрабатывает страницу как при первой загрузке, так и
при последующей динамической отрисовке. Если `headline__personal` вложен глубже,
сохраняются также его родительские элементы внутри `.headline`; так же
сохраняется и цепочка родителей `.body__content-spacer` внутри `.body__content`.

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

Теперь очищаемые блоки `.body__content`:

```js
const cleaned = [...document.querySelectorAll('.body__content:not(.search3__wrapper)')];

// У каждого очищенного контейнера в childNodes не должно быть ничего, кроме
// .body__content-spacer (у контейнеров без спейсера список пустой).
cleaned.map((content) => [...content.childNodes]);

// Если спейсер был, он на месте; лишних элементов и текста нет.
cleaned.every((content) =>
  [...content.childNodes].every(
    (node) => node.nodeType === 1 && node.matches('.body__content-spacer'),
  ),
); // true
```

Поисковая обёртка должна остаться нетронутой:

```js
const search = document.querySelector('.search3__wrapper.body__content');
search.querySelector('form.search3'); // элемент формы
search.querySelector('input.search3__input'); // элемент поля ввода
```

Элементы ленты и `.nova` должны полностью отсутствовать в DOM:

```js
document.querySelector('.feed-ssr.rythm-feed-ssr'); // null
document.querySelector('.nova'); // null
```

## Если Яндекс изменит вёрстку

Правила заданы в начале `content.js`: `PRUNE_RULES` содержит контейнеры для
очистки и классы сохраняемых элементов, `REMOVE_SELECTORS` — селекторы
полностью удаляемых элементов, а `PROTECTED_SELECTOR` — неприкосновенную
поисковую обёртку. Если Яндекс переименует блоки, обновите эти константы и
селекторы в `hide.css`, затем нажмите кнопку обновления расширения на
`chrome://extensions` и перезагрузите вкладку.

## Состав

- `manifest.json` — описание расширения (Manifest V3);
- `content.js` — очистка `.headline` и `.body__content` (кроме поисковой
  обёртки), удаление ленты и `.nova`, наблюдение за изменениями DOM;
- `hide.css` — мгновенное скрытие лишних элементов, чтобы они не мелькали до
  удаления;
- `icons/` — значки расширения в стиле macOS: красный сквиркл с белой «Я» и белой Полярной звездой в правом верхнем углу.
