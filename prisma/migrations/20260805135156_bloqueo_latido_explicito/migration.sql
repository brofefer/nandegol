-- AlterTable
ALTER TABLE `bloqueosincronizacion` MODIFY `ejecucionId` VARCHAR(191) NULL,
    MODIFY `latidoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);
