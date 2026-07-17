# Prompt para opencode

Quiero crear una pantalla en Angular para nuestra app CineHub llamada algo como
"¿Cómo se sienten hoy?" (mood picker), donde cada usuario elige un ícono/avatar
representando a un personaje de película, dentro de una temática de "parejas
icónicas del cine".

## Comportamiento esperado

- La pantalla muestra dos columnas: **Personajes masculinos** a la izquierda y
  **Personajes femeninos** a la derecha.
- Arriba de todo, un título/subtítulo divertido: **"¿Cómo se sienten hoy?"**
- Cada personaje se muestra como un ícono/avatar circular con su nombre debajo,
  y el título de la película en texto más chico (subtítulo, gris, itálica).
- **Restricción de selección por usuario:**
  - El usuario **Santi** solo puede seleccionar personajes de la columna
    masculina (el resto queda deshabilitado/atenuado para él).
  - El usuario **Kiara** solo puede seleccionar personajes de la columna
    femenina (el resto queda deshabilitado/atenuado para ella).
  - Esto depende de qué usuario esté logueado (usar el mismo mecanismo de auth
    que ya tenemos para identificar user actual).
- Al seleccionar un ícono, debe quedar visualmente destacado (borde, escala o
  glow) y disparar un evento/callback con el personaje elegido (para más
  adelante guardar el "mood" o usarlo como avatar en el perfil).

## Listado de personajes (pares por película)

| Personaje masculino | Personaje femenino | Película |
|---|---|---|
| Nick Dunne | Amy Dunne | Gone Girl |
| Sebastian | Mia | La La Land |
| Mark | Anna | Possession |
| Tom | Summer | (500) Days of Summer |
| Billy | Layla | Buffalo '66 |
| Noah | Allie | The Notebook |
| Jesse | Celine | Before Sunrise |

## Requerimientos técnicos

- Componente standalone de Angular (`character-picker` o similar), dentro de
  `shared/components/` ya que puede reutilizarse en otras pantallas (perfil,
  configuración).
- Los datos de personajes deben vivir en un archivo de configuración/constante
  tipado en TypeScript (ej. `character-icons.data.ts`), no hardcodeados en el
  HTML, para poder mantenerlos fácil.
- Para los íconos, usar imágenes placeholder o ilustraciones genéricas (no
  fotos reales de actores ni material con copyright de los estudios) —
  idealmente avatares ilustrados/generados o iniciales estilizadas por ahora,
  reemplazables después.
- Diseño responsive: en mobile, las dos columnas pasan a apilarse verticalmente
  (masculinos arriba, femeninos abajo, o viceversa).
- Mantener consistencia con la paleta oscura tipo Letterboxd que venimos usando
  en el resto de la app.

## Qué necesito que hagas

1. Generar el componente `character-picker` con su HTML, SCSS y TS.
2. Generar el archivo de datos tipado con los 7 pares de personajes.
3. Implementar la lógica de restricción de selección según el usuario logueado
   (Santi → masculinos, Kiara → femeninos).
4. Emitir un evento `characterSelected` con el personaje elegido para que el
   componente padre lo consuma.