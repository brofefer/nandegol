-- CreateTable
CREATE TABLE `UsuarioAdmin` (
    `id` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `passwordHash` TEXT NOT NULL,
    `rol` VARCHAR(191) NOT NULL DEFAULT 'ADMINISTRADOR',
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `UsuarioAdmin_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SesionAdmin` (
    `id` VARCHAR(191) NOT NULL,
    `tokenHash` VARCHAR(64) NOT NULL,
    `usuarioId` VARCHAR(191) NOT NULL,
    `expiraEn` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `SesionAdmin_tokenHash_key`(`tokenHash`),
    INDEX `SesionAdmin_usuarioId_expiraEn_idx`(`usuarioId`, `expiraEn`),
    INDEX `SesionAdmin_expiraEn_idx`(`expiraEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AjustePartidoExterno` (
    `id` VARCHAR(191) NOT NULL,
    `partidoId` VARCHAR(191) NOT NULL,
    `fechaHora` VARCHAR(191) NULL,
    `estadio` VARCHAR(191) NULL,
    `ciudad` VARCHAR(191) NULL,
    `estado` VARCHAR(191) NULL,
    `golesLocal` INTEGER NULL,
    `golesVisitante` INTEGER NULL,
    `corregirMarcador` BOOLEAN NOT NULL DEFAULT false,
    `motivo` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AjustePartidoExterno_partidoId_key`(`partidoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AjusteEquipoExterno` (
    `id` VARCHAR(191) NOT NULL,
    `equipoId` VARCHAR(191) NOT NULL,
    `entrenadorExternoId` VARCHAR(191) NULL,
    `sinEntrenador` BOOLEAN NOT NULL DEFAULT false,
    `estadio` VARCHAR(191) NULL,
    `ciudad` VARCHAR(191) NULL,
    `motivo` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `AjusteEquipoExterno_equipoId_key`(`equipoId`),
    INDEX `AjusteEquipoExterno_entrenadorExternoId_idx`(`entrenadorExternoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CambioEditorial` (
    `id` VARCHAR(191) NOT NULL,
    `usuarioId` VARCHAR(191) NOT NULL,
    `entidad` VARCHAR(191) NOT NULL,
    `entidadId` VARCHAR(191) NOT NULL,
    `accion` VARCHAR(191) NOT NULL,
    `motivo` TEXT NOT NULL,
    `datosAntes` LONGTEXT NULL,
    `datosDespues` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CambioEditorial_entidad_entidadId_createdAt_idx`(`entidad`, `entidadId`, `createdAt`),
    INDEX `CambioEditorial_usuarioId_createdAt_idx`(`usuarioId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `SesionAdmin` ADD CONSTRAINT `SesionAdmin_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `UsuarioAdmin`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AjustePartidoExterno` ADD CONSTRAINT `AjustePartidoExterno_partidoId_fkey` FOREIGN KEY (`partidoId`) REFERENCES `PartidoExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AjusteEquipoExterno` ADD CONSTRAINT `AjusteEquipoExterno_equipoId_fkey` FOREIGN KEY (`equipoId`) REFERENCES `EquipoExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AjusteEquipoExterno` ADD CONSTRAINT `AjusteEquipoExterno_entrenadorExternoId_fkey` FOREIGN KEY (`entrenadorExternoId`) REFERENCES `EntrenadorExterno`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CambioEditorial` ADD CONSTRAINT `CambioEditorial_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `UsuarioAdmin`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
