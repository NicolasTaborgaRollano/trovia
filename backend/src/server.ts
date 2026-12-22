import express from "express";

import cors from "cors";

import path from "path";

import {
  db,
} from "./config/database";

import authRoutes from "./routes/auth.routes";

import comercioRoutes from "./routes/comercio.routes";

import categoriaRoutes from "./routes/categoria.routes";

import productoRoutes from "./routes/producto.routes";

import favoritoRoutes from "./routes/favorito.routes";

import carritoRoutes from "./routes/carrito.routes";

import pedidoRoutes from "./routes/pedido.routes";

import alertaRoutes from "./routes/alerta.routes";

import direccionRoutes from "./routes/direccion.routes";

import entregaRoutes from "./routes/entrega.routes";

import metodoPagoRoutes from "./routes/metodo-pago.routes";

import visualSearchRoutes from "./routes/visual-search.routes";

import notificacionRoutes from "./routes/notificacion.routes";

const app =
  express();



const PORT =
  Number(
    process.env.PORT
  ) ||
  3000;



/*
 * =====================================================
 * CLOUDFLARE
 * =====================================================
 *
 * BACKEND_PUBLIC_URL apunta al túnel del backend.
 * FRONTEND_PUBLIC_URL apunta al túnel del frontend web.
 *
 * =====================================================
 */

const BACKEND_PUBLIC_URL =
  process.env.BACKEND_PUBLIC_URL?.trim().replace(/\/+$/, "") ||
  null;

const FRONTEND_PUBLIC_URL =
  process.env.FRONTEND_PUBLIC_URL?.trim().replace(/\/+$/, "") ||
  null;



/*
 * =====================================================
 * CORS
 * =====================================================
 */

const allowedOrigins = [
  "http://localhost:8081",

  "http://127.0.0.1:8081",

  "http://192.168.0.10:8081",

  ...(FRONTEND_PUBLIC_URL
    ? [FRONTEND_PUBLIC_URL]
    : []),
];



/*
 * =====================================================
 * DEBUG REQUESTS
 * =====================================================
 */

app.use((req, _res, next) => {
  console.log(
    "📥 REQUEST:",
    req.method,
    req.originalUrl,
    "Origin:",
    req.headers.origin
  );

  next();
});



app.use(
  cors({
    origin: (
      origin,
      callback
    ) => {
      if (
        !origin
      ) {
        callback(
          null,
          true
        );

        return;
      }

      if (
        allowedOrigins.includes(
          origin
        )
      ) {
        callback(
          null,
          true
        );

        return;
      }

      console.warn(
        "🚫 CORS bloqueado:",
        origin
      );

      callback(
        new Error(
          `Origen no permitido por CORS: ${origin}`
        )
      );
    },

    credentials:
      true,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);



/*
 * =====================================================
 * JSON
 * =====================================================
 */

app.use(
  express.json({
    limit:
      "10mb",
  })
);



app.use(
  express.urlencoded({
    extended:
      true,

    limit:
      "10mb",
  })
);



/*
 * =====================================================
 * ARCHIVOS ESTÁTICOS
 * =====================================================
 */

app.use(
  "/uploads",

  express.static(
    path.join(
      process.cwd(),
      "uploads"
    )
  )
);



/*
 * =====================================================
 * API
 * =====================================================
 */

app.get(
  "/api",

  (
    _req,
    res
  ) => {
    res.json({
      success:
        true,

      message:
        "Trovia API funcionando correctamente.",

      backend:
        BACKEND_PUBLIC_URL,

      frontend:
        FRONTEND_PUBLIC_URL,
    });
  }
);



/*
 * =====================================================
 * HEALTH
 * =====================================================
 */

app.get(
  "/api/health",

  async (
    _req,
    res
  ) => {
    try {
      const result =
        await db.query(
          "SELECT NOW()"
        );

      res.json({
        success:
          true,

        status:
          "ok",

        database:
          "connected",

        time:
          result.rows[0].now,

        openclip:
          process.env.OPEN_CLIP_URL ||
          "http://127.0.0.1:8000",
      });
    } catch (
      error
    ) {
      console.error(
        "❌ Error health:",
        error
      );

      res.status(
        500
      ).json({
        success:
          false,

        status:
          "error",

        database:
          "disconnected",
      });
    }
  }
);



/*
 * =====================================================
 * ROUTES
 * =====================================================
 */

app.use(
  "/api/auth",
  authRoutes
);



app.use(
  "/api/comercios",
  comercioRoutes
);



app.use(
  "/api/categorias",
  categoriaRoutes
);



app.use(
  "/api/productos",
  productoRoutes
);



app.use(
  "/api/favoritos",
  favoritoRoutes
);



app.use(
  "/api/carrito",
  carritoRoutes
);



app.use(
  "/api/pedidos",
  pedidoRoutes
);



app.use(
  "/api/alertas",
  alertaRoutes
);



app.use(
  "/api/direcciones",
  direccionRoutes
);



app.use(
  "/api/entregas",
  entregaRoutes
);



app.use(
  "/api/metodos-pago",
  metodoPagoRoutes
);

app.use(
  "/api/notificaciones",
  notificacionRoutes
);

/*
 * =====================================================
 * VISUAL SEARCH
 * =====================================================
 */

app.use(
  "/api/visual-search",
  visualSearchRoutes
);



/*
 * =====================================================
 * 404
 * =====================================================
 */

app.use(
  (
    req,
    res
  ) => {
    res.status(
      404
    ).json({
      success:
        false,

      message:
        "Ruta no encontrada.",

      path:
        req.originalUrl,
    });
  }
);



/*
 * =====================================================
 * SERVER
 * =====================================================
 */

app.listen(
  PORT,

  () => {
    console.log();

    console.log(
      `🚀 Trovia API running on http://localhost:${PORT}`
    );

    console.log(
      "🌐 URL pública del backend:"
    );

    console.log(
      BACKEND_PUBLIC_URL ??
      "No configurada."
    );

    console.log(
      "🌐 API pública:"
    );

    console.log(
      BACKEND_PUBLIC_URL
        ? `${BACKEND_PUBLIC_URL}/api`
        : "No configurada."
    );

    console.log(
      "❤️ Health:"
    );

    console.log(
      BACKEND_PUBLIC_URL
        ? `${BACKEND_PUBLIC_URL}/api/health`
        : "No configurada."
    );

    console.log(
      "📷 Visual Search:"
    );

    console.log(
      BACKEND_PUBLIC_URL
        ? `${BACKEND_PUBLIC_URL}/api/visual-search`
        : "No configurada."
    );

    console.log(
      "🤖 OpenCLIP:"
    );

    console.log(
      process.env.OPEN_CLIP_URL ||
      "http://127.0.0.1:8000"
    );

    console.log(
      "🌐 URL pública del frontend:"
    );

    console.log(
      FRONTEND_PUBLIC_URL ??
      "No configurada."
    );
  }
);



/*
 * =====================================================
 * POSTGRESQL
 * =====================================================
 */

db.query(`
  SELECT
    current_database() AS database,
    current_user AS user,
    current_schema() AS schema,
    (
      SELECT COUNT(*)
      FROM audiencia_categorias ac
      INNER JOIN audiencias a
        ON a.id = ac.audiencia_id
      INNER JOIN categorias c
        ON c.id = ac.categoria_id
      WHERE LOWER(TRIM(a.nombre)) =
            LOWER(TRIM('Niños'))
        AND a.activo = TRUE
        AND c.activo = TRUE
        AND ac.activo = TRUE
    ) AS ninos_categorias
`)
  .then((result) => {
    console.log(
      "🗄️ DIAGNÓSTICO POSTGRESQL:"
    );

    console.log(
      "Base de datos:",
      result.rows[0].database
    );

    console.log(
      "Usuario:",
      result.rows[0].user
    );

    console.log(
      "Schema:",
      result.rows[0].schema
    );

    console.log(
      "Categorías Niños:",
      result.rows[0].ninos_categorias
    );
  })
  .catch((error: unknown) => {
    console.error(
      "❌ Error diagnóstico PostgreSQL:",
      error
    );
  });