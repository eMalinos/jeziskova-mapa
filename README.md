# Ježíškova mapa

A Christmas web game for ~6-year-olds (Czech UI): Santa's sleigh flies across a night world map,
following the evening west through the time zones, and lands at the child's home in Czechia at the
time the parents set. Seven mini games earn stars; stars unlock map rewards (snow, snowmen, trees,
ornaments, northern lights, rainbow trail).

Static site: plain HTML + ES modules, no build step, no backend. Settings and progress stay in the
browser (`localStorage`).

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

It must be served over HTTP: opening `index.html` as a file blocks the modules and the map data.

## Host it

- **GitHub Pages**: push the repo, then Settings → Pages → Deploy from branch `main`, folder `/`.
  Free for public repositories; anyone with the link can play, from anywhere.
- **NAS on the home network**: serve this folder with any web server (Synology Web Station, or
  `docker run -d -p 8080:80 -v "$PWD":/usr/share/nginx/html:ro nginx:alpine`), then open
  `http://<nas-ip>:8080` on phones in the same Wi-Fi.

## Tests

```sh
npm test
```

## Data

- World countries and city lights: [Natural Earth](https://www.naturalearthdata.com/) (public domain).
- Czech regions: ČÚZK RÚIAN via [siwekm/czech-geojson](https://github.com/siwekm/czech-geojson).
- Rivers: Natural Earth.
