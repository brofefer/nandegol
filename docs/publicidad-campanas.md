# Campañas y espacios publicitarios

En Administración → Publicidad, cada campaña tiene un anunciante, un enlace, un período y uno o varios espacios. Cada espacio seleccionado requiere una imagen principal y puede incluir otra para celular. En las campañas existentes, las imágenes se conservan si no se suben archivos nuevos. Desmarcar un espacio lo retira de la campaña al guardar.

Dos o más campañas activas pueden coincidir en un espacio. El orden inicial se elige al azar; mientras al menos la mitad del espacio está visible y la pestaña está activa, los anuncios se alternan cada 15 segundos en orden circular. No se garantiza una distribución exacta de impresiones. Las páginas abiertas actualizan la lista al volver a primer plano y aproximadamente cada minuto; la finalización programada se aplica en el navegador al vencer.

Las métricas de cargas, visibilidad y clics se suman por campaña entre todos sus espacios. Son estimaciones y no identifican personas únicas. Las campañas pausadas o fuera de fecha no generan nuevos registros en el servidor.

Dimensiones recomendadas: portada superior 728 × 90 en escritorio y 320 × 100 en celular; contenido móvil 320 × 100 o 300 × 250; lateral 300 × 250 o 250 × 250; lateral vertical 300 × 600 en escritorio y 300 × 250 en celular. La imagen se ajusta sin recortarse ni deformarse.

La migración aditiva `scripts/publicidad/migrar-ubicaciones.sql` crea `PublicidadUbicacion` y copia las piezas existentes. Mantiene `PublicidadCampana` y `PublicidadEstadisticaDiaria` con sus datos; los campos anteriores de ubicación e imágenes conservan el primer espacio de cada campaña por compatibilidad. Realizar y comprobar un respaldo antes de aplicar la migración.
