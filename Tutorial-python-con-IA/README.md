# Tutorial introductorio de Python

**Nombre del proyecto:** tutorial-python

**Nombre del estudiante:** Aaron David Rafael Montaño

## Descripción de la actividad

Elaboración de un tutorial introductorio de Python dirigido a estudiantes universitarios sin experiencia previa en programación. El contenido presenta trece temas con explicaciones breves, ejemplos y un ejercicio integrador. Se entrega en Markdown y como una página web con HTML5 semántico. En la primera etapa se desarrolló la estructura sin CSS ni JavaScript; en la segunda se incorporó CSS interno y un diseño responsive con enfoque mobile first, ajustes para orientación vertical y horizontal, laptop e impresión. La página se mantiene en un único archivo HTML, sin JavaScript ni librerías externas.

## Archivos del proyecto

- `README.md`: identificación, descripción de la actividad y prompts utilizados.
- `contenido.md`: contenido del tutorial en Markdown.
- `index.html`: el mismo tutorial como página web responsive, con navegación interna y CSS integrado.

Para consultar la página, abre `index.html` en un navegador. No requiere servidor ni instalación de dependencias. Los ejemplos se muestran como texto; para ejecutarlos debes utilizar Python.

## Prompt 1: generación del tutorial y estructura HTML

```text
Crea un tutorial introductorio de Python dirigido a estudiantes universitarios que están comenzando a programar desde cero.

El tutorial debe ser claro, sencillo y progresivo.

Debe contener los siguientes temas:

1. Qué es Python y para qué se utiliza.
2. Cómo instalar Python.
3. Primer programa con print("Hola mundo").
4. Variables.
5. Tipos de datos: int, float, str y bool.
6. Operadores aritméticos, relacionales y lógicos.
7. Entrada de datos utilizando input().
8. Condicionales if, elif y else.
9. Bucles for y while.
10. Listas.
11. Funciones.
12. Un pequeño ejercicio final que combine varios de los conceptos aprendidos.
13. Una conclusión.

Cada tema debe incluir una explicación breve y al menos un ejemplo de código Python.

Primero genera el contenido del tutorial en formato Markdown para guardarlo en un archivo llamado contenido.md.

Después genera un archivo index.html que presente ese mismo tutorial como página web.

Para el HTML utiliza únicamente HTML5 puro, sin CSS y sin JavaScript.

Utiliza correctamente elementos semánticos de HTML5 como:
header, nav, main, section, article, aside y footer.

Para mostrar código utiliza las etiquetas pre y code.

No utilices Bootstrap, Tailwind, CSS externo, CSS interno, estilos inline ni JavaScript.

El archivo HTML debe comenzar con <!DOCTYPE html> e incluir correctamente las etiquetas html, head, meta, title y body.

Además, crea el contenido de un archivo README.md donde aparezcan:
- Nombre del proyecto.
- Nombre del estudiante.
- Descripción breve de la actividad.
- El prompt utilizado para generar el tutorial.

Organiza el proyecto de esta manera:

tutorial-python/
├── README.md
├── contenido.md
└── index.html

No agregues ningún archivo adicional.
```

## Prompt 2: diseño propio y adaptación responsive

```text
Crea una página web con un tutorial introductorio de Python para estudiantes universitarios que comienzan a programar desde cero.

El diseño debe verse bonito, ordenado y trabajado, pero sencillo, como un proyecto universitario de Programación Web. Utiliza un estilo propio, colores claros y ejemplos de código fáciles de identificar.

Entrega todo en un único archivo index.html, con HTML5 y CSS interno dentro de <style>. No utilices frameworks, librerías externas ni JavaScript.

ESTRUCTURA
- Header: nombre del sitio y navegación.
- Cuerpo con main: presentación del tutorial y contenido organizado en secciones.
- Índice con enlaces internos a los temas.
- Footer: información del proyecto y enlace para volver al inicio.
- Utiliza etiquetas semánticas como header, nav, main, section, article, aside y footer.
- Muestra los ejemplos mediante pre y code.

CONTENIDO
Incluye explicaciones breves y al menos un ejemplo de Python por tema:
1. Qué es Python y para qué se utiliza.
2. Cómo instalar Python.
3. Primer programa: print("Hola mundo").
4. Variables.
5. Tipos de datos: int, float, str y bool.
6. Operadores aritméticos, relacionales y lógicos.
7. Entrada de datos con input().
8. Condicionales if, elif y else.
9. Bucles for y while.
10. Listas.
11. Funciones.
12. Ejercicio final que combine varios conceptos.
13. Conclusión.

DISEÑO RESPONSIVE: MOBILE FIRST
- Diseña primero para celular, con una sola columna.
- Incluye meta viewport con width=device-width e initial-scale=1.0.
- Amplía el diseño con media queries basadas principalmente en min-width.
- Incluye ajustes para orientación portrait y landscape.
- Adapta el diseño progresivamente a tablet y laptop.
- En laptop, coloca el índice al costado del contenido.
- Evita desbordamientos horizontales de la página.
- Permite desplazamiento horizontal dentro de los bloques de código largos.
- Mantén textos legibles y enlaces cómodos para tocar.

IMPRESIÓN
- Incluye @media print.
- Oculta la navegación y los elementos innecesarios.
- Usa fondo blanco y texto oscuro.
- Evita que el código quede cortado y conserva el contenido del tutorial.

Agrega comentarios sencillos que identifiquen el header, el cuerpo, el footer y las media queries, para que pueda entender y explicar el código en clase.
```
