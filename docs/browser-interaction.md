# Interacción y zoom real

`tests/e2e/browser-zoom.spec.ts` verifica zoom real al 200 % con Chromium completo
(`channel: "chromium"`) y una extensión local en perfiles desechables. No
sustituirlo por `font-size`, CSS `zoom` o pinch zoom, ni instalar la extensión en
el perfil habitual.

Cubre páginas públicas, taller, cierre/repaso con sesión, Configuración y vistas
administrativas de una cuenta temporal. Los recorridos de interfaz, controles,
movimiento y currículo viven en `tests/e2e/`.

Límites: no certifica WCAG, lectores de pantalla, dispositivos físicos ni
ejecución real de Piston. Las capturas y resultados son temporales y no se
versionan.
