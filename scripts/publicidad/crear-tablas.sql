CREATE TABLE `PublicidadCampana` (
 `id` VARCHAR(36) NOT NULL PRIMARY KEY,
 `nombre` VARCHAR(160) NOT NULL,
 `anunciante` VARCHAR(160) NOT NULL,
 `ubicacion` VARCHAR(40) NOT NULL,
 `destino` TEXT NOT NULL,
 `imagenEscritorio` VARCHAR(255) NOT NULL,
 `imagenMovil` VARCHAR(255) NULL,
 `inicio` DATETIME(3) NOT NULL,
 `fin` DATETIME(3) NOT NULL,
 `activa` BOOLEAN NOT NULL DEFAULT FALSE,
 `creadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 `actualizadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
 INDEX `PublicidadCampana_ubicacion_activa_inicio_fin_idx` (`ubicacion`, `activa`, `inicio`, `fin`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE TABLE `PublicidadEstadisticaDiaria` (
 `campanaId` VARCHAR(36) NOT NULL,
 `fecha` DATE NOT NULL,
 `cargas` INT UNSIGNED NOT NULL DEFAULT 0,
 `visibles` INT UNSIGNED NOT NULL DEFAULT 0,
 `clics` INT UNSIGNED NOT NULL DEFAULT 0,
 PRIMARY KEY (`campanaId`, `fecha`),
 CONSTRAINT `PublicidadEstadisticaDiaria_campana_fkey` FOREIGN KEY (`campanaId`) REFERENCES `PublicidadCampana` (`id`) ON DELETE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
