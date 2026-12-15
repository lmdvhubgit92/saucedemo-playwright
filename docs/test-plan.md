# Test Plan — SauceDemo E2E Automation Suite

## 1. Objetivo y Contexto
Validar de forma automatizada los flujos críticos de negocio de la tienda web **SauceDemo** (autenticación, navegación de catálogo, gestión de carrito y checkout), asegurando estabilidad, velocidad de ejecución en CI/CD y trazabilidad ante fallos.

- **Aplicación bajo prueba (AUT):** SauceDemo (`https://www.saucedemo.com`)
- **Tipo de pruebas:** End-to-End (E2E) UI funcionales y de control de acceso.
- **Stack técnico:** Playwright + TypeScript, Page Object Model (POM) + Custom Fixtures, GitHub Actions (CI/CD), exploración asistida con Playwright MCP / CLI.

---

## 2. Alcance (Scope)

### En alcance (In-Scope)
- **Autenticación y sesión:** Login exitoso (`standard_user`), credenciales inválidas, campos vacíos, usuario bloqueado (`locked_out_user`), logout y protección de rutas internas sin sesión activa.
- **Catálogo e inventario:** Visualización de productos, detalle de producto, ordenamiento (por nombre A-Z / Z-A y por precio menor-mayor / mayor-menor).
- **Carrito de compras:** Agregar y quitar ítems desde el catálogo y desde el carrito, actualización del contador (*badge*), persistencia del estado entre vistas.
- **Flujo de Checkout:** Validación de campos obligatorios (Nombre, Apellido, Código Postal), cálculo de subtotal, impuestos (*tax*) y total, confirmación final de compra.

### Fuera de alcance (Out-of-Scope)
- Pruebas de carga, estrés o rendimiento (*performance testing*).
- Pruebas de seguridad ofensiva (XSS, SQLi).
- Validación de bugs intencionales de usuarios especiales de demo (ej. `problem_user` o `visual_user`), salvo que se agregue una suite exploratoria aparte documentada como hallazgos.

---

## 3. Estrategia de Pruebas y Arquitectura
- **Pirámide y prioridad:** Priorizar los flujos de mayor impacto en el negocio (*Smoke / Critical Path*) para que corran en cada Push/PR, y la regresión completa en merges a `main` o ejecuciones programadas.
- **Independencia y velocidad (`storageState`):**
  - Los tests de **Login** probarán la UI de autenticación directamente.
  - Los tests de **Catálogo, Carrito y Checkout** reutilizarán sesión autenticada mediante un proyecto `setup` (`storageState`) para no repetir el login en cada test.
- **Locators y estabilidad:** Uso estricto de locators accesibles (`getByRole`, `getByPlaceholder`, `getByText`) y `data-test` de la aplicación cuando sea necesario. Cero esperas fijas (`waitForTimeout`).
- **Uso de Playwright MCP / CLI en el proceso:**
  - Se utilizará **Playwright MCP** o **Playwright CLI** en la fase de exploración para inspeccionar el árbol de accesibilidad, validar selectores resilientes y prototipar flujos antes de consolidarlos en Page Objects y specs deterministas.

---

## 4. Matriz de Cobertura y Riesgos

| ID | Módulo / HU | Escenario de Prueba | Prioridad | Tipo / Tag | Riesgo que mitiga |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | HU-01 Auth | Login exitoso con `standard_user` | Alta (P1) | `@smoke` | Bloqueo total de acceso al sistema |
| **TC-02** | HU-01 Auth | Login fallido con contraseña incorrecta | Alta (P1) | `@regression` | Fallo en validación de credenciales |
| **TC-03** | HU-01 Auth | Login con usuario bloqueado (`locked_out_user`) | Alta (P1) | `@regression` | Acceso indebido de cuentas restringidas |
| **TC-04** | HU-01 Auth | Acceso directo a `/inventory.html` sin sesión | Media (P2) | `@regression` | Exposición de rutas privadas sin auth |
| **TC-05** | HU-01 Auth | Cierre de sesión (Logout) desde menú lateral | Media (P2) | `@regression` | Persistencia insegura de sesión |
| **TC-06** | HU-02 Catálogo | Ordenamiento por precio (Low to High y High to Low) | Media (P2) | `@regression` | Errores de filtrado/visualización de precios |
| **TC-07** | HU-02 Catálogo | Ordenamiento por nombre (A to Z y Z to A) | Baja (P3) | `@regression` | Errores de ordenamiento alfabético |
| **TC-08** | HU-03 Carrito | Agregar múltiples productos y verificar contador | Alta (P1) | `@smoke` | Pérdida de ítems seleccionados |
| **TC-09** | HU-03 Carrito | Eliminar productos desde catálogo y desde carrito | Media (P2) | `@regression` | Desincronización del estado del carrito |
| **TC-10** | HU-04 Checkout | Compra completa (E2E) y validación de totales | Alta (P1) | `@smoke` | Imposibilidad de completar ventas |
| **TC-11** | HU-04 Checkout | Validación de campos obligatorios en Checkout Step 1 | Media (P2) | `@regression` | Órdenes incompletas sin datos de envío |

---

## 5. Entornos, Navegadores y Estrategia CI/CD
- **Navegadores:** Chromium (principal en PRs para feedback rápido), Firefox y WebKit (en ejecución completa / nightly o release).
- **Gestión de datos y secretos:** Credenciales gestionadas mediante variables de entorno (`.env` en local, *GitHub Secrets* en CI) con un `.env.example` versionado.
- **Evidencias y depuración:**
  - `trace: 'on-first-retry'`
  - `screenshot: 'only-on-failure'`
  - `video: 'retain-on-failure'`
  - Publicación automática del **Playwright HTML Report** como artefacto en GitHub Actions en cada ejecución (`if: always()`).

---

## 6. Criterios de Entrada y Salida (Entry / Exit Criteria)
- **Criterios de entrada:** URL de SauceDemo disponible, entorno Node.js LTS configurado, dependencias instaladas y variables de entorno definidas.
- **Criterios de salida (Definition of Done de la suite):**
  - 100% de los casos `@smoke` aprobados en CI.
  - 0 *flaky tests* sin investigar (ningún test depende del orden de ejecución ni de tiempos fijos).
  - Código revisado con linter/formatter (ESLint + Prettier) y documentación actualizada en `README.md` y `docs/test-plan.md`.