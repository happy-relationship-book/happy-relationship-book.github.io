# Усі команди виконуються в Docker. На хості потрібні лише docker і just.

set shell := ["bash", "-euo", "pipefail", "-c"]

site_url := "https://happy-relationship-book.github.io"
prefix   := "hrb"
uid      := `id -u`
gid      := `id -g`
run      := "docker run --rm --init --label project=" + prefix + " --user " + uid + ":" + gid + " -v \"$PWD:/work\""

# Список рецептів
default:
    @just --list

# Локальний сервер на http://localhost:8080 (віддає src/)
serve:
    docker rm -f {{prefix}}-serve >/dev/null 2>&1 || true
    docker run --rm --init --name {{prefix}}-serve --user {{uid}}:{{gid}} --label project={{prefix}} -p 127.0.0.1:8080:8080 \
        -v "$PWD/src:/site:ro" -w /site python:3.13-alpine \
        python -m http.server 8080 --bind 0.0.0.0

# Локальний сервер для перевірки готового dist/ (після just build)
serve-dist:
    docker rm -f {{prefix}}-serve >/dev/null 2>&1 || true
    docker run --rm --init --name {{prefix}}-serve --user {{uid}}:{{gid}} --label project={{prefix}} -p 127.0.0.1:8080:8080 \
        -v "$PWD/dist:/site:ro" -w /site python:3.13-alpine \
        python -m http.server 8080 --bind 0.0.0.0

# Валідація HTML/CSS/JS, внутрішніх посилань і SEO-мінімуму
check: (_image "tools")
    {{run}} {{prefix}}-tools node /opt/tools/check.mjs

# Збірка і мініфікація в dist/ + sitemap.xml + robots.txt
build: (_image "tools")
    {{run}} -e SITE_URL={{site_url}} -e BUILD_DATE="$(date -u +%F)" {{prefix}}-tools node /opt/tools/build.mjs

# Перегенерувати OpenGraph-картинку (og/template.html -> src/assets/og-image.png)
og: (_image "og")
    {{run}} {{prefix}}-og node /opt/tools/render-og.mjs

# Перегенерувати favicon-и з src/assets/favicon.svg
icons: (_image "icons")
    {{run}} {{prefix}}-icons sh /opt/tools/make-icons.sh

# Скопіювати самохостні шрифти (woff2) з npm-пакетів у src/assets/fonts
fonts: (_image "tools")
    {{run}} {{prefix}}-tools node /opt/tools/copy-fonts.mjs

# Очистити dist/ і зупинити/видалити контейнери проєкту
clean:
    rm -rf dist
    docker ps -aq --filter label=project={{prefix}} | xargs -r docker rm -f
    docker rm -f {{prefix}}-serve >/dev/null 2>&1 || true

# Додатково: видалити зібрані образи інструментів
clean-images: clean
    docker rmi -f {{prefix}}-tools {{prefix}}-og {{prefix}}-icons 2>/dev/null || true

_image target:
    docker build -q --target {{target}} -t {{prefix}}-{{target}} . >/dev/null
