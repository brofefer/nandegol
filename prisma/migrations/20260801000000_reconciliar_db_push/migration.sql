-- Reconciliacion del esquema con lo que se habia aplicado usando prisma db push.
-- Estas columnas YA EXISTEN en las bases que se crearon con db push, por eso la
-- migracion se marco como aplicada con 'prisma migrate resolve --applied' en vez
-- de ejecutarse. En una base nueva si se ejecuta y deja el esquema equivalente.

-- AlterTable
ALTER TABLE `ajusteequipoexterno` ADD COLUMN `logoUrl` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `ajustepartidoexterno` ADD COLUMN `alineacionesConfirmadasEn` DATETIME(3) NULL,
    ADD COLUMN `alineacionesManual` LONGTEXT NULL,
    ADD COLUMN `fuenteAlineaciones` VARCHAR(191) NULL,
    ADD COLUMN `penalesLocal` INTEGER NULL,
    ADD COLUMN `penalesVisitante` INTEGER NULL,
    ADD COLUMN `referenciaAlineaciones` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `partidoexterno` ADD COLUMN `datosAlineaciones` LONGTEXT NULL,
    ADD COLUMN `datosEstadisticas` LONGTEXT NULL,
    ADD COLUMN `datosEventos` LONGTEXT NULL;

