# Tutorial introductorio de Python

**Nombre del proyecto:** tutorial-python

**Nombre del estudiante:** [Escribe aquí tu nombre completo]

## Descripción de la actividad

Elaboración de un tutorial introductorio de Python dirigido a estudiantes universitarios sin experiencia previa en programación. El contenido presenta trece temas con explicaciones breves, ejemplos y un ejercicio integrador. Se entrega en Markdown y como una página construida únicamente con HTML5 semántico, sin CSS ni JavaScript.

## Archivos del proyecto

- `README.md`: identificación, descripción de la actividad y prompt utilizado.
- `contenido.md`: contenido del tutorial en Markdown.
- `index.html`: el mismo tutorial como página web con navegación interna.

Para consultar la página, abre `index.html` en un navegador. No requiere servidor ni instalación de dependencias. Los ejemplos se muestran como texto; para ejecutarlos debes utilizar Python.

## Prompt utilizado para generar el tutorial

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
