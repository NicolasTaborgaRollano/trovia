import {
  Router,
} from "express";

import multer from "multer";

import {
  visualSearch,
} from "../controllers/visual-search.controller";

const router =
  Router();

/*
 * ================================================
 * MULTER
 * ================================================
 *
 * Guardamos temporalmente la imagen en memoria.
 * No se crea ningún archivo físico.
 */

const upload =
  multer({
    storage:
      multer.memoryStorage(),

    limits: {
      /*
       * Máximo 10 MB
       */

      fileSize:
        10 *
        1024 *
        1024,
    },
  });

/*
 * ================================================
 * POST /api/visual-search
 * ================================================
 *
 * Frontend debe enviar:
 *
 * FormData
 * image = archivo
 */

router.post(
  "/",
  upload.single(
    "image"
  ),
  visualSearch
);

export default router;