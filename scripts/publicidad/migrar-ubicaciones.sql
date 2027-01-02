-- Migración aditiva: conserva los datos y contadores de las campañas existentes.
CREATE TABLE `PublicidadUbicacion` (
  `campanaId` VARCHAR(36) NOT NULL,
  `ubicacion` VARCHAR(40) NOT NULL,
  `imagenEscritorio` VARCHAR(255) NOT NULL,
  `imagenMovil` VARCHAR(255) NULL,
  PRIMARY KEY (`campanaId`, `ubicacion`),
  INDEX `PublicidadUbicacion_ubicacion_idx` (`ubicacion`),
  CONSTRAINT `PublicidadUbicacion_campana_fkey` FOREIGN KEY (`campanaId`) REFERENCES `PublicidadCampana` (`id`) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
INSERT INTO `PublicidadUbicacion` (`campanaId`, `ubicacion`, `imagenEscritorio`, `imagenMovil`)
SELECT `id`, `ubicacion`, `imagenEscritorio`, `imagenMovil` FROM `PublicidadCampana`;
