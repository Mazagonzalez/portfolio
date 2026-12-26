## El reto

EFY guarda dólares en stablecoins y criptomonedas en varias redes, mueve dinero
entre usuarios, billeteras externas y cuentas bancarias, y además emite una tarjeta
Visa. La app web tenía que hacer que todo eso se sintiera tan simple y tan seguro
como un banco, y coincidir con lo que los usuarios ya hacen en las apps de iOS y
Android.

## Lo que construí

- **Tu dinero de un vistazo.** El panel reúne en una sola pantalla el saldo total,
  las tres acciones principales (recibir, enviar, convertir), los últimos
  movimientos, la tarjeta y todas las billeteras.
- **El mismo patrón para cada movimiento.** Enviar, convertir y retirar comparten
  la misma estructura: el formulario a la izquierda, tus saldos a la derecha, y la
  comisión y el total bien claros antes de confirmar. Así nada se siente nuevo dos
  veces.
- **Formularios en vivo sin una SPA.** Livewire y Alpine mantienen al día los
  totales, las comisiones y las listas de cuentas mientras escribes, y Laravel sigue
  siendo la única fuente de verdad para todo lo que toca dinero.
- **La tarjeta se controla en un solo lugar.** Recargar, bloquear, transferir,
  cambiar el PIN y descargar extractos sin salir de la pantalla de la tarjeta.
- **Una versión de celular que coincide con las apps.** En el celular la barra
  lateral se vuelve un menú, y cada tarjeta y cada acción cambia de tamaño para
  usarse con una mano.
