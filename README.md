# Encajex · Siempre hay hueco para un último cambio

¿Cabe una cama doble junto al escritorio? ¿Cómo colocar tres bultos en el maletero? Encajex comprueba medidas y permite ensayar distribuciones a escala en el navegador. Funciona sin cuenta, sin APIs externas ni servicios de pago.

[Descargar Encajex 1.2.0](https://github.com/Markiis/Encajex/releases/download/v1.2.0/Encajex-v1.2.0.zip) · [Notas de la versión](https://github.com/Markiis/Encajex/releases/tag/v1.2.0) · [Licencia MIT](LICENSE)

![Habitación a escala con cama, escritorio, silla, armario y mesilla](docs/planificador.png)

## Usar la descarga

Descomprime el ZIP y abre una terminal donde se encuentre `index.html`. Si tienes Python 3, ejecuta `python -m http.server 8000 --bind 127.0.0.1` y abre [Encajex](http://127.0.0.1:8000/). El ZIP contiene la aplicación lista para servir. Para trabajar con las pruebas y las herramientas de desarrollo, clona este repositorio.

## Arranque local

1. Abre la carpeta raíz en Visual Studio Code. Con Live Server, abre [Inicio](http://127.0.0.1:5501/index.html) y [Componentes](http://127.0.0.1:5501/components.html). También sirve cualquier servidor estático local sobre localhost. Los módulos ES necesitan HTTP.
2. En la primera visita deja que termine la descarga. El navegador puede ofrecer instalar la aplicación si admite el manifiesto y el Service Worker. Para comprobar el modo offline recarga la página sin red después de la activación del trabajador.
3. Para desarrollar con las herramientas del proyecto usa Node.js y npm. Se probó con Node 26. Ejecuta `npm ci` si faltan las dependencias, después `npm run lint`, `npm run lint:css` y `npm test`. La interfaz se sirve directamente, sin compilación.

## Recorrido

- **Comprobación rápida.** Introduce el espacio y el objeto en centímetros. Con 100 × 200 y 200 × 100 activa el giro para comprobar el ajuste exacto. Añade ambas alturas para evaluar el eje vertical. Un margen negativo indica cuánto falta. La superficie requerida puede superar el 100 %.
- **Planificador.** Elige una plantilla y corrige sus medidas. Añade muebles desde el catálogo o crea uno personalizado. Las medidas son orientativas. Usa el selector de objetos para recuperar piezas superpuestas o fuera del plano. El símbolo ◆ indica bloqueo y ! indica conflicto. El selector de objetos también indica ambos estados con texto.
- **Precisión.** Las coordenadas X e Y parten de la esquina superior izquierda. Arrastra el fondo o pulsa Ctrl y las flechas con el foco en el plano para desplazar la vista. Una rejilla de 0 desactiva el ajuste. Las líneas demasiado densas se ocultan. Para alinear, elige un borde o centro del espacio.
- **Teclado.** Con el foco en el plano usa las flechas para mover 1 cm, Mayús para mover 10 cm, R para girar y Supr para eliminar. Ctrl o Cmd + Z deshace, Ctrl + Y o Cmd + Mayús + Z rehace. El historial conserva hasta 80 cambios durante la sesión de edición.
- **Encaje automático.** Define la separación entre piezas y decide si permites giros. Examina las alternativas antes de aplicar una. La separación se exige entre objetos y permite tocar las paredes. La validación ordinaria comprueba límites y solapes.
- **Mis proyectos.** Busca, ordena, renombra, duplica o elimina con confirmación. El guardado se realiza al terminar cada cambio. Si aparece «Sin guardar», exporta el JSON antes de salir y recarga para revisar los datos de otras pestañas.
- **Copias.** El editor descarga SVG, PNG y JSON individual. Configuración exporta una copia ZIP con todos los proyectos en proyectos.json. Importa directamente el ZIP original o un JSON de Encajex, incluidas las copias anteriores. Cada restauración crea copias con claves y fechas nuevas en una transacción. No borra proyectos existentes.

## Demostraciones

Importa [demos.json](data/demos.json) desde Configuración. «Demo · Habitación con estudio» muestra una distribución válida con un armario bloqueado. «Demo · Reto de maletero» comienza con tres bultos superpuestos. Prueba el encaje automático con 2 cm de separación. Ningún ejemplo se inserta en el almacenamiento al iniciar.

## Arquitectura

- HTML semántico, CSS con variables y JavaScript en módulos ES. Las rutas con fragmentos mantienen el historial del navegador. La interfaz reutiliza Lucide, Plus Jakarta Sans y JetBrains Mono desde assets, con sus licencias locales.
- views contiene las secciones HTML. js/ui/views.js las carga en paralelo desde el mismo origen. La plantilla del editor vive en views/editor.html y se clona al abrir un plano. css/home.css y css/components.css agrupan estilos por responsabilidad. Mantén sincronizadas las rutas de service-worker.js al añadir o mover recursos.
- js/core contiene el cálculo de encaje, la validación y la capa IndexedDB. La base encajex v1 usa el almacén projects con clave id. Un registro guarda nombre, ancho, fondo, fechas y objetos. Cada objeto contiene name, width, depth, x, y, color y locked. Un giro intercambia ancho y fondo. Para migrar se incrementa databaseVersion y se añade una rama de actualización según oldVersion.
- js/editor representa el espacio mediante SVG y convierte coordenadas con la matriz inversa del lienzo. Los límites y solapes se evalúan en milímetros enteros. Un barrido por franjas suma la unión recortada al espacio, incluso con solapes múltiples.
- js/features integra plantillas, catálogo, biblioteca, copias, exportación y la interfaz de propuestas. El algoritmo de js/core/packing.js prueba órdenes por tamaño y candidatos junto a bordes ya ocupados. Conserva los bloqueos, explora hasta cinco alternativas y comprueba un presupuesto de 85 ms durante la búsqueda. Solo informa de imposibilidad ante cotas concluyentes, como exceso de área o bloqueos incompatibles.
- IndexedDB conserva los planos por origen y perfil. LocalStorage guarda el tema. Cambiar de puerto, dominio o navegador cambia el almacenamiento visible. Borrar los datos del sitio puede eliminar los planos. Conserva copias fuera del navegador.

## Límites

Espacios y objetos rectangulares de 0,1 a 100 000 cm, con una décima de precisión y hasta 150 objetos por plano. El importador admite hasta 50 MB de datos sin comprimir. Se comprueba la posición final, sin simular recorridos, puertas, holguras de montaje, vuelcos ni formas irregulares. El algoritmo es heurístico y puede omitir soluciones válidas. Las etiquetas pueden resultar pequeñas en planos de proporciones extremas.

## Despliegue estático

Sirve index.html, components.html, manifest.json, service-worker.js y las carpetas assets, css, js, views y data desde la misma carpeta HTTPS. Se puede usar un alojamiento estático gratuito con un origen dedicado. Conserva las rutas relativas y los tipos MIME de módulos, JSON y fuentes. No se necesitan secretos ni servidor de aplicación. Al cambiar recursos revisa la lista de precarga y aumenta la versión de caché. El nuevo trabajador se activa tras cerrar las pestañas de la versión anterior y limpia solo las cachés de Encajex en su ámbito.

## Licencia

El código de Encajex se distribuye bajo la [licencia MIT](LICENSE). Las tipografías y los iconos conservan sus licencias originales en la carpeta assets.
