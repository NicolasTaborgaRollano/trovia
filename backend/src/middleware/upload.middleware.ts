import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import multer from "multer";

const uploadDirectory = path.resolve(
  process.cwd(),
  "uploads",
  "alertas"
);

/*
 * Crear la carpeta automáticamente
 * si todavía no existe.
 */
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (_req, file, cb) => {
    const extensionByMime: Record<
      string,
      string
    > = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
    };

    const extension =
      extensionByMime[file.mimetype];

    if (!extension) {
      return cb(
        new Error(
          "Formato de imagen no permitido."
        ),
        ""
      );
    }

    const filename =
      `${randomUUID()}${extension}`;

    cb(null, filename);
  },
});

const fileFilter: multer.Options["fileFilter"] = (
  _req,
  file,
  cb
) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (
    !allowedMimeTypes.includes(
      file.mimetype
    )
  ) {
    cb(
      new Error(
        "Solo se permiten imágenes JPG, PNG o WEBP."
      )
    );

    return;
  }

  cb(null, true);
};

export const uploadAlertaImage =
  multer({
    storage,
    fileFilter,

    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  }).single("imagen");