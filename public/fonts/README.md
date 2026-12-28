# Fuentes locales

La app no pide fuentes a servicios externos: los `.woff2` de esta carpeta se declaran en
`src/styles/fonts.css`. Cada carpeta incluye su licencia.

| Familia | Versión del paquete | Licencia | Origen |
|---|---|---|---|
| Libre Caslon Text (400, 400 itálica, 700) | `@fontsource/libre-caslon-text` 6.0.0 | SIL OFL 1.1 | paquete npm, `files/`, subset `latin` |
| Chivo (variable, normal e itálica) | `@fontsource-variable/chivo` 6.0.1 | SIL OFL 1.1 | paquete npm, `files/`, subset `latin` |
| Space Grotesk (variable) | `@fontsource-variable/space-grotesk` 6.0.1 | SIL OFL 1.1 | paquete npm, `files/`, subset `latin` |
| Material Symbols Outlined (subconjunto) | API de Google Fonts | Apache 2.0 | ver abajo |

Los paquetes no son dependencias del proyecto: se descargan con `npm pack` y se copian solo los
archivos usados.

## Subconjunto de íconos

`material-symbols/icons.txt` lista los íconos incluidos (opsz 24, wght 400, FILL 0..1, GRAD 0).
El archivo se obtuvo pidiendo el CSS de la API con un User-Agent de navegador moderno (para que
responda `woff2`) y descargando la URL de su `src`:

```sh
ICONS=$(paste -sd, material-symbols/icons.txt)
curl -A "<User-Agent de Chrome>" \
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=$ICONS&display=block"
curl -o material-symbols/material-symbols-outlined-subset.woff2 "<URL de src>"
```

Para agregar un ícono: sumarlo a `icons.txt` (orden alfabético, la API lo exige), regenerar el
subconjunto y sumarlo al catálogo de la página de desarrollo de componentes. Un ícono que no está en el
subconjunto se dibuja como texto (su nombre).
