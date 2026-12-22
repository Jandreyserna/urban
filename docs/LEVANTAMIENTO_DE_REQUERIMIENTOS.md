# Levantamiento de requerimientos

## Plataforma "El Urbano + Parche Pereirano"

| | |
|---|---|
| **Versión del documento** | 1.0, levantamiento inicial |
| **Fecha** | 21 de diciembre de 2026 |
| **Estado** | Borrador para validar con el dueño del producto |
| **Documento técnico relacionado** | [ESPECIFICACIONES_TECNICAS.md](./ESPECIFICACIONES_TECNICAS.md) |

---

## 1. Introducción

### 1.1 Contexto

El dueño del producto tiene dos proyectos personales que hoy viven por separado y sin una plataforma propia:

- **El Urbano**: un medio de noticias con tono **jocoso y cercano a la gente**. Cuenta lo que pasa en la ciudad con humor, sin perder el dato. Necesita un lugar donde sus editores publiquen y donde el público lea y encuentre noticias fácilmente.
- **Parche Pereirano**: una marca de **entretenimiento y turismo** de Pereira y el Eje Cafetero. Además de contenido de entretenimiento, quiere mostrar sitios turísticos y eventos en el mapa y que la comunidad cuente su experiencia con fotos y calificaciones.

La idea es tener **una sola plataforma** que aloje ambos proyectos. Cada uno conserva su identidad visual, y los dos comparten usuarios, roles y la infraestructura.

### 1.2 Objetivo general

Construir una plataforma web que permita **publicar y consumir** las noticias de El Urbano y el contenido turístico y de entretenimiento de Parche Pereirano, con gestión de usuarios por roles y participación de la comunidad.

### 1.3 Objetivos específicos

1. Permitir que los editores de El Urbano publiquen noticias clasificadas por tipo (categoría).
2. Permitir que cualquier persona lea las noticias y las filtre por día o por tipo.
3. Permitir que un **super administrador** cree editores y asigne roles.
4. Permitir que los editores de Parche publiquen contenido de entretenimiento y registren sitios turísticos y eventos con ubicación en el mapa.
5. Permitir que los usuarios registrados publiquen **instantáneas** (foto + comentario + calificación) en el muro de cada sitio o evento.
6. Darle a cada usuario un **perfil tipo red social** con los sitios que ha compartido o visitado y los eventos que ha creado.
7. Permitir que los usuarios registrados creen sus propios eventos.

### 1.4 Alcance de esta primera versión

La primera versión debe ser **visualmente atractiva y medianamente funcional**. Debe cubrir el ciclo completo de cada producto (publicar → ver → participar) aunque deje para después funciones avanzadas como moderación, notificaciones o recuperación de contraseña. Ver §9 *Fuera de alcance*.

---

## 2. Interesados y actores

### 2.1 Interesados

| Interesado | Interés |
|---|---|
| Dueño del producto | Tener ambos proyectos en línea con su identidad y poder gestionarlos |
| Equipo editorial de El Urbano | Publicar noticias de forma rápida y sencilla |
| Equipo de Parche Pereirano | Publicar entretenimiento y mantener al día el mapa de sitios y eventos |
| Comunidad / público | Informarse, descubrir planes y compartir sus experiencias |

### 2.2 Actores del sistema

| Actor | Descripción |
|---|---|
| **Visitante** | Persona sin sesión. Puede ver todo el contenido público. |
| **Usuario registrado** (`USER`) | Persona con cuenta. Participa en muros, crea eventos y tiene perfil. |
| **Editor de El Urbano** (`EDITOR_URBANO`) | Crea, edita, publica y despublica noticias. |
| **Editor de Parche** (`EDITOR_PARCHE`) | Publica entretenimiento, administra sitios turísticos y crea eventos oficiales. |
| **Super administrador** (`SUPER_ADMIN`) | Tiene todos los permisos. Crea editores, asigna roles y activa o desactiva cuentas. |
| **Procesador de imágenes** (sistema) | Proceso en segundo plano que optimiza las fotos subidas. |

> Una misma persona puede tener **varios roles**. Por ejemplo, alguien puede ser editor de El Urbano y de Parche a la vez, o solo de uno. Todo editor sigue siendo también un usuario normal.

---

## 3. Glosario

| Término | Significado |
|---|---|
| **Noticia** | Publicación de El Urbano con título, resumen, cuerpo, imagen de portada y categoría. |
| **Categoría / tipo** | Clasificación de la noticia. Las iniciales son: Actualidad, Pereira y la región, Farándula, Deportes, Tecnología, Virales, Opinión y Curiosidades. |
| **Borrador** | Noticia guardada que el público aún no ve. |
| **Destacada** | Noticia que aparece en la parte principal de la portada. |
| **Sitio turístico** | Lugar fijo de interés (parque, mirador, termales, restaurante…) con ubicación en el mapa. |
| **Evento** | Actividad con fecha y hora de inicio y fin y una ubicación en el mapa. |
| **Evento oficial** | Evento creado por Parche Pereirano (un editor de Parche o el admin), a diferencia de uno creado por la comunidad. |
| **Muro** | Espacio de cada sitio o evento donde la comunidad publica instantáneas. |
| **Instantánea** | Publicación en un muro: foto y/o comentario, con una calificación de 1 a 5 estrellas. |
| **Perfil** | Página pública de cada usuario con su información, estadísticas, instantáneas y eventos. |
| **Contenido de entretenimiento** | Publicación de Parche de tipo historia, meme, video o plan recomendado. |
| **Parche** | En Pereira, plan o grupo de amigos con quien salir. |

---

## 4. Requerimientos funcionales

Prioridad con **MoSCoW**: **M** = debe tenerlo, **S** = debería, **C** = podría, **W** = no en esta versión.
La columna **v1** indica si quedó incluido en la primera versión.

### 4.1 Plataforma, cuentas y roles (RF-AUT)

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-AUT-01 | El sistema debe tener una página de inicio que presente ambos proyectos y lleve a cada uno. | M | ✅ |
| RF-AUT-02 | Una persona debe poder registrarse con nombre, correo y contraseña. Al registrarse queda como usuario normal. | M | ✅ |
| RF-AUT-03 | Un usuario debe poder iniciar y cerrar sesión. | M | ✅ |
| RF-AUT-04 | Debe existir un **menú de usuario** que muestre el nombre, los roles y los accesos que le corresponden (panel editorial, administración, perfil…). | M | ✅ |
| RF-AUT-05 | El sistema debe crear automáticamente un super administrador la primera vez que arranca. | M | ✅ |
| RF-AUT-06 | El super administrador debe poder **crear editores** (de El Urbano, de Parche o de ambos) indicando nombre, correo, contraseña inicial y roles. | M | ✅ |
| RF-AUT-07 | El super administrador debe poder cambiar los roles de cualquier usuario. | M | ✅ |
| RF-AUT-08 | El super administrador debe poder desactivar y reactivar cuentas. Una cuenta desactivada no puede iniciar sesión. | S | ✅ |
| RF-AUT-09 | El super administrador debe poder buscar usuarios por nombre o correo, y filtrarlos por rol o estado. | S | ✅ (filtros por rol y estado solo en API) |
| RF-AUT-10 | Si la sesión expira, el sistema debe avisar y pedir iniciar sesión de nuevo, volviendo luego a la página donde estaba. | S | ✅ |
| RF-AUT-11 | Recuperar la contraseña por correo. | S | ❌ |
| RF-AUT-12 | Iniciar sesión con redes sociales (Google / Facebook). | C | ❌ |

### 4.2 El Urbano: noticias (RF-URB)

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-URB-01 | Un editor debe poder **crear una noticia** con título, resumen, cuerpo, categoría e imagen de portada. | M | ✅ |
| RF-URB-02 | Un editor debe poder guardar la noticia como **borrador** o **publicarla** de inmediato. | M | ✅ |
| RF-URB-03 | Un editor debe poder editar, publicar, despublicar y eliminar sus propias noticias. | M | ✅ |
| RF-URB-04 | Un editor debe poder marcar una noticia como **destacada**. | S | ✅ |
| RF-URB-05 | Un editor debe ver un panel con sus noticias y su estado (borrador / publicada) y el número de lecturas. | S | ✅ |
| RF-URB-06 | El público debe ver un **portal de noticias** con las publicadas, de la más reciente a la más antigua, y las destacadas en un lugar principal. | M | ✅ |
| RF-URB-07 | El público debe poder **filtrar por día**: hoy, ayer, los últimos 7 días o una fecha específica. | M | ✅ |
| RF-URB-08 | El público debe poder **filtrar por tipo** (categoría). | M | ✅ |
| RF-URB-09 | El público debe poder buscar noticias por texto. | S | ✅ |
| RF-URB-10 | Los filtros deben quedar en la dirección de la página para poder compartir un enlace ya filtrado. | C | ✅ |
| RF-URB-11 | Al abrir una noticia se debe ver el contenido completo, la categoría, el autor, la fecha, el número de lecturas y noticias relacionadas. | M | ✅ |
| RF-URB-12 | El público debe poder compartir una noticia (WhatsApp o copiar el enlace). | S | ✅ |
| RF-URB-13 | El super administrador debe poder crear nuevas categorías. | S | ✅ (solo API) |
| RF-URB-14 | Comentarios y reacciones del público en las noticias. | C | ❌ |
| RF-URB-15 | Programar la publicación de una noticia para una fecha futura. | C | ❌ |

### 4.3 Parche Pereirano: entretenimiento y turismo (RF-PAR)

**Entretenimiento**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-01 | Un editor de Parche debe poder publicar contenido de entretenimiento de tipo **historia, meme, video (enlace de YouTube) o plan**. | M | ✅ |
| RF-PAR-02 | El público debe ver el contenido de entretenimiento en la portada de Parche y poder filtrarlo por tipo. | M | ✅ |
| RF-PAR-03 | Un editor de Parche debe poder eliminar contenido de entretenimiento. | S | ✅ (solo API) |

**Sitios turísticos**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-04 | Un editor de Parche o el admin debe poder **crear sitios turísticos** con nombre, descripción, categoría, dirección, municipio, foto y **ubicación elegida en el mapa**. | M | ✅ |
| RF-PAR-05 | El público debe poder ver la lista de sitios, filtrarlos por categoría y buscarlos. | M | ✅ |
| RF-PAR-06 | Cada sitio debe tener una página con sus datos, su ubicación en el mapa, su calificación promedio y su **muro**. | M | ✅ |
| RF-PAR-07 | Un editor de Parche debe poder editar y eliminar sitios. | S | ✅ (solo API) |

**Eventos**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-08 | El admin y los editores de Parche deben poder **crear eventos** con título, descripción, categoría, fecha y hora de inicio y fin, dirección, foto y **ubicación en el mapa**. Estos eventos quedan como **oficiales**. | M | ✅ |
| RF-PAR-09 | **Cualquier usuario registrado** debe poder crear eventos. Estos aparecen como eventos *de la comunidad*. | M | ✅ |
| RF-PAR-10 | El público debe ver los eventos próximos y los pasados, filtrados por categoría. | M | ✅ |
| RF-PAR-11 | Cada evento debe tener una página con sus datos, organizador, ubicación y **muro**. | M | ✅ |
| RF-PAR-12 | El organizador, un editor de Parche o el admin deben poder eliminar un evento. | S | ✅ (solo API) |

**Mapa**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-13 | La portada de Parche debe mostrar un **mapa** con todos los sitios y los eventos próximos, con marcadores distintos para cada tipo. | M | ✅ |
| RF-PAR-14 | Al tocar un marcador se debe ver un resumen y un enlace al detalle. | S | ✅ |

**Muros e instantáneas**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-15 | Un usuario registrado debe poder publicar una **instantánea** en el muro de un sitio o de un evento, con foto y/o comentario y una **calificación de 1 a 5**. | M | ✅ |
| RF-PAR-16 | Cualquier persona debe poder ver el muro, de lo más reciente a lo más antiguo. | M | ✅ |
| RF-PAR-17 | La calificación promedio y el número de instantáneas del sitio o evento se deben actualizar con cada publicación. | M | ✅ |
| RF-PAR-18 | El autor de una instantánea (o el admin) debe poder borrarla. | S | ✅ |
| RF-PAR-19 | Dar "me gusta" o comentar las instantáneas de otros. | C | ❌ |

**Perfil**

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-PAR-20 | Cada usuario debe tener un **perfil tipo red social** con foto, portada, nombre, ciudad y biografía. | M | ✅ |
| RF-PAR-21 | El perfil debe mostrar los **sitios y eventos que la persona ha compartido o visitado** (sus instantáneas) y los **eventos que ha creado**. | M | ✅ |
| RF-PAR-22 | El perfil debe mostrar estadísticas: instantáneas publicadas, sitios visitados, eventos vividos y eventos creados. | S | ✅ |
| RF-PAR-23 | El usuario debe poder editar su perfil. Su nuevo nombre y su nueva foto se deben reflejar en sus publicaciones. | S | ✅ |
| RF-PAR-24 | Los perfiles deben ser públicos. Cualquiera puede ver el perfil de otro usuario desde sus publicaciones. | S | ✅ |
| RF-PAR-25 | Seguir a otros usuarios y ver un feed de su actividad. | C | ❌ |

### 4.4 Imágenes (RF-MED)

| ID | Requerimiento | Prioridad | v1 |
|---|---|:-:|:-:|
| RF-MED-01 | Los usuarios con sesión deben poder subir fotos (JPG, PNG, WEBP, GIF) desde su equipo o celular para noticias, sitios, eventos, instantáneas y perfiles. | M | ✅ |
| RF-MED-02 | Las fotos se deben **optimizar automáticamente** (tamaño y peso) **en segundo plano**, sin bloquear al usuario mientras se procesan. | M | ✅ |
| RF-MED-03 | El usuario debe ver el estado de su foto (subiendo, optimizando, lista o con error). | S | ✅ |
| RF-MED-04 | Si el procesamiento falla, el sistema debe reintentarlo automáticamente antes de marcarlo como fallido. | S | ✅ |
| RF-MED-05 | También se debe poder usar una imagen por URL en lugar de subirla. | C | ✅ |
| RF-MED-06 | Subir videos propios (no solo enlaces de YouTube). | W | ❌ |

---

## 5. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | **Arquitectura** | Frontend y backend deben estar en **carpetas separadas**. |
| RNF-02 | **Arquitectura** | El backend debe estar construido con **Node.js** y organizado en **microservicios** con estructura **DDD** (dominio, aplicación, infraestructura, interfaces). |
| RNF-03 | **Arquitectura** | El frontend debe estar construido con **Angular**. |
| RNF-04 | **Despliegue** | Todo el backend (servicios y bases de datos) debe correr en **Docker** y levantarse con un solo comando. |
| RNF-05 | **Datos** | Se deben usar **dos tipos de bases de datos**: una relacional (**MariaDB**) y una no relacional (**MongoDB**), cada una donde mejor encaje. |
| RNF-06 | **Diseño de código** | Se debe usar **inyección de dependencias** para desacoplar la lógica de negocio de la tecnología. |
| RNF-07 | **Diseño de código** | Los archivos se deben procesar con un **patrón Worker** (cola de trabajos y proceso separado). |
| RNF-08 | **Diseño de código** | Debe existir un **patrón de manejo de errores** único: mismos códigos y formato en toda la plataforma, mensajes comprensibles en español y nunca detalles internos al usuario. |
| RNF-09 | **Usabilidad** | La interfaz debe ser **visualmente atractiva**, respetar la identidad de cada marca (logos y colores) y funcionar en **celular y computador**. |
| RNF-10 | **Usabilidad** | El idioma de la interfaz es **español (Colombia)**: fechas, mensajes y validaciones. |
| RNF-11 | **Seguridad** | Las contraseñas se deben guardar cifradas (hash) y nunca mostrarse. |
| RNF-12 | **Seguridad** | Cada acción protegida debe verificar el rol en el servidor, no solo ocultar botones en la interfaz. |
| RNF-13 | **Seguridad** | Se debe limitar el número de intentos de inicio de sesión y de peticiones por minuto. |
| RNF-14 | **Seguridad** | Solo se aceptan imágenes de tipos permitidos y hasta un tamaño máximo (8 MB). |
| RNF-15 | **Rendimiento** | Las fotos se deben servir optimizadas (WebP, versión grande y miniatura) y en caché. |
| RNF-16 | **Rendimiento** | El portal debe cargar por partes: cada sección se descarga cuando se visita. |
| RNF-17 | **Escalabilidad** | Cada servicio debe poder escalar por separado. En particular, se deben poder agregar más procesadores de imágenes. |
| RNF-18 | **Mantenibilidad** | Cada servicio tiene su propia base de datos y se puede cambiar sin afectar a los demás. |
| RNF-19 | **Observabilidad** | Cada servicio debe exponer su estado de salud, y cada petición debe tener un identificador para rastrearla en los registros. |
| RNF-20 | **Operación** | Al arrancar por primera vez, el sistema debe crear su estructura de datos y cargar datos de ejemplo para poder probarlo de inmediato. |

---

## 6. Reglas de negocio

| ID | Regla |
|---|---|
| RN-01 | Toda persona que se registra por su cuenta queda con el rol **Usuario**. Solo el super administrador asigna roles de editor o administrador. |
| RN-02 | El correo es único en la plataforma y no distingue mayúsculas de minúsculas. |
| RN-03 | La contraseña debe tener al menos 8 caracteres. |
| RN-04 | El super administrador **no puede quitarse a sí mismo** el rol de super administrador ni **desactivar su propia cuenta** (para no quedar sin administrador). |
| RN-05 | Un usuario siempre tiene al menos un rol. |
| RN-06 | El super administrador tiene todos los permisos de los demás roles. |
| RN-07 | Una noticia en **borrador** no es visible para el público. |
| RN-08 | Un editor de El Urbano solo puede editar o eliminar **sus propias** noticias. El super administrador puede gestionar todas. |
| RN-09 | La fecha de publicación de una noticia es el momento en que se publica. Si se despublica y se vuelve a publicar, toma la nueva fecha y vuelve a quedar de primera. |
| RN-10 | El enlace (slug) de una noticia se genera al crearla y no cambia aunque se edite el título, para no romper enlaces ya compartidos. |
| RN-11 | El filtro "por día" usa la **hora de Colombia** (UTC-5), no la del servidor. |
| RN-12 | Cada lectura del detalle de una noticia publicada suma una vista. |
| RN-13 | Un evento **no puede empezar en el pasado** y su fin debe ser posterior a su inicio. Si no se indica fin, dura 3 horas. |
| RN-14 | Un evento creado por un editor de Parche o por el admin es **oficial**. Uno creado por cualquier otro usuario es **de la comunidad**. |
| RN-15 | Solo el organizador, un editor de Parche o el admin pueden eliminar un evento. Al eliminarlo se borra también su muro. |
| RN-16 | Una instantánea debe tener **al menos una foto o un comentario**, y siempre una **calificación entera de 1 a 5**. |
| RN-17 | La calificación de un sitio o evento es el **promedio** de las calificaciones de sus instantáneas. |
| RN-18 | Solo el autor o el admin pueden borrar una instantánea. |
| RN-19 | Un contenido de tipo **video** requiere un enlace de video, y uno de tipo **meme** requiere una imagen. |
| RN-20 | Las coordenadas deben ser válidas (latitud entre -90 y 90, longitud entre -180 y 180). |
| RN-21 | El perfil de Parche se crea automáticamente la primera vez que el usuario participa o entra a "Mi perfil", con su nombre de la cuenta. |
| RN-22 | Una foto pasa por los estados *pendiente → procesando → lista*. Si falla tras 3 intentos queda *fallida* y el usuario debe subirla de nuevo. |

---

## 7. Historias de usuario principales

**HU-01: Publicar una noticia**
*Como* editor de El Urbano, *quiero* redactar una noticia con foto y categoría y publicarla, *para* informar a la gente con el tono del medio.
- Dado que tengo el rol de editor, cuando entro al panel editorial veo el botón "Nueva noticia".
- Cuando completo título, resumen, cuerpo y categoría y pulso "Publicar", la noticia aparece de primera en el portal.
- Si pulso "Guardar borrador", la noticia no aparece en el portal pero sí en mi panel.
- Si falta un campo obligatorio, veo el error junto al campo.

**HU-02: Encontrar las noticias de un día**
*Como* lector, *quiero* ver las noticias de hoy, de ayer o de una fecha concreta, *para* ponerme al día rápido.
- Puedo elegir "Hoy", "Ayer", "Últimos 7 días" o una fecha en el calendario.
- Puedo combinar la fecha con una categoría.
- Si no hay noticias para el filtro, veo un mensaje amable y la opción de limpiar los filtros.

**HU-03: Crear un editor**
*Como* super administrador, *quiero* crear la cuenta de un nuevo editor y elegir si es de El Urbano, de Parche o de ambos, *para* sumar gente al equipo.
- Desde "Usuarios y roles" puedo crear una cuenta con nombre, correo, contraseña inicial y roles.
- Si el correo ya existe, veo un aviso.
- El nuevo editor puede iniciar sesión y ve solo los paneles de sus roles.

**HU-04: Registrar un sitio turístico**
*Como* editor de Parche, *quiero* crear un sitio y marcar su ubicación en el mapa, *para* que la gente lo encuentre.
- Puedo hacer clic en el mapa para fijar el punto o escribir las coordenadas.
- Al guardar, el sitio aparece en el listado y en el mapa de la portada.

**HU-05: Crear un evento**
*Como* usuario registrado, *quiero* crear un evento con fecha y lugar, *para* invitar a otros a mi parche.
- Debo indicar título, categoría, fecha de inicio y ubicación.
- No puedo crear un evento con fecha pasada.
- El evento aparece con la etiqueta "Comunidad". Si lo crea un editor de Parche, aparece como "Oficial".

**HU-06: Compartir una instantánea**
*Como* usuario registrado, *quiero* subir una foto con un comentario y calificar el sitio o evento que visité, *para* contar mi experiencia.
- Si no he iniciado sesión, el muro me invita a entrar o registrarme.
- Mientras la foto se optimiza veo el estado, y puedo publicar cuando está lista.
- Al publicar, mi instantánea aparece de primera y la calificación del lugar se actualiza.

**HU-07: Ver mi perfil**
*Como* usuario, *quiero* tener un perfil con mi foto, mis lugares visitados y mis eventos, *para* mostrar mis parches.
- Veo mis estadísticas, mis instantáneas en orden cronológico y los eventos que organicé.
- Puedo cambiar foto, portada, nombre, ciudad y biografía, y el cambio se refleja en mis publicaciones.
- Otras personas pueden ver mi perfil al tocar mi nombre en un muro.

---

## 8. Matriz de permisos (resumen)

| Funcionalidad | Visitante | Usuario | Editor Urbano | Editor Parche | Super admin |
|---|:-:|:-:|:-:|:-:|:-:|
| Ver noticias, sitios, eventos, muros y perfiles | ✅ | ✅ | ✅ | ✅ | ✅ |
| Publicar instantáneas y crear eventos | | ✅ | ✅ | ✅ | ✅ |
| Gestionar sus propias noticias | | | ✅ | | ✅ |
| Publicar entretenimiento y gestionar sitios | | | | ✅ | ✅ |
| Crear eventos oficiales | | | | ✅ | ✅ |
| Gestionar usuarios, roles y categorías | | | | | ✅ |

---

## 9. Supuestos, restricciones y fuera de alcance

### 9.1 Supuestos

- El público principal está en **Pereira y el Eje Cafetero**, por eso el mapa se centra en Pereira y la zona horaria es la de Colombia.
- Los editores de cada marca pueden ser personas distintas o las mismas. Por eso los roles son independientes y combinables.
- Los videos de entretenimiento se alojan en YouTube y la plataforma solo los incrusta.
- El contenido de ejemplo (noticias, sitios y eventos) es ficticio y sirve para la demostración.
- El texto de las noticias es por párrafos, sin formato enriquecido.

### 9.2 Restricciones

- Tecnologías definidas por el dueño del producto: Node.js, Angular, Docker, MariaDB, MongoDB, DDD con microservicios, inyección de dependencias, patrón Worker y patrón de errores.
- El equipo de desarrollo actual tiene un procesador sin instrucciones AVX, lo que obliga a usar MongoDB 4.4 en local. Esto no afecta a un servidor de producción moderno.
- Mapas con OpenStreetMap, gratuito y sin llave de API.

### 9.3 Fuera de alcance de la versión 1

- Recuperación de contraseña y verificación de correo.
- Inicio de sesión con redes sociales.
- Moderación de instantáneas y eventos (aprobación previa, reportes).
- Comentarios y reacciones en noticias e instantáneas, seguir usuarios, mensajes.
- Notificaciones (correo, push).
- Subida de videos propios.
- Editor de texto enriquecido y programación de publicaciones.
- Pantallas para editar sitios o eliminar contenido y eventos (existen en la API, faltan en la interfaz).
- Estadísticas para editores (más leídas, tendencias) y monetización (publicidad, pautas).
- Despliegue en un servidor público, dominio y HTTPS.

---

## 10. Preguntas abiertas para refinar con el dueño del producto

1. **Moderación**: ¿los eventos creados por la comunidad se publican de inmediato (como ahora) o un editor de Parche debe aprobarlos primero? ¿Quién atiende las instantáneas inapropiadas?
2. **"Sitios visitados"**: ¿basta con haber publicado una instantánea (como ahora), o se quiere un botón "estuve aquí" aparte, o validar la visita con la ubicación del celular?
3. **Roles de Parche**: ¿el editor de Parche debe poder crear sitios turísticos (como ahora) o eso es exclusivo del administrador?
4. **Interacción social**: ¿se quieren "me gusta", comentarios y seguidores en los perfiles? ¿Con qué prioridad?
5. **Notificaciones**: ¿avisar a los usuarios de nuevos eventos cerca, o cuando alguien comenta en su evento?
6. **Contenido de El Urbano**: ¿la gente debe poder enviar noticias o denuncias para que los editores las revisen ("periodismo de la gente")?
7. **Videos**: ¿basta con enlaces de YouTube o también se quieren TikTok, Instagram o videos subidos?
8. **Cuentas**: ¿se necesita inicio de sesión con Google/Facebook y recuperación de contraseña para el lanzamiento?
9. **Dominios**: ¿cada marca tendrá su propio dominio (p. ej. `elurbano.co` y `parchepereirano.co`) o una sola dirección con dos secciones?
10. **Alojamiento**: ¿dónde se desplegará (servidor propio, nube) y qué presupuesto mensual hay?
11. **Legal**: ¿se requiere política de tratamiento de datos (Ley 1581 de 2012) y términos de uso antes de abrir el registro al público?

---

## 11. Hoja de ruta propuesta

| Fase | Contenido |
|---|---|
| **Fase 1: MVP** *(esta versión)* | Plataforma con ambas marcas, roles, panel editorial, filtros de noticias, mapa, sitios, eventos, muros con instantáneas, perfiles y procesamiento de imágenes en segundo plano. |
| **Fase 2: Completar la gestión** | Pantallas de edición y eliminación que faltan, gestión de categorías en la interfaz, recuperación de contraseña, editor de texto enriquecido, pruebas automatizadas del backend. |
| **Fase 3: Comunidad** | Moderación y reportes, "me gusta" y comentarios, seguir usuarios, "estuve aquí", notificaciones. |
| **Fase 4: Producción y crecimiento** | Despliegue en la nube con dominio y HTTPS, almacenamiento de imágenes en la nube, analítica para editores, SEO y vistas previas para redes sociales, espacios de publicidad. |
