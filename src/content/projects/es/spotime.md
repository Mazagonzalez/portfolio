## El reto

Spotify solo te cuenta lo que escuchaste una vez al año, en Wrapped. Yo quería sentir
eso todos los días: números reales de mi propio historial y algo tan divertido como
para que mis amigos también conectaran sus cuentas.

## Lo que construí

Una app full-stack que inicia sesión con Spotify, sincroniza tu historial en segundo
plano y lo convierte en estadísticas, recomendaciones y unos cuantos juegos.

- **Tu historial, guardado.** La API de Spotify solo devuelve tus últimas 50
  reproducciones, así que una tarea programada sincroniza cada cuenta y guarda todo el
  historial en MySQL con Prisma. Todo lo demás se calcula a partir de ahí.
- **Estadísticas que se leen como una historia.** Reproducciones, canciones y artistas
  distintos, tu día más fuerte, tu canción más fiel y cuántas noches de sueño suma el
  tiempo que has escuchado, en los últimos 7 días, el mes, el año o desde siempre.
- **Algo nuevo cada día.** Una canción escogida para ti, el artista con el que te vas a
  obsesionar y "Mystery Track", un juego de adivinar hecho con tus canciones más
  escuchadas, con seis intentos al día.
- **Razones para volver.** Rachas de escucha, 32 logros que te hacen subir por ocho
  rangos, un ranking mensual opcional con reacciones en vivo y un resumen semanal por
  correo.
- **Tu color.** Cada quien escoge su color de acento, y lo acompaña por toda la app y
  hasta en los correos.
- **Seguridad desde el principio.** OAuth2 con PKCE, tokens de Spotify cifrados con
  AES-256-GCM, sesiones guardadas solo como hashes, y la opción de exportar o borrar
  todos tus datos.
