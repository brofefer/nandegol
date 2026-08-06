-- CreateTable
CREATE TABLE `TrabajoSincronizacion` (
    `id` VARCHAR(191) NOT NULL,
    `lote` VARCHAR(191) NOT NULL,
    `modo` VARCHAR(191) NOT NULL,
    `ligaId` INTEGER NULL,
    `temporada` INTEGER NULL,
    `forzar` BOOLEAN NOT NULL DEFAULT false,
    `estado` VARCHAR(191) NOT NULL DEFAULT 'PENDIENTE',
    `orden` INTEGER NOT NULL DEFAULT 0,
    `intentos` INTEGER NOT NULL DEFAULT 0,
    `maxIntentos` INTEGER NOT NULL DEFAULT 3,
    `solicitudesRealizadas` INTEGER NOT NULL DEFAULT 0,
    `recursosActualizados` INTEGER NOT NULL DEFAULT 0,
    `error` TEXT NULL,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `iniciadoEn` DATETIME(3) NULL,
    `finalizadoEn` DATETIME(3) NULL,
    `actualizadoEn` DATETIME(3) NOT NULL,

    INDEX `TrabajoSincronizacion_estado_orden_creadoEn_idx`(`estado`, `orden`, `creadoEn`),
    INDEX `TrabajoSincronizacion_lote_idx`(`lote`),
    INDEX `TrabajoSincronizacion_creadoEn_idx`(`creadoEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
