# Córdoba Adventure 2027
PWA sin dependencias ni compilación. `viaje-cordoba-2027.json` es PRIVADO: no lo subas, ni `seed.py`.

## Probar en la PC
`python3 -m http.server 8000` y abrir http://localhost:8000

## Publicar gratis (GitHub Pages)
1. Crear un repositorio público.
2. Subir SOLO: index.html, app.js, sw.js, manifest.webmanifest, icon-192.png, icon-512.png, plantilla.json, README.md, .gitignore.
3. Settings > Pages > Deploy from a branch > main / root. Abrir la dirección https que muestra.

## En cada celular (con internet)
1. Android (Chrome): menú ⋮ > Instalar app. iPhone (Safari): Compartir > Agregar a inicio.
2. Abrir desde el ícono y AHÍ importar el JSON privado (en iPhone, Safari y la app instalada pueden no compartir datos).
3. Cerrar y reabrir una vez, tocar «Comprobar modo sin conexión», activar modo avión y probar.

## Sincronizar
Más > Exportar respaldo, enviar el archivo al otro celular, importarlo. Para cada registro gana la edición más reciente; antes de combinar se listan los reemplazos. Depende del reloj de cada celular. No es sincronización en vivo.

## Actualizar
Cambiar `ca-v1` en sw.js al publicar cambios; los datos quedan en IndexedDB.
