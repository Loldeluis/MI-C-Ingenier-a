# Instrucciones del proyecto

Este proyecto usa como cerebro compartido el Arnés de IA. Antes de cada tarea, el agente debe:

1. Leer el recurso `wiki://index` del servidor MCP `arnes-ia`.
2. Leer `instrucciones.md` y `tareas.md` usando `wiki_read`.
3. Revisar `skills/index.md` y cargar con `wiki_read` las skills compartidas relacionadas con la tarea.
4. Consultar conceptos existentes con `wiki_list_concepts` y leer los relevantes.
5. Si no hay un recurso relacionado y el resultado es reutilizable, crear una skill, plantilla o concepto en el cerebro y catalogarlo; no duplicar recursos ni formalizar tareas puntuales.
6. Consultar el grafo sólo con identificadores de origen y destino explícitos y un `max_hops` acotado. No inventar hechos ni relaciones.
7. Revisar el código local, implementar el cambio y ejecutar pruebas enfocadas.
8. Registrar en la wiki los resultados importantes con `wiki_record`.

Si el servidor o el cerebro no están disponibles, detenerse y comunicarlo; no simular que se consultó la wiki. No guardar secretos en la wiki.
