-- CreateTable
CREATE TABLE `Competicion` (
    `id` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `temporada` VARCHAR(191) NOT NULL,
    `activa` BOOLEAN NOT NULL DEFAULT true,
    `apiFootballId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Competicion_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Club` (
    `id` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `ciudad` VARCHAR(191) NOT NULL,
    `estadio` VARCHAR(191) NOT NULL,
    `entrenador` VARCHAR(191) NOT NULL,
    `logoUrl` VARCHAR(191) NULL,
    `colores` VARCHAR(191) NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `apiFootballId` INTEGER NULL,
    `esSeleccion` BOOLEAN NOT NULL DEFAULT false,
    `pais` VARCHAR(191) NOT NULL DEFAULT 'Paraguay',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Club_slug_key`(`slug`),
    UNIQUE INDEX `Club_apiFootballId_key`(`apiFootballId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Jugador` (
    `id` VARCHAR(191) NOT NULL,
    `clubId` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `posicion` VARCHAR(191) NOT NULL,
    `nacionalidad` VARCHAR(191) NOT NULL,
    `fechaNacimiento` VARCHAR(191) NULL,
    `numeroCamiseta` INTEGER NULL,
    `fotoUrl` VARCHAR(191) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `apiFootballId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Jugador_slug_key`(`slug`),
    UNIQUE INDEX `Jugador_apiFootballId_key`(`apiFootballId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CompeticionExterna` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `externoId` INTEGER NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `pais` VARCHAR(191) NOT NULL,
    `codigoPais` VARCHAR(191) NULL,
    `logoUrl` VARCHAR(191) NULL,
    `banderaUrl` VARCHAR(191) NULL,
    `activa` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `CompeticionExterna_pais_activa_idx`(`pais`, `activa`),
    UNIQUE INDEX `CompeticionExterna_proveedor_externoId_key`(`proveedor`, `externoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TemporadaCompeticionExterna` (
    `id` VARCHAR(191) NOT NULL,
    `competicionId` VARCHAR(191) NOT NULL,
    `anio` INTEGER NOT NULL,
    `inicio` VARCHAR(191) NULL,
    `fin` VARCHAR(191) NULL,
    `actual` BOOLEAN NOT NULL DEFAULT false,
    `cobertura` TEXT NOT NULL,
    `ultimaRevision` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `TemporadaCompeticionExterna_anio_actual_idx`(`anio`, `actual`),
    UNIQUE INDEX `TemporadaCompeticionExterna_competicionId_anio_key`(`competicionId`, `anio`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EquipoExterno` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `externoId` INTEGER NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `codigo` VARCHAR(191) NULL,
    `pais` VARCHAR(191) NOT NULL,
    `nacional` BOOLEAN NOT NULL DEFAULT false,
    `categoria` VARCHAR(191) NOT NULL DEFAULT 'CLUB',
    `fundado` INTEGER NULL,
    `logoUrl` VARCHAR(191) NULL,
    `estadioId` INTEGER NULL,
    `estadio` VARCHAR(191) NULL,
    `direccion` VARCHAR(191) NULL,
    `ciudad` VARCHAR(191) NULL,
    `capacidad` INTEGER NULL,
    `imagenEstadio` VARCHAR(191) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `EquipoExterno_pais_nacional_activo_idx`(`pais`, `nacional`, `activo`),
    UNIQUE INDEX `EquipoExterno_proveedor_externoId_key`(`proveedor`, `externoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `JugadorExterno` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `externoId` INTEGER NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `edad` INTEGER NULL,
    `fechaNacimiento` VARCHAR(191) NULL,
    `lugarNacimiento` VARCHAR(191) NULL,
    `paisNacimiento` VARCHAR(191) NULL,
    `nacionalidad` VARCHAR(191) NULL,
    `altura` VARCHAR(191) NULL,
    `peso` VARCHAR(191) NULL,
    `fotoUrl` VARCHAR(191) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `JugadorExterno_nombre_idx`(`nombre`),
    UNIQUE INDEX `JugadorExterno_proveedor_externoId_key`(`proveedor`, `externoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PlantelEquipoExterno` (
    `id` VARCHAR(191) NOT NULL,
    `equipoId` VARCHAR(191) NOT NULL,
    `jugadorId` VARCHAR(191) NOT NULL,
    `numero` INTEGER NULL,
    `posicion` VARCHAR(191) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PlantelEquipoExterno_jugadorId_idx`(`jugadorId`),
    UNIQUE INDEX `PlantelEquipoExterno_equipoId_jugadorId_key`(`equipoId`, `jugadorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EntrenadorExterno` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `externoId` INTEGER NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `edad` INTEGER NULL,
    `fechaNacimiento` VARCHAR(191) NULL,
    `lugarNacimiento` VARCHAR(191) NULL,
    `paisNacimiento` VARCHAR(191) NULL,
    `nacionalidad` VARCHAR(191) NULL,
    `altura` VARCHAR(191) NULL,
    `peso` VARCHAR(191) NULL,
    `fotoUrl` VARCHAR(191) NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `EntrenadorExterno_nombre_idx`(`nombre`),
    UNIQUE INDEX `EntrenadorExterno_proveedor_externoId_key`(`proveedor`, `externoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EquipoEntrenadorExterno` (
    `id` VARCHAR(191) NOT NULL,
    `equipoId` VARCHAR(191) NOT NULL,
    `entrenadorId` VARCHAR(191) NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `EquipoEntrenadorExterno_entrenadorId_idx`(`entrenadorId`),
    UNIQUE INDEX `EquipoEntrenadorExterno_equipoId_entrenadorId_key`(`equipoId`, `entrenadorId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TransferenciaExterna` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `claveExterna` VARCHAR(191) NOT NULL,
    `jugadorExternoId` INTEGER NULL,
    `jugadorNombre` VARCHAR(191) NOT NULL,
    `fecha` VARCHAR(191) NOT NULL,
    `tipo` VARCHAR(191) NULL,
    `equipoOrigenId` INTEGER NULL,
    `equipoOrigen` VARCHAR(191) NULL,
    `logoOrigen` VARCHAR(191) NULL,
    `equipoDestinoId` INTEGER NULL,
    `equipoDestino` VARCHAR(191) NULL,
    `logoDestino` VARCHAR(191) NULL,
    `actualizadoEnApi` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `TransferenciaExterna_claveExterna_key`(`claveExterna`),
    INDEX `TransferenciaExterna_jugadorExternoId_idx`(`jugadorExternoId`),
    INDEX `TransferenciaExterna_equipoOrigenId_equipoDestinoId_idx`(`equipoOrigenId`, `equipoDestinoId`),
    INDEX `TransferenciaExterna_fecha_idx`(`fecha`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PartidoExterno` (
    `id` VARCHAR(191) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `externoId` INTEGER NOT NULL,
    `competicionExternoId` INTEGER NOT NULL,
    `competicionNombre` VARCHAR(191) NOT NULL,
    `competicionPais` VARCHAR(191) NULL,
    `temporada` INTEGER NOT NULL,
    `ronda` VARCHAR(191) NULL,
    `fechaHora` VARCHAR(191) NOT NULL,
    `zonaHoraria` VARCHAR(191) NULL,
    `arbitro` VARCHAR(191) NULL,
    `estadioExternoId` INTEGER NULL,
    `estadio` VARCHAR(191) NULL,
    `ciudad` VARCHAR(191) NULL,
    `estado` VARCHAR(191) NOT NULL,
    `minuto` INTEGER NULL,
    `localExternoId` INTEGER NOT NULL,
    `localNombre` VARCHAR(191) NOT NULL,
    `localLogoUrl` VARCHAR(191) NULL,
    `golesLocal` INTEGER NULL,
    `visitanteExternoId` INTEGER NOT NULL,
    `visitanteNombre` VARCHAR(191) NOT NULL,
    `visitanteLogoUrl` VARCHAR(191) NULL,
    `golesVisitante` INTEGER NULL,
    `datosMarcador` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `PartidoExterno_competicionExternoId_temporada_idx`(`competicionExternoId`, `temporada`),
    INDEX `PartidoExterno_localExternoId_fechaHora_idx`(`localExternoId`, `fechaHora`),
    INDEX `PartidoExterno_visitanteExternoId_fechaHora_idx`(`visitanteExternoId`, `fechaHora`),
    INDEX `PartidoExterno_estado_fechaHora_idx`(`estado`, `fechaHora`),
    UNIQUE INDEX `PartidoExterno_proveedor_externoId_key`(`proveedor`, `externoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ParticipacionEquipoExterna` (
    `id` VARCHAR(191) NOT NULL,
    `temporadaId` VARCHAR(191) NOT NULL,
    `equipoId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `ParticipacionEquipoExterna_equipoId_idx`(`equipoId`),
    UNIQUE INDEX `ParticipacionEquipoExterna_temporadaId_equipoId_key`(`temporadaId`, `equipoId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Partido` (
    `id` VARCHAR(191) NOT NULL,
    `competicionId` VARCHAR(191) NOT NULL,
    `fechaNumero` INTEGER NOT NULL,
    `dia` VARCHAR(191) NOT NULL,
    `hora` VARCHAR(191) NOT NULL,
    `estadio` VARCHAR(191) NOT NULL,
    `localId` VARCHAR(191) NOT NULL,
    `visitanteId` VARCHAR(191) NOT NULL,
    `golesLocal` INTEGER NULL,
    `golesVisitante` INTEGER NULL,
    `estado` VARCHAR(191) NOT NULL DEFAULT 'PROGRAMADO',
    `figuraPartido` VARCHAR(191) NULL,
    `observaciones` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EventoPartido` (
    `id` VARCHAR(191) NOT NULL,
    `partidoId` VARCHAR(191) NOT NULL,
    `minuto` INTEGER NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `clubId` VARCHAR(191) NOT NULL,
    `jugadorId` VARCHAR(191) NOT NULL,
    `jugadorRelacionadoId` VARCHAR(191) NULL,
    `detalle` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Noticia` (
    `id` VARCHAR(191) NOT NULL,
    `titulo` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `bajada` TEXT NOT NULL,
    `categoria` VARCHAR(191) NOT NULL,
    `autor` VARCHAR(191) NOT NULL,
    `imagenDestacada` TEXT NOT NULL,
    `cuerpo` LONGTEXT NOT NULL,
    `etiquetas` TEXT NOT NULL,
    `estado` VARCHAR(191) NOT NULL DEFAULT 'BORRADOR',
    `destacada` BOOLEAN NOT NULL DEFAULT false,
    `ultimaHora` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Noticia_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Transferencia` (
    `id` VARCHAR(191) NOT NULL,
    `jugadorNombre` VARCHAR(191) NOT NULL,
    `clubOrigenId` VARCHAR(191) NULL,
    `clubDestinoId` VARCHAR(191) NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL,
    `fecha` VARCHAR(191) NOT NULL,
    `fuente` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CacheApi` (
    `clave` VARCHAR(255) NOT NULL,
    `proveedor` VARCHAR(191) NOT NULL DEFAULT 'API_FOOTBALL',
    `recurso` VARCHAR(191) NOT NULL,
    `parametros` TEXT NOT NULL,
    `datos` LONGTEXT NOT NULL,
    `estado` VARCHAR(191) NOT NULL DEFAULT 'VIGENTE',
    `resultados` INTEGER NOT NULL DEFAULT 0,
    `solicitudesRestantes` INTEGER NULL,
    `obtenidoEn` DATETIME(3) NOT NULL,
    `expiraEn` DATETIME(3) NOT NULL,
    `error` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `CacheApi_recurso_idx`(`recurso`),
    INDEX `CacheApi_expiraEn_idx`(`expiraEn`),
    PRIMARY KEY (`clave`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `EjecucionSincronizacion` (
    `id` VARCHAR(191) NOT NULL,
    `modo` VARCHAR(191) NOT NULL,
    `estado` VARCHAR(191) NOT NULL DEFAULT 'EN_PROGRESO',
    `iniciadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `finalizadaEn` DATETIME(3) NULL,
    `solicitudesRealizadas` INTEGER NOT NULL DEFAULT 0,
    `solicitudesRestantes` INTEGER NULL,
    `recursosActualizados` INTEGER NOT NULL DEFAULT 0,
    `detalle` LONGTEXT NULL,
    `error` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `EjecucionSincronizacion_estado_iniciadaEn_idx`(`estado`, `iniciadaEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Jugador` ADD CONSTRAINT `Jugador_clubId_fkey` FOREIGN KEY (`clubId`) REFERENCES `Club`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TemporadaCompeticionExterna` ADD CONSTRAINT `TemporadaCompeticionExterna_competicionId_fkey` FOREIGN KEY (`competicionId`) REFERENCES `CompeticionExterna`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlantelEquipoExterno` ADD CONSTRAINT `PlantelEquipoExterno_equipoId_fkey` FOREIGN KEY (`equipoId`) REFERENCES `EquipoExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PlantelEquipoExterno` ADD CONSTRAINT `PlantelEquipoExterno_jugadorId_fkey` FOREIGN KEY (`jugadorId`) REFERENCES `JugadorExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EquipoEntrenadorExterno` ADD CONSTRAINT `EquipoEntrenadorExterno_equipoId_fkey` FOREIGN KEY (`equipoId`) REFERENCES `EquipoExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EquipoEntrenadorExterno` ADD CONSTRAINT `EquipoEntrenadorExterno_entrenadorId_fkey` FOREIGN KEY (`entrenadorId`) REFERENCES `EntrenadorExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ParticipacionEquipoExterna` ADD CONSTRAINT `ParticipacionEquipoExterna_temporadaId_fkey` FOREIGN KEY (`temporadaId`) REFERENCES `TemporadaCompeticionExterna`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ParticipacionEquipoExterna` ADD CONSTRAINT `ParticipacionEquipoExterna_equipoId_fkey` FOREIGN KEY (`equipoId`) REFERENCES `EquipoExterno`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Partido` ADD CONSTRAINT `Partido_competicionId_fkey` FOREIGN KEY (`competicionId`) REFERENCES `Competicion`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Partido` ADD CONSTRAINT `Partido_localId_fkey` FOREIGN KEY (`localId`) REFERENCES `Club`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Partido` ADD CONSTRAINT `Partido_visitanteId_fkey` FOREIGN KEY (`visitanteId`) REFERENCES `Club`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventoPartido` ADD CONSTRAINT `EventoPartido_partidoId_fkey` FOREIGN KEY (`partidoId`) REFERENCES `Partido`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventoPartido` ADD CONSTRAINT `EventoPartido_clubId_fkey` FOREIGN KEY (`clubId`) REFERENCES `Club`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventoPartido` ADD CONSTRAINT `EventoPartido_jugadorId_fkey` FOREIGN KEY (`jugadorId`) REFERENCES `Jugador`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `EventoPartido` ADD CONSTRAINT `EventoPartido_jugadorRelacionadoId_fkey` FOREIGN KEY (`jugadorRelacionadoId`) REFERENCES `Jugador`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transferencia` ADD CONSTRAINT `Transferencia_clubOrigenId_fkey` FOREIGN KEY (`clubOrigenId`) REFERENCES `Club`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transferencia` ADD CONSTRAINT `Transferencia_clubDestinoId_fkey` FOREIGN KEY (`clubDestinoId`) REFERENCES `Club`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
