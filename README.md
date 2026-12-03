# Info Infierno — Club Atlético Independiente

Sitio web informativo, galería de ídolos y tienda interactiva dedicada al **Club Atlético Independiente**.

> Proyecto desarrollado en el marco del curso **TalentoTech — Front End JS** (2026).

---

## Acerca del proyecto

**Info Infierno** reúne en una experiencia web temática información institucional, ubicaciones, formulario de contacto/asociación, un recorrido por figuras históricas y una tienda online con carrito funcional:

* **Inicio (`index.html`):** Portada con hero principal, reseña histórica y deportiva del club, mapas embebidos de Google Maps y formulario para hacerse socio o enviar consultas con validación en JavaScript y envío asíncrono mediante Formspree.
* **Ídolos (`pages/idolos.html`):** Carrusel interactivo con fichas biográficas, estadísticas y logros de 10 referentes históricos del club.
* **Tienda (`pages/tienda.html`):** Catálogo cargado dinámicamente desde un archivo JSON, carrito de compras persistente con `localStorage`, cálculo de subtotales y total formateado en pesos argentinos (`es-AR`), badge contador y sección de reseñas.

---

## Estructura del proyecto

```text
InfoInfierno/
├── css/
│   └── styles.css          # Estilos generales, layout, carrusel, tienda y media queries
├── data/
│   └── productos.json      # Catálogo de indumentaria y accesorios del club
├── img/                    # Imágenes del sitio, ídolos y productos
├── js/
│   └── script.js           # Validación de formulario, fetch de productos y lógica del carrito
├── pages/
│   ├── idolos.html         # Sección de ídolos históricos
│   └── tienda.html         # Tienda online y carrito de compras
└── index.html              # Página principal (Inicio, El Club, Ubicación y Asóciate)
```

**Desarrollado por Leandro Seoane | Curso Talento Tech - Front End JS 2026**
