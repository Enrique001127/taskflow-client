# TaskFlow Client

Tablero para gestionar tareas con prioridad, estado y fecha límite. Hecho con Vue 3, Pinia y Tailwind CSS.

- Crear, editar y borrar tareas, con opción de deshacer.
- Tres estados: pendiente, en curso y hecha.
- Búsqueda y filtro por prioridad.
- Español e inglés, y modo oscuro según el sistema.
- Las tareas se guardan en `localStorage`: no hay servidor ni cuentas.

## Desarrollo

Usar Node.js 22.12 o posterior.

```sh
npm ci
npm run dev
npm test
npm run build
```

`npm run build -- --mode single` genera un único `dist/index.html` que se abre sin servidor.
