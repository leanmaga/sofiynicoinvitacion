# Lista de regalos

En app/regalos.mjs cada fila admite un tercer dato, la URL HTTPS del producto.
Ejemplo de formato: ['mesa', 'Mesa de comedor (chica)', 'https://ejemplo.com/mesa'].
No cambiar el primer dato después de publicar. El botón externo solo abre el comercio.
Una reserva representa la intención de regalar, sin procesar pagos ni recopilar nombres.
Cualquiera con acceso a la invitación puede reservar. No hay borrado público.

## Almacenamiento

GET /api/regalos devuelve únicamente IDs reservados. POST con JSON {"id":"mesa"}
responde 201, 409 si ya se reservó, 400 si no existe o 503 si falla el almacenamiento.
La lista se refresca al abrir, al volver a la pestaña y cada 15 segundos mientras está abierta.

En Vercel se usa el Blob privado existente con una ruta fija por ID bajo regalos-sofi-nico/
y sin sobrescritura. En desarrollo sin credenciales se usa respuestas/regalos-sofi-nico/
con creación exclusiva. Para corregir una reserva en Blob, el propietario puede quitar
solo el objeto del regalo desde el panel privado. No borrar la carpeta respuestas.

## Activar Supabase

1. Ejecutar supabase/migrations/202612180001_regalos.sql en el proyecto destinado a la boda.
2. Antes de cambiar una instalación en uso, pausar las reservas durante el traspaso.
   Leer GET /api/regalos y copiar su array de IDs en lugar de [] en esta consulta:

       insert into public.reservas_sofi_nico(regalo_id)
       select jsonb_array_elements_text('[]'::jsonb)
       on conflict do nothing;

3. Configurar SUPABASE_URL, SUPABASE_SECRET_KEY (clave sb_secret_ del servidor)
   y REGALOS_BACKEND=supabase en Vercel. Nunca usar prefijos NEXT_PUBLIC_.
4. Desplegar y comprobar que GET devuelve los mismos IDs antes de reabrir.
   La clave primaria impide reservas dobles. No se alterna de base ante errores.
   Para corregir un regalo, el administrador puede eliminar la fila por regalo_id.

Ejecutar node --test tests/regalos.test.mjs para probar la concurrencia local
y el manejo de respuestas simuladas de Supabase.
