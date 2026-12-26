## El reto

Casi todos los proyectos colombianos terminan reescribiendo lo mismo: el dígito de
verificación del NIT, la lista de municipios o algo que entienda que "Cra", "Kra" y
"KR" son la misma carrera. Me cansé de copiarlo de un proyecto a otro.

## Lo que construí

- **Tres paquetes pequeños.** `nit` calcula y valida los NIT, `divipola` trae todos
  los departamentos y municipios con su código oficial, y `direcciones` lee y
  limpia direcciones.
- **Lo mismo en dos lenguajes.** JavaScript y PHP comparten los datos y los casos
  de prueba, así que los dos dan la misma respuesta.
- **En Laravel, como en casa.** El paquete de PHP agrega reglas de validación:
  `nit`, `municipio` y `direccion`.
- **Sin dependencias.** Gratis, con licencia MIT, en npm y Packagist.

## Resultados

Entre finales de noviembre y finales de diciembre de 2026, solo el paquete de
municipios tuvo más de 1.000 descargas en npm.
