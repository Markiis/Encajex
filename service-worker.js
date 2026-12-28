const prefix = "encajex:" + self.registration.scope + ":";
const version = prefix + "2.0.0";
const files = [
    "assets/fonts/jetbrains-mono/jetbrains-mono-latin-wght-normal.woff2",
    "assets/fonts/plus-jakarta-sans/plus-jakarta-sans-latin-wght-normal.woff2",
    "assets/icons/favicon.svg",
    "assets/icons/icon-192.png",
    "assets/icons/icon-512.png",
    "assets/icons/lucide/align-center-horizontal.svg",
    "assets/icons/lucide/align-center-vertical.svg",
    "assets/icons/lucide/align-end-horizontal.svg",
    "assets/icons/lucide/align-end-vertical.svg",
    "assets/icons/lucide/align-horizontal-distribute-center.svg",
    "assets/icons/lucide/align-start-horizontal.svg",
    "assets/icons/lucide/align-start-vertical.svg",
    "assets/icons/lucide/align-vertical-distribute-center.svg",
    "assets/icons/lucide/app-window.svg",
    "assets/icons/lucide/armchair.svg",
    "assets/icons/lucide/arrow-left.svg",
    "assets/icons/lucide/arrow-right.svg",
    "assets/icons/lucide/bed-double.svg",
    "assets/icons/lucide/box.svg",
    "assets/icons/lucide/car.svg",
    "assets/icons/lucide/check.svg",
    "assets/icons/lucide/chevron-down.svg",
    "assets/icons/lucide/chevron-left.svg",
    "assets/icons/lucide/chevron-right.svg",
    "assets/icons/lucide/circle-check.svg",
    "assets/icons/lucide/circle-help.svg",
    "assets/icons/lucide/circle-x.svg",
    "assets/icons/lucide/clock.svg",
    "assets/icons/lucide/copy.svg",
    "assets/icons/lucide/door-open.svg",
    "assets/icons/lucide/download.svg",
    "assets/icons/lucide/ellipsis.svg",
    "assets/icons/lucide/file-code.svg",
    "assets/icons/lucide/file-image.svg",
    "assets/icons/lucide/file-json.svg",
    "assets/icons/lucide/file-text.svg",
    "assets/icons/lucide/folder-open.svg",
    "assets/icons/lucide/folder.svg",
    "assets/icons/lucide/grid-2x2.svg",
    "assets/icons/lucide/house.svg",
    "assets/icons/lucide/info.svg",
    "assets/icons/lucide/layers.svg",
    "assets/icons/lucide/list.svg",
    "assets/icons/lucide/lock-open.svg",
    "assets/icons/lucide/lock.svg",
    "assets/icons/lucide/maximize.svg",
    "assets/icons/lucide/menu.svg",
    "assets/icons/lucide/minimize.svg",
    "assets/icons/lucide/minus.svg",
    "assets/icons/lucide/monitor.svg",
    "assets/icons/lucide/moon.svg",
    "assets/icons/lucide/mouse-pointer-2.svg",
    "assets/icons/lucide/move.svg",
    "assets/icons/lucide/package.svg",
    "assets/icons/lucide/pencil.svg",
    "assets/icons/lucide/plus.svg",
    "assets/icons/lucide/printer.svg",
    "assets/icons/lucide/redo-2.svg",
    "assets/icons/lucide/rotate-3d.svg",
    "assets/icons/lucide/rotate-ccw.svg",
    "assets/icons/lucide/rotate-cw.svg",
    "assets/icons/lucide/ruler.svg",
    "assets/icons/lucide/save.svg",
    "assets/icons/lucide/scan.svg",
    "assets/icons/lucide/search.svg",
    "assets/icons/lucide/settings.svg",
    "assets/icons/lucide/share-2.svg",
    "assets/icons/lucide/sliders-horizontal.svg",
    "assets/icons/lucide/smartphone.svg",
    "assets/icons/lucide/sofa.svg",
    "assets/icons/lucide/sparkles.svg",
    "assets/icons/lucide/square-dashed-mouse-pointer.svg",
    "assets/icons/lucide/square.svg",
    "assets/icons/lucide/sun.svg",
    "assets/icons/lucide/trash-2.svg",
    "assets/icons/lucide/triangle-alert.svg",
    "assets/icons/lucide/undo-2.svg",
    "assets/icons/lucide/upload.svg",
    "assets/icons/lucide/warehouse.svg",
    "assets/icons/lucide/x.svg",
    "assets/icons/lucide/zoom-in.svg",
    "assets/icons/lucide/zoom-out.svg",
    "assets/logo/isotipo.svg",
    "assets/logo/logo-dark.svg",
    "assets/logo/logo-monochrome.svg",
    "assets/logo/logo.svg",
    "components.html",
    "css/animations.css",
    "css/components-buttons.css",
    "css/components-cards.css",
    "css/components-feedback.css",
    "css/components-forms.css",
    "css/components-icons.css",
    "css/components.css",
    "css/editor.css",
    "css/fonts.css",
    "css/home-intro.css",
    "css/home-modes.css",
    "css/home-recent.css",
    "css/home-templates.css",
    "css/home.css",
    "css/layout.css",
    "css/pages.css",
    "css/print.css",
    "css/reset.css",
    "css/responsive.css",
    "css/showcase.css",
    "css/variables.css",
    "data/demos.json",
    "data/objects.json",
    "data/templates.json",
    "index.html",
    "js/app.js",
    "js/config.js",
    "js/core/backup-zip.js",
    "js/core/database.js",
    "js/core/furniture.js",
    "js/core/geometry.js",
    "js/core/guides.js",
    "js/core/openings.js",
    "js/core/packing.js",
    "js/core/passages.js",
    "js/core/scene.js",
    "js/core/share.js",
    "js/core/validation.js",
    "js/editor/canvas.js",
    "js/editor/collisions.js",
    "js/editor/controller.js",
    "js/editor/history.js",
    "js/editor/keyboard.js",
    "js/editor/renderer.js",
    "js/editor/selection.js",
    "js/features/auto-fit.js",
    "js/features/backup.js",
    "js/features/catalog.js",
    "js/features/export.js",
    "js/features/home.js",
    "js/features/library.js",
    "js/features/objects.js",
    "js/features/projects.js",
    "js/features/properties.js",
    "js/features/quick-check.js",
    "js/features/recent-projects.js",
    "js/features/report.js",
    "js/features/share-dialog.js",
    "js/features/shared.js",
    "js/features/space.js",
    "js/features/templates.js",
    "js/features/view3d.js",
    "js/features/workspace.js",
    "js/showcase.js",
    "js/ui/dialog.js",
    "js/ui/icon.js",
    "js/ui/modal.js",
    "js/ui/navigation.js",
    "js/ui/preview.js",
    "js/ui/theme-init.js",
    "js/ui/theme.js",
    "js/ui/thumbnail.js",
    "js/ui/toast.js",
    "js/ui/views.js",
    "manifest.json",
    "views/create.html",
    "views/editor.html",
    "views/help.html",
    "views/hero.html",
    "views/modes.html",
    "views/projects.html",
    "views/quick.html",
    "views/recent.html",
    "views/settings.html",
    "views/shared.html",
    "views/templates.html"
];
const urls = new Set(files.map((path) => new URL(path, self.registration.scope).href));
self.addEventListener("install", (event) =>
    event.waitUntil(
        caches
            .open(version)
            .then((cache) =>
                cache.addAll(files.map((path) => new Request(path, { cache: "reload" })))
            )
    )
);
self.addEventListener("activate", (event) =>
    event.waitUntil(
        (async () => {
            for (const key of await caches.keys())
                if (key.startsWith(prefix) && key !== version) await caches.delete(key);
            await self.clients.claim();
        })()
    )
);
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") return;
    const url = new URL(event.request.url);
    url.search = "";
    url.hash = "";
    if (url.href === self.registration.scope) url.pathname += "index.html";
    if (!urls.has(url.href)) return;
    event.respondWith(
        (async () => {
            const cache = await caches.open(version);
            try {
                const response = await fetch(event.request);
                if (response.ok) await cache.put(url.href, response.clone()).catch(() => {});
                return response;
            } catch {
                return (await cache.match(url.href)) || Response.error();
            }
        })()
    );
});
