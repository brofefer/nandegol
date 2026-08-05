-- CreateTable
CREATE TABLE `BloqueoSincronizacion` (
    `id` VARCHAR(191) NOT NULL,
    `ejecucionId` VARCHAR(191) NOT NULL,
    `modo` VARCHAR(191) NOT NULL,
    `adquiridoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `latidoEn` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
