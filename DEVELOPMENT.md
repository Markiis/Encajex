# Encajex · Registro de desarrollo

Base limpia 20bd1ff. Las siete rutas existían. Faltaban la previsualización, los cálculos, el editor y la persistencia. Los dos archivos de pruebas estaban vacíos. Live Server respondió en 5501 tras abrir VS Code. El último bloque indica el punto de reanudación. Quedan las fases posteriores y la revisión manual hasta que se indique lo contrario.

### 3.6 · Conecta la vista previa a plantillas y dimensiones

Archivos y módulos afectados · js/features/projects.js js/ui/preview.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 3.6 · npm run lint, npm run lint:css y npm test correctos.
### 4 · Calcula encaje en planta y altura con giro y márgenes

Archivos y módulos afectados · js/core/geometry.js js/features/quick-check.js tests/geometry.test.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 4 · npm run lint, npm run lint:css y npm test correctos.
### 5,6,7,8,9,10 · Implementa lienzo SVG, edición, precisión, colisiones e historial reutilizables

Archivos y módulos afectados · js/editor/collisions.js tests/collisions.test.js js/editor/history.js js/editor/renderer.js js/editor/drag.js js/editor/controller.js tests/history.test.js css/editor.css. Coste acumulado 0 €. Validación técnica en curso.
Stylelint detectó separación de reglas tras formatear el CSS. Corregida con --fix.
Fase 5 · npm run lint, npm run lint:css y npm test correctos.
Fase 6 · npm run lint, npm run lint:css y npm test correctos.
Fase 7 · npm run lint, npm run lint:css y npm test correctos.
Fase 8 · npm run lint, npm run lint:css y npm test correctos.
Fase 9 · npm run lint, npm run lint:css y npm test correctos.
Fase 10 · npm run lint, npm run lint:css y npm test correctos.
### 11 · Añade transacciones IndexedDB y migración inicial

Archivos y módulos afectados · js/core/database.js . Coste acumulado 0 €. Validación técnica en curso.
Fase 11 · npm run lint, npm run lint:css y npm test correctos.
### 12 · Conecta proyectos locales, búsquedas, miniaturas y autoguardado

Archivos y módulos afectados · js/features/library.js js/app.js js/features/projects.js js/features/recent-projects.js index.html. Coste acumulado 0 €. Validación técnica en curso.
Fase 12 · npm run lint, npm run lint:css y npm test correctos.
### 13 · Integra catálogo filtrable y medidas editables

Archivos y módulos afectados · data/objects.json js/features/catalog.js js/features/library.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 13 · npm run lint, npm run lint:css y npm test correctos.
### 14 · Exporta SVG, PNG y archivos JSON con restauración transaccional

Archivos y módulos afectados · js/core/validation.js js/features/export.js js/features/backup.js tests/backup.test.js js/features/library.js index.html. Coste acumulado 0 €. Validación técnica en curso.
Fase 14 · npm run lint, npm run lint:css y npm test correctos.
### 15 · Busca alternativas con separación, bloqueos y vista previa reversible

Archivos y módulos afectados · js/features/auto-fit.js tests/fit.test.js js/features/library.js css/editor.css. Coste acumulado 0 €. Validación técnica en curso.
Fase 15 · npm run lint, npm run lint:css y npm test correctos.
Chrome aislado en Live Server · 7 vistas a 320, 390, 768 y 1280 px sin desbordamiento de documento. Recarga conservó dos objetos y X=1. Detectada doble carga responsive y menú móvil en escritorio.
### 16 · Mejora controles táctiles, acceso al encaje y navegación adaptable

Archivos y módulos afectados ·  js/editor/controller.js css/responsive.css index.html. Coste acumulado 0 €. Validación técnica en curso.
Fase 16 · npm run lint, npm run lint:css y npm test correctos.
### 17 · Añade instalación y caché sin conexión limitada a Encajex

Archivos y módulos afectados · manifest.json service-worker.js assets/icons/icon-192.png assets/icons/icon-512.png index.html js/app.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 17 · npm run lint, npm run lint:css y npm test correctos.
Chrome local · tema claro y oscuro, arrastre de ratón y tacto simulado, cuatro alternativas, aplicar, deshacer y rehacer, descargas y CRUD. Falló recarga offline con fragmento. Se normalizaron hash y consulta y se verificó la recuperación de editor, catálogo y plantillas sin red. Prettier no interpreta PNG, se comprueban como imágenes. El autoguardado ahora valida la revisión en una transacción.
### 18 · Protege escrituras concurrentes, corrige recarga sin red y valida contraste

Archivos y módulos afectados · tests/contrast.test.js js/editor/controller.js js/core/database.js js/features/library.js js/features/projects.js js/app.js css/variables.css package.json service-worker.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 18 · npm run lint, npm run lint:css y npm test correctos.
Prueba de restauración con el JSON descargado · dos objetos recuperados y copia independiente. Se rechazó una escritura obsoleta tras dos cambios consecutivos. Se mantienen los nodos de propiedades para no perder la tabulación.
### 18 · Conserva el foco entre propiedades y mejora los controles del editor

Archivos y módulos afectados ·  js/editor/controller.js js/editor/renderer.js. Coste acumulado 0 €. Validación técnica en curso.
Fase 18 · npm run lint, npm run lint:css y npm test correctos.
Fase actual 19 · candidata local a portfolio. Implementadas las fases 3.6 a 19. Pendiente comprobar la instalación en dispositivos físicos y navegadores distintos de Chrome. Límites documentados en README · geometría rectangular, giro horizontal, 150 objetos, heurística acotada y copias importables hasta 50 MB. Sin publicación ni servicios externos. Coste 0 €.
### 19 · Prepara Encajex 1.0, ejemplos comprobados y documentación de portfolio

Archivos y módulos afectados · data/demos.json README.md tests/demo.test.js js/config.js package.json package-lock.json service-worker.js index.html. Coste acumulado 0 €. Validación técnica en curso.
Fase 19 · npm run lint, npm run lint:css y npm test correctos.

## Cierre local · 1.0.0

Fases 3.6–19 implementadas. Se corrigió la versión accidental de yocto-queue en package-lock.json y se comprobó que solo cambia la versión raíz respecto a 20bd1ff. npm ls --depth=0, npm run lint, npm run lint:css, npm test (15 pruebas) y git diff --check correctos. En Chrome se repitió la creación, recarga, encaje, historial y recuperación offline. El paquete estático contiene los 113 recursos de precarga. El ZIP se entrega aparte, sin publicar.

Pendiente de validación externa · instalación real como PWA, dispositivos físicos, lector de pantalla y navegadores distintos de Chrome. Coste acumulado 0 €.

## 1.1.0 · 16 de diciembre de 2026

**Estado actual** · Fases 16 a 19 revisadas sobre la versión 1.0.0, base limpia 834a14b. Validación local en Windows con Live Server en el puerto 5501. Coste adicional y acumulado 0 €. Sin publicación, nuevas dependencias ni migración de los proyectos.

### Organización y cambios

- index.html queda en 151 líneas. Las vistas se reparten en diez fragmentos de views, cuatro para Inicio y seis para las demás pantallas. js/ui/views.js los carga en paralelo, informa del estado de carga y permite reintentar ante un error.
- css/home.css y css/components.css conservan sus rutas públicas y separan los estilos en nueve hojas temáticas. css/layout.css añade el enlace de salto al contenido.
- views/editor.html agrupa la plantilla de controles, catálogo, encaje y exportación. js/editor/controls.js prepara campos, controller.js coordina edición y js/core/packing.js aísla el algoritmo. js/ui/icon.js y thumbnail.js reúnen utilidades compartidas. Se retiraron once archivos de cero bytes sin implementación y sus referencias de caché.
- data/templates.json, js/features/templates.js y css/components-icons.css usan el SVG local warehouse de Lucide para Garaje. Maletero conserva car. Se verificaron ambas máscaras y la apertura de Garaje con ancho 600 cm y foco en el encabezado.
- js/ui/navigation.js dirige el foco al título al cambiar de vista. js/features/library.js identifica el proyecto en los botones. El plano comunica selección, bloqueo, dimensiones y coordenadas. El diálogo de propuestas incluye una descripción textual y deja de depender exclusivamente del dibujo.
- Las medidas del espacio y del objeto tenían nombres accesibles idénticos. En views/quick.html y create.html se añadió contexto y unidad. js/features/quick-check.js enfoca el resultado y evita anuncios repetidos al escribir. Se redujeron avisos del guardado durante los movimientos.

### Comprobaciones realizadas

- **PWA en Chrome 158**. Sin errores de instalabilidad. Instalación temporal en perfil aislado, lanzamiento en ventana propia con modo independiente, ocho plantillas y Service Worker activo. Se verificó el modo standalone en Chrome con ventana, ya que las pruebas sin interfaz no lo reflejaban. Se retiró la instalación de prueba.
- **Narrador de Windows en la PWA**. Prueba real de voz y tabulación en Comprobación rápida. Antes, el Narrador decía «Alto, opcional» sin contexto. Después se escuchó «Fondo del objeto, en centímetros». Se revisaron los seis nombres en el árbol de accesibilidad y se cerró el lector. El resto del editor tiene comprobaciones de teclado y semántica, sin revisión auditiva exhaustiva.
- **Edge 159 y Brave con Chromium 159**. Se probaron las siete rutas a 320, 390, 768 y 1280 px sin desbordamiento horizontal de documento. Comprobación rápida con giro, creación desde plantilla, catálogo, persistencia tras recarga, encaje automático, deshacer, rehacer, cambio de tema claro y recuperación sin red del plano con dos objetos y ocho plantillas. Precarga de 127 recursos.
- **Chrome**. Creación, movimiento por teclado, ratón y tacto simulado, descargas SVG, PNG y JSON, renombrado, búsqueda, duplicación, borrado de un duplicado de prueba, restauración independiente y rechazo de escritura obsoleta. Solo se usaron datos de prueba en perfiles aislados.
- **Calidad**. npm run lint y npm run lint:css sin errores. npm test con 19 pruebas correctas. tests/interface.test.js cubre recursos locales, iconos diferenciados, estructura de fragmentos y nombres de medidas.

### Alcance pendiente

Chrome, Brave y Edge comparten Chromium. Queda ampliar las pruebas a Firefox y Safari, móviles físicos y otros lectores como NVDA y VoiceOver. Las comprobaciones de voz son parciales y no constituyen una certificación WCAG. Para publicar en el futuro hay que incluir views en el alojamiento estático.

## 1.1.1 · 16 de diciembre de 2026

**Fase actual** · Revisión de compatibilidad y accesibilidad tras 1.1.0, base fcd3359. Trabajo local y coste acumulado de 0 €. Playwright y axe-core se usaron en una carpeta temporal ajena al repositorio, sin añadir dependencias de ejecución ni cambiar la configuración de Live Server.

### Incidencias reproducidas y corregidas

- Al recargar #inicio, js/ui/navigation.js daba foco al h1 y aparecía un marco violeta. La carga inicial respeta el foco del navegador. Los cambios de pantalla posteriores siguen enfocando el título y se conserva el contorno de teclado.
- El archivo views/modes.html tenía el contenido completo. Live Server 5.7.10 insertaba la recarga en los dos cierres SVG pero solo contaba una inserción al calcular la longitud de respuesta. El navegador recibía la segunda tarjeta cortada. El fragmento usa un único cierre body prioritario para la inyección. js/ui/views.js elimina scripts de la sección antes de montarla y comunica fallos de carga a js/app.js sin rechazos de promesas sin gestionar.
- Se comprobó visualmente que «Crea y experimenta» vuelve a mostrar Planificador visual, descripción, tres prestaciones y Crear distribución. tests/navigation.test.js cubre el foco inicial y la estructura de la tarjeta.
- En WebKit las máscaras con URL indirecta mediante variable CSS aparecían vacías. css/components-icons.css aplica ahora las URL directamente. Revisados el menú, los controles y las marcas de la tarjeta.
- La auditoría encontró etiquetas que ocultaban parte del texto visible y un salto de h1 a h3 en Mis proyectos. js/features/templates.js y recent-projects.js conservan el contenido visible como nombre accesible. library.js usa h2 en la biblioteca, h3 en Inicio, anuncia el recuento en views/projects.html y recupera el foco tras las acciones.
- Se reforzó el contraste del pie en css/layout.css tras detectar una lectura de 2,8 a 1 al cambiar al tema oscuro en WebKit. css/responsive.css incluye desplazamiento bajo la cabecera fija, límite de altura del menú, controles táctiles y colores forzados. El menú móvil enfoca su primer enlace y Escape devuelve el foco al botón.
- En js/editor/controller.js, renderer.js y views/editor.html se identifican objetos bloqueados o en conflicto, se describen las dimensiones del plano y se permite desplazar la vista con Ctrl y flechas sin cambiar el objeto. Actualizadas la versión y la caché del Service Worker.

### Validación

- Live Server en 127.0.0.1:5501. Firefox 162 y Chrome 158 de escritorio a 1280 × 720, WebKit 27.2 con perfiles iPhone 13 a 390 × 664 e iPad Mini a 768 × 1024 y Chrome con emulación de Pixel 7 a 412 × 839. Se usaron perfiles de navegador aislados.
- Comprobadas recarga en Inicio, tarjeta y botón, navegación, creación, catálogo, persistencia, teclas de movimiento y desplazamiento, conflictos, propuesta automática, comprobación con giro, cambio de tema y recarga sin red. En perfiles táctiles se comprobó también el menú y la reapertura del proyecto. Sin red, el canal de recarga propio de Live Server se desconecta como es esperable y la aplicación sigue disponible.
- Se ejecutaron npm run lint, npm run lint:css y npm test. Las 21 pruebas pasaron.
- axe-core examinó 17 estados por perfil en los cinco entornos, incluidas las siete pantallas en ambos temas, el diálogo y el resultado. La pasada final terminó con cero infracciones detectadas en 85 análisis. Para movimiento reducido, css/reset.css desactiva las transiciones en lugar de aplicarlas a todas las propiedades durante una fracción de milisegundo. Se verificaron 40 cambios de tema en WebKit con y sin esta preferencia. Se corrigieron los avisos de ESLint en la prueba de navegación y de Stylelint en el pie antes del cierre.

### Limitaciones

No había un dispositivo móvil físico disponible ni acceso a Safari nativo en Windows. WebKit y los perfiles táctiles son emulaciones. No se verificaron en hardware los gestos ni la instalación móvil. Las auditorías automáticas y las pruebas de teclado complementan la lectura con Narrador de 1.1.0, sin certificar cumplimiento integral de WCAG. Pendientes Safari en Apple, VoiceOver y TalkBack en dispositivos físicos.

## 1.2.0 · Cierre local · 16 de diciembre de 2026

- Nuevo eslogan «Siempre hay hueco para un último cambio» en portada, pie, títulos, Configuración, manifiesto y README. Ajustes en css/home-intro.css y css/responsive.css para equilibrar las líneas y mantener el menú dentro de la pantalla a 320 px.
- Configuración descarga una copia ZIP con fecha y una entrada proyectos.json. js/core/backup-zip.js usa DEFLATE nativo cuando resulta más pequeño, con alternativa sin compresión. La lectura comprueba estructura, nombre, tamaño, CRC y formato de datos. Límite de 50 MB sin comprimir. Se admite el ZIP original de Encajex y los JSON anteriores. El editor conserva SVG, PNG y JSON individual. Se actualizó la precarga offline.
- Pruebas en Chrome, Firefox y WebKit. En cada entorno se importaron dos demos JSON, se descargó el ZIP y se restauró sin conexión. Se comprobaron cuatro proyectos tras restaurar y la descarga de un JSON individual. Windows pudo abrir los tres ZIP y leer ambos proyectos. Sin desbordamiento de portada a 320, 390, 768, 1024 y 1280 px.
- tests/zip.test.js cubre restauración, tildes, archivos dañados, tamaño y compatibilidad anterior. ESLint, Stylelint y 25 pruebas correctas. Coste acumulado 0 €. Sin publicación. Persisten las limitaciones de dispositivos físicos y Safari nativo documentadas en 1.1.1.

## 2.0.0 · 28 de diciembre de 2026

### Cambios principales

- Catálogo de 55 objetos en data/objects.json, con tipo (`kind`) y altura. js/core/furniture.js dibuja cada tipo en el plano y en 3D.
- Puertas y ventanas en js/core/openings.js. Una puerta queda bloqueada si un mueble invade su barrido o la franja de paso. Tocar el borde no bloquea.
- Paso mínimo en js/core/passages.js. Solo avisa de huecos entre 30 cm y el paso definido.
- Guías de alineación y distancias libres en js/core/guides.js. Se calculan en milímetros enteros.
- Vista 3D orbitable en js/core/scene.js y js/features/view3d.js. No modifica el proyecto.
- Enlace compartido en js/core/share.js. El plano se codifica dentro del propio enlace, sin servidor.
- Informe imprimible en js/features/report.js y css/print.css.
- Diálogos propios en js/ui/dialog.js, sin alert, confirm ni prompt.
- Editor montado desde js/features/workspace.js. Se eliminan js/editor/controls.js y js/editor/drag.js.
- Los campos nuevos de Proyecto son opcionales. databaseVersion sigue en 1 y el formato de copia en `encajex: 1`.

### Pruebas

- 60 pruebas de Node correctas. ESLint y Stylelint sin errores.
- En Chromium se comprobó edición, dos pestañas, copiar objetos entre proyectos, enlace compartido, recarga sin conexión, copia ZIP y restauración, apertura de un plano con formato 1.2 y generación de PDF desde el informe.

### Sin comprobar

Safari, Firefox, móviles físicos y lector de pantalla en esta versión.
