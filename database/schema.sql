-- Ejecutar como propietario, nunca con el usuario de la aplicación.
CREATE TABLE IF NOT EXISTS public.tareas (
 id text PRIMARY KEY,
 titulo varchar(100) NOT NULL CHECK (char_length(trim(titulo)) >= 3),
 descripcion varchar(500) NOT NULL DEFAULT '',
 completada boolean NOT NULL DEFAULT false
);
-- Crear taskflow_app como rol LOGIN sin privilegios administrativos mediante el proveedor.
-- Ejecutar las siguientes instrucciones después de crear el rol:
REVOKE ALL ON public.tareas FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO taskflow_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tareas TO taskflow_app;
