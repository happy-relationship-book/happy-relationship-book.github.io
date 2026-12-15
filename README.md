# Він має знати якої температури я люблю чай

[![Deploy](https://github.com/happy-relationship-book/happy-relationship-book.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/happy-relationship-book/happy-relationship-book.github.io/actions/workflows/deploy.yml)

Легковісний статичний фан-сайт вигаданої гумористичної книги **«Він має знати якої температури я люблю чай»** за мотивами вірусного YouTube Shorts Микити Механікова. Книги не існує, це жарт.

Сайт: <https://happy-relationship-book.github.io/>

![OpenGraph](src/assets/og-image.png)

## Що всередині

- Пародія на лендінг бестселера: 3D-обкладинка на чистому CSS, відео-першоджерело, зміст із п'яти розділів, жартівливий калькулятор температури чаю.
- Серйозна пам'ятка, як насправді виміряти температуру чаю (і чому не ртутним термометром).
- Без фреймворків: HTML, CSS і Vanilla JS. Шрифти (Inter, Playfair Display) самохостні.
- Сторінки `privacy.html` і `404.html`.

## Швидкий старт

На хості потрібні лише [Docker](https://www.docker.com/) і [just](https://github.com/casey/just). Усі інструменти працюють у контейнерах.

| Команда | Що робить |
|---|---|
| `just serve` | Локальний сервер на <http://localhost:8080> (віддає `src/`) |
| `just check` | Валідація HTML/CSS/JS, внутрішніх посилань і SEO-мінімуму |
| `just build` | Збірка й мініфікація в `dist/`, плюс `sitemap.xml` і `robots.txt` |
| `just serve-dist` | Перегляд зібраного `dist/` на порту 8080 |
| `just og` | Перегенерація OpenGraph-картинки з `og/template.html` |
| `just icons` | Перегенерація favicon-ів із `src/assets/favicon.svg` |
| `just fonts` | Копіювання woff2-шрифтів з npm-пакетів у `src/assets/fonts` |
| `just clean` | Видалення `dist/` та зупинка/видалення контейнерів проєкту |

Після `just icons` скопіюйте `src/assets/favicon.ico` у `src/favicon.ico` (кореневий шлях, який шукають краулери).

## Структура

```
src/                 сайт (index.html, privacy.html, 404.html, css/, js/, assets/)
og/template.html     шаблон OpenGraph-картинки 1200×630
tools/               скрипти check/build/og/icons (виконуються в Docker)
Dockerfile           образи tools, og, icons
justfile             усі команди проєкту
.github/workflows/   деплой dist/ на GitHub Pages
googlecd….html       файл верифікації Google Search Console (копіюється в корінь dist/)
```

## Деплой на GitHub Pages

1. Репозиторій має називатися `happy-relationship-book.github.io` в організації/акаунті `happy-relationship-book`.
2. У Settings → Pages виберіть Source: **GitHub Actions**.
3. Кожен push у `main` запускає `just check` і `just build`, а потім публікує `dist/`.

## Аналітика та приватність

- Google Tag Manager (`GTM-5RMJX8LR`) **не завантажується**, доки користувач не натисне «Прийняти».
- За замовчуванням діє Google Consent Mode v2 зі станом `denied` для `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`.
- Вибір зберігається в `localStorage` (`hrb-consent-v1`) і змінюється через посилання у футері.
- YouTube-відео вантажиться лише після кліку, через `youtube-nocookie.com`.
- Після згоди в `dataLayer` потрапляють події `cta_click`, `video_play`, `calculator_used`.

## Авторство та дисклеймер

Фан-проєкт за мотивами відео Микити Механікова, створений із розважальною метою. Книга вигадана, а поради щодо ртутного термометра цілком реальні. Правовласники можуть звернутися через issues репозиторію.

Код: MIT (див. [LICENSE](LICENSE)). Відео та оригінальний мем належать їхньому автору.
