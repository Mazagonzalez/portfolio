## El reto

Borges imaginó una biblioteca con todos los libros posibles. Si π es un número
normal, cosa que nadie ha demostrado, sus decimales también contienen todas las
secuencias posibles: tu cumpleaños, tu nombre, esta frase. Quería un lugar donde
se pudiera ver cómo se escribe esa biblioteca.

## Lo que construí

Una página que calcula π sin parar, en tu navegador, y lo muestra de seis formas.

- **π, calculado en vivo.** Un algoritmo de Gibbons con BigInt en un Web Worker,
  ajustado para dar los mismos dígitos que el algoritmo de referencia unas 20
  veces más rápido.
- **Seis formas de mirarlo.** Dígitos, letras en base 26, un color por dígito, una
  caminata aleatoria, sonido y dibujos donde cada dígito tira de un hilo.
- **Búscate ahí adentro.** Escribes una fecha o un nombre y lo busca entre los
  dígitos.
- **Se acuerda de ti.** Tu avance se guarda en el navegador, junto con el decimal
  por el que iba π cuando llegaste.
- **¿De verdad es aleatorio?** La distribución de los dígitos y una prueba de chi
  cuadrado se actualizan mientras el número crece.
