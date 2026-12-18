# Dos formas de montar la agenda

- **Portada, en el navegador**: `Concerts.astro` deja un `<template>` con la ficha. El navegador pide el JSON y rellena una copia por fecha. Sin JavaScript se ve el aviso, no las fichas.
- **Archivo, en la compilación**: `conciertos-anteriores.astro` pide el mismo JSON en el frontmatter y usa la misma ficha. Los conciertos ya vienen en el HTML y se pueden leer sin JavaScript. Para actualizar el archivo publicado hay que hacer otra build.

Para verlo en clase: abre la pestaña Red al visitar ambas rutas, desactiva JavaScript y recarga. Después, edita el formato de un concierto ficticio futuro en el [JSON](https://github.com/yurigo/conciertos/blob/master/conciertos.json) y recarga la agenda sin desplegar. La caché del proveedor puede retrasar el cambio.

Pruebas de fechas y duplicados: `node --test tests/conciertos.test.mjs`.
