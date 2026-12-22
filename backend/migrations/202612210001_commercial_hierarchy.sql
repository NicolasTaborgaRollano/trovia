BEGIN;

CREATE TABLE public.marcas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(160) NOT NULL CHECK (btrim(nombre) <> ''),
  descripcion TEXT,
  estado_aprobacion VARCHAR(24) NOT NULL DEFAULT 'PENDIENTE'
    CHECK (estado_aprobacion IN ('BORRADOR', 'PENDIENTE', 'APROBADA', 'RECHAZADA', 'SUSPENDIDA')),
  creada_por_user_id UUID REFERENCES public.users(id) ON DELETE RESTRICT,
  aprobada_por_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  enviada_revision_at TIMESTAMPTZ,
  aprobada_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((estado_aprobacion <> 'APROBADA') OR aprobada_at IS NOT NULL)
);

-- comercios conserva su significado actual de sucursal física.
-- Los registros históricos quedan sin marca ni estado inferido.
ALTER TABLE public.comercios
  ADD COLUMN marca_id UUID,
  ADD COLUMN estado_aprobacion VARCHAR(24),
  ADD COLUMN aprobada_por_user_id UUID,
  ADD COLUMN enviada_revision_at TIMESTAMPTZ,
  ADD COLUMN aprobada_at TIMESTAMPTZ,
  ADD CONSTRAINT fk_comercios_marca
    FOREIGN KEY (marca_id) REFERENCES public.marcas(id) ON DELETE RESTRICT,
  ADD CONSTRAINT fk_comercios_aprobada_por
    FOREIGN KEY (aprobada_por_user_id) REFERENCES public.users(id) ON DELETE SET NULL,
  ADD CONSTRAINT chk_comercios_estado_aprobacion
    CHECK (estado_aprobacion IS NULL OR estado_aprobacion IN ('BORRADOR', 'PENDIENTE', 'APROBADA', 'RECHAZADA', 'SUSPENDIDA')),
  ADD CONSTRAINT chk_comercios_aprobada_at
    CHECK ((estado_aprobacion IS DISTINCT FROM 'APROBADA') OR aprobada_at IS NOT NULL);

CREATE INDEX idx_comercios_marca ON public.comercios (marca_id) WHERE marca_id IS NOT NULL;
CREATE INDEX idx_comercios_estado_aprobacion ON public.comercios (estado_aprobacion) WHERE estado_aprobacion IS NOT NULL;

CREATE TABLE public.marca_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  marca_id UUID NOT NULL REFERENCES public.marcas(id) ON DELETE RESTRICT,
  usuario_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  rol VARCHAR(24) NOT NULL CHECK (rol IN ('TITULAR', 'ADMINISTRADOR', 'FINANZAS')),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_por_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_marca_usuarios_activo
  ON public.marca_usuarios (marca_id, usuario_id, rol)
  WHERE activo = TRUE;
CREATE UNIQUE INDEX uq_marca_titular_activo
  ON public.marca_usuarios (marca_id)
  WHERE activo = TRUE AND rol = 'TITULAR';
CREATE INDEX idx_marca_usuarios_usuario_activo
  ON public.marca_usuarios (usuario_id, marca_id) WHERE activo = TRUE;

CREATE TABLE public.comercio_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id UUID NOT NULL REFERENCES public.comercios(id) ON DELETE RESTRICT,
  usuario_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  rol VARCHAR(24) NOT NULL CHECK (rol IN ('ENCARGADO', 'INVENTARIO', 'LECTURA')),
  activo BOOLEAN NOT NULL DEFAULT TRUE,
  creado_por_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX uq_comercio_usuarios_activo
  ON public.comercio_usuarios (comercio_id, usuario_id, rol)
  WHERE activo = TRUE;
CREATE UNIQUE INDEX uq_comercio_encargado_activo
  ON public.comercio_usuarios (comercio_id)
  WHERE activo = TRUE AND rol = 'ENCARGADO';
CREATE INDEX idx_comercio_usuarios_usuario_activo
  ON public.comercio_usuarios (usuario_id, comercio_id) WHERE activo = TRUE;

COMMIT;
