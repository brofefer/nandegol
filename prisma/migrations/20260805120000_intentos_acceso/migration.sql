-- CreateTable
CREATE TABLE `IntentoAcceso` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `ip` VARCHAR(45) NOT NULL,
    `exitoso` BOOLEAN NOT NULL DEFAULT false,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    INDEX `IntentoAcceso_email_creadoEn_idx`(`email`, `creadoEn`),
    INDEX `IntentoAcceso_ip_creadoEn_idx`(`ip`, `creadoEn`),
    INDEX `IntentoAcceso_creadoEn_idx`(`creadoEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
