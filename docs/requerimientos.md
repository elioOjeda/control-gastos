# Control de gastos: requerimientos v2

Documento del Product Owner. Cada historia tiene criterios de aceptación: QA los usa para decidir si algo está terminado.

## Roles

| Rol | Quién es |
|---|---|
| Usuario | Cualquier persona que se registra |
| Superadmin | Zetsu. Administra la app |

## Historias de usuario

### Usuario

**H1. Registrarme**
Como persona nueva, quiero crear mi cuenta con correo y contraseña, para guardar mis gastos.
- [ ] Puedo registrarme con correo y contraseña.
- [ ] No se puede usar un correo que ya está registrado.
- [ ] La contraseña debe tener al menos 8 caracteres.

**H2. Iniciar y cerrar sesión**
Como usuario, quiero entrar y salir de mi cuenta, para que nadie más vea mis gastos.
- [ ] Con correo y contraseña correctos, entro a mi app.
- [ ] Con datos incorrectos, veo un mensaje de error.
- [ ] Hay un botón "Cerrar sesión".

**H3. Mi presupuesto**
Como usuario, quiero poner mi propio presupuesto mensual, porque cada persona gana distinto.
- [ ] Puedo escribir y cambiar mi presupuesto.
- [ ] "Te queda" se calcula con MI presupuesto.

**H4. Mis gastos en todos lados**
Como usuario, quiero ver los mismos gastos en el celular y en la compu.
- [ ] Un gasto anotado en el celular aparece en la compu.
- [ ] Solo veo MIS gastos, nunca los de otra persona.

**H5. Aviso del 80%**
Como usuario, quiero un aviso al gastar el 80% de mi presupuesto.
- [ ] El aviso usa el 80% de MI presupuesto.

### Superadmin

**H6. Ver usuarios**
Como superadmin, quiero ver la lista de usuarios, para saber quién usa la app.
- [ ] Veo correo y fecha de registro de cada usuario.
- [ ] Un usuario normal NO puede ver esta lista, ni siquiera "por atrás" (la base de datos se lo niega).

**H7. Ver gastos de todos**
Como superadmin, quiero ver los gastos de todos los usuarios, para hacer reportes generales.
- [ ] Veo los gastos de todos, con el correo de cada dueño.
- [ ] Un usuario normal NO puede verlos (la base de datos se lo niega).

**H8. Administrar categorías**
Como superadmin, quiero crear, cambiar y borrar categorías, para que todos usen las mismas.
- [ ] Las categorías salen de la base de datos, no del código.
- [ ] Solo el superadmin puede cambiarlas.

**H9. Bloquear usuarios**
Como superadmin, quiero bloquear a un usuario, para que ya no pueda usar la app.
- [ ] Un usuario bloqueado no puede ver ni anotar gastos.
- [ ] Puedo desbloquearlo.

## Plan de sprints

| Sprint | Historias | Resultado |
|---|---|---|
| 1 | H1, H2, H4 | Login + gastos guardados en Supabase |
| 2 | H3, H5 | Presupuesto propio + aviso |
| 3 | H6, H7 | Rol superadmin + seguridad (RLS) |
| 4 | H8, H9 | Panel de administración |

## Decisiones

- Base de datos y login: **Supabase** (PostgreSQL + autenticación, plan gratis).
- La seguridad de los roles vive en la base de datos (RLS), no en la pantalla.
- Ver gastos de todos (H7) es información privada: en una app real, los usuarios deben saberlo (política de privacidad).
