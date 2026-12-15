# syntax=docker/dockerfile:1
# All dev tooling lives here, nothing is installed on the host.
# Targets: tools (check/build), og (OpenGraph image), icons (favicons).

FROM node:22-alpine AS tools
WORKDIR /opt/tools
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY tools/ ./
ENV PATH=/opt/tools/node_modules/.bin:$PATH
WORKDIR /work

FROM tools AS og
RUN apk add --no-cache chromium
ENV CHROMIUM_PATH=/usr/bin/chromium-browser

FROM tools AS icons
RUN apk add --no-cache rsvg-convert imagemagick
