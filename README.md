# VHS-collect

Catálogo de películas con estilo de videoclub. Las pelis las saco de la API de TMDb y se ven como cintas VHS. Se pueden buscar, filtrar por género, ordenar, marcar como vistas, poner en favoritas y puntuar con estrellas. Al pulsar una cinta se abre una tele con la ficha de la peli.

Está hecho con HTML, CSS, Bootstrap y JavaScript.

## Cómo abrirlo

Hay que poner el token de TMDb en js/api.js y abrir index.html en el navegador. La página de favoritas es favoritos.html.

## Archivos

- index.html: el catálogo
- favoritos.html: la página de favoritas
- css/estilos.css: los estilos
- js/api.js: el token
- js/comun.js: lo que usan las dos páginas (localStorage, vistas, favoritas, géneros y el tema)
- js/app.js: el catálogo
- js/favoritos.js: la página de favoritas

He puesto comun.js aparte porque las dos páginas usan lo mismo y así no lo repito.

## Métodos que he usado

- map para crear las URLs de las 10 páginas de la API y para pasar los ids de género a nombres.
- filter para filtrar por vistas, por búsqueda y por género sin tocar el array de pelis, y para quitar una peli de vistas o favoritas.
- includes para que el buscador encuentre la peli aunque escriba solo una parte del título.
- some para saber si una peli es de un género, porque genre_ids es un array, y para saber si está en vistas o en favoritas.
- find para sacar una peli por su id, porque solo quiero una.
- findIndex para saber la posición de la peli en la lista, que es el número de canal, y para pasar a la siguiente o la anterior.
- sort para ordenar, pero sobre una copia porque sort cambia el array original.
- reduce en favoritas para sumar las notas y sacar la media.
- forEach para pintar las cintas, poner la clase active al filtro y encender las estrellas.

## Eventos que he usado

- input en el buscador para que busque mientras escribo.
- change en los select de género y orden.
- click con delegación en la lista de cintas, en los filtros, en las estrellas y en la lista de favoritas. Uso closest para saber qué se ha pulsado, porque las cintas se crean otra vez cada vez que renderizo.
- keydown en document para cerrar con Escape y cambiar de canal con las flechas.
- click normal en los botones de la tele porque siempre son los mismos.

## API y localStorage

Pido las 10 páginas con fetch y async/await. Cada vez que llega una meto las pelis en el array y renderizo. Si falla sale un mensaje de error.

Las vistas, favoritas, notas y el tema los guardo en un objeto memoria en localStorage, así se mantienen al recargar. En favoritas guardo la peli entera porque la página de favoritas no llama a la API.

## Arreglo

En cambiarCanal he añadido que si la lista está vacía no haga nada, porque si estaba en Pendientes y marcaba como vista la última peli, al cambiar de canal se rompía.

Durante el desarrollo del proyecto utilicé inteligencia artificial como apoyo. Me ayudó a crear el diseño visual del VHS, incluyendo la cinta, el casete y su animación, y también me sirvió para resolver dudas, entender partes del código y corregir o implementar algunas funciones. En general, facilitó el proceso y me ayudó a avanzar mientras aprendía cómo funciona el proyecto.