# Encajex · Siempre hay hueco para un último cambio

¿Cabe una cama doble junto al escritorio? ¿Cómo colocar tres bultos en el maletero? Encajex comprueba medidas y permite ensayar distribuciones a escala en el navegador. Funciona sin cuenta, sin APIs externas ni servicios de pago.

[Descargar Encajex 2.0.0](https://github.com/Markiis/Encajex/releases/download/v2.0.0/Encajex-v2.0.0.zip) · [Notas de la versión](https://github.com/Markiis/Encajex/releases/tag/v2.0.0) · [Licencia MIT](LICENSE)

![Editor con el plano de una habitación a escala, con cama, escritorio, silla, armario y mesilla](docs/planificador.png)

![Vista 3D de la misma habitación, con los muebles en volumen](docs/vista-3d.png)

## Usar la descarga

Descomprime el ZIP y abre una terminal donde se encuentre `index.html`. Si tienes Python 3, ejecuta `python -m http.server 8000 --bind 127.0.0.1` y abre [Encajex](http://127.0.0.1:8000/). El ZIP contiene la aplicación lista para servir. Para trabajar con las pruebas y las herramientas de desarrollo, clona este repositorio.

## Arranque local

1. Abre la carpeta raíz en Visual Studio Code. Con Live Server, abre [Inicio](http://127.0.0.1:5501/index.html) y [Componentes](http://127.0.0.1:5501/components.html). También sirve cualquier servidor estático local sobre localhost. Los módulos ES necesitan HTTP.
2. En la primera visita deja que termine la descarga. El navegador puede ofrecer instalar la aplicación si admite el manifiesto y el Service Worker. Para comprobar el modo offline recarga la página sin red después de la activación del trabajador.
3. Para desarrollar con las herramientas del proyecto usa Node.js y npm. Se probó con Node 26. Ejecuta `npm ci` si faltan las dependencias, después `npm run lint`, `npm run lint:css` y `npm test`. La interfaz se sirve directamente, sin compilación.

## Recorrido

- **Comprobación rápida.** Introduce el espacio y el objeto en centímetros. Con 100 × 200 y 200 × 100 activa el giro para comprobar el ajuste exacto. Añade ambas alturas para evaluar el eje vertical. Un margen negativo indica cuánto falta. La superficie requerida puede superar el 100 %. El resultado se puede convertir en un proyecto del planificador.
- **Planificador.** Elige una plantilla y corrige sus medidas. Arrastra objetos desde el catálogo al plano o añade uno con un clic. También puedes crear un objeto personalizado. Las medidas son orientativas. Usa la lista de objetos para seleccionar piezas superpuestas o fuera del plano. La lista marca con un icono los objetos bloqueados y los que tienen conflicto.
- **Puertas, ventanas y pasos.** En el panel Espacio añade huecos a cada pared y define el paso mínimo. Encajex avisa de los muebles que impiden abrir una puerta y de los pasos más estrechos que el mínimo. Son avisos orientativos. Los huecos menores de 30 cm no se consideran paso.
- **Guías y distancias.** Al mover un objeto se alinea con los bordes y centros de otros objetos y de la sala. El plano muestra las distancias libres hasta el obstáculo más cercano.
- **Selección múltiple.** Mayús + clic añade o quita objetos de la selección. Ctrl + A selecciona todo.
- **Vista 3D.** Pulsa 3 para ver el plano en volumen. La vista se puede orbitar y no modifica el proyecto.
- **Precisión.** Las coordenadas X e Y parten de la esquina superior izquierda. Arrastra el fondo o pulsa Ctrl y las flechas con el foco en el plano para desplazar la vista. El botón de la rejilla permite ocultarla, cambiar su paso y activar el ajuste. Con Alt pulsada se arrastra sin guías.
- **Teclado.** Con el foco en el plano usa las flechas para mover 1 cm, Mayús para mover 10 cm, R para girar y Supr para eliminar. Ctrl + C y Ctrl + V copian y pegan. Ctrl + D duplica. Ctrl o Cmd + Z deshace, Ctrl + Y o Cmd + Mayús + Z rehace. El historial conserva hasta 80 cambios durante la sesión de edición.
- **Encaje automático.** Define la separación entre piezas y decide si permites giros. Examina las alternativas antes de aplicar una. La separación se exige entre objetos y permite tocar las paredes. La validación ordinaria comprueba límites y solapes.
- **Informe imprimible.** Genera una hoja con el plano, las medidas y la lista de objetos. Desde el cuadro de impresión del navegador puedes guardarla como PDF.
- **Compartir por enlace.** El enlace contiene el plano completo. Quien lo abra puede verlo y decidir si lo guarda en su navegador. No hay servidor intermedio.
- **Mis proyectos.** Busca, ordena, renombra, duplica o elimina con confirmación. El guardado se realiza al terminar cada cambio. Si aparece «Sin guardar», exporta el JSON antes de salir y recarga para revisar los datos de otras pestañas.
- **Copias.** El editor descarga SVG, PNG y JSON individual. Configuración exporta una copia ZIP con todos los proyectos en proyectos.json. Importa directamente el ZIP original o un JSON de Encajex, incluidas las copias anteriores. Cada restauración crea copias con claves y fechas nuevas en una transacción. No borra proyectos existentes.

## Demostraciones

Importa [demos.json](data/demos.json) desde Configuración. «Demo · Habitación con estudio» muestra una distribución válida con un armario bloqueado. «Demo · Reto de maletero» comienza con tres bultos superpuestos. Prueba el encaje automático con 2 cm de separación. Ningún ejemplo se inserta en el almacenamiento al iniciar.

## Arquitectura

- HTML semántico, CSS con variables y JavaScript en módulos ES. Las rutas con fragmentos mantienen el historial del navegador. La interfaz reutiliza Lucide, Plus Jakarta Sans y JetBrains Mono desde assets, con sus licencias locales.
- views contiene las secciones HTML. js/ui/views.js las carga en paralelo desde el mismo origen. La plantilla del editor vive en views/editor.html y se clona al abrir un plano. css agrupa los estilos por responsabilidad. Mantén sincronizadas las rutas de service-worker.js al añadir o mover recursos.
- js/core contiene el modelo y sus reglas: furniture (tipos de mueble, símbolos y cajas 3D), openings (huecos y arcos de puerta), passages (pasos estrechos), guides (alineación y distancias), scene (vista 3D en SVG), share (enlace compartido), además de packing (encaje automático), validation y la capa IndexedDB en database.js. La base encajex v1 usa el almacén projects con clave id.
- js/editor representa el espacio mediante SVG y convierte las coordenadas a partir del encuadre visible. Incluye controller, canvas, keyboard, selection y renderer. Los límites y solapes se evalúan en milímetros enteros.
- js/features reúne las pantallas y paneles. js/features/workspace.js es el punto de entrada del editor: monta el plano, las propiedades, la lista de objetos y el espacio. Los informes, la vista 3D y las copias están en sus módulos propios.
- IndexedDB conserva los planos por origen y perfil. LocalStorage guarda el tema. Cambiar de puerto, dominio o navegador cambia el almacenamiento visible. Borrar los datos del sitio puede eliminar los planos. Conserva copias fuera del navegador.

## Modelo de datos

Un proyecto guarda nombre, ancho, fondo, fechas y objetos. Los campos nuevos de 2.0 son opcionales, y un plano de 1.2 se abre sin cambios.

- `height`: alto del espacio en cm. Por defecto 250.
- `passage`: paso mínimo en cm. Si falta o vale 0, no hay avisos de paso.
- `openings`: hasta 20 huecos. Cada uno tiene `type` (`door` o `window`), `wall`, `offset`, `width` y, en puertas, `hinge` y `swing`.

Cada objeto contiene name, width, depth, x, y, color y locked. Puede añadir `kind` (tipo de mueble, por defecto caja), `height` y `turn` (cuartos de giro en sentido horario). Un giro intercambia ancho y fondo.

## Límites

Espacios y objetos rectangulares de 0,1 a 100 000 cm, con una décima de precisión y hasta 150 objetos por plano. El importador admite hasta 50 MB de datos sin comprimir. Se comprueba la posición final, sin simular recorridos, holguras de montaje, vuelcos ni formas irregulares. Los muebles son rectangulares. Los avisos de puertas y pasos son orientativos. El algoritmo de encaje es heurístico y puede omitir soluciones válidas. El enlace compartido contiene todo el plano, y quien lo tenga puede verlo. Las etiquetas pueden resultar pequeñas en planos de proporciones extremas.

## Despliegue estático

Sirve index.html, components.html, manifest.json, service-worker.js y las carpetas assets, css, js, views y data desde la misma carpeta HTTPS. Se puede usar un alojamiento estático gratuito con un origen dedicado. Conserva las rutas relativas y los tipos MIME de módulos, JSON y fuentes. No se necesitan secretos ni servidor de aplicación. Al cambiar recursos revisa la lista de precarga y aumenta la versión de caché. El nuevo trabajador se activa tras cerrar las pestañas de la versión anterior y limpia solo las cachés de Encajex en su ámbito.

## Licencia

El código de Encajex se distribuye bajo la [licencia MIT](LICENSE). Las tipografías y los iconos conservan sus licencias originales en la carpeta assets.
