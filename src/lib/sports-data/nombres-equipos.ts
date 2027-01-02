// Los identificadores de API-Football son estables aunque el proveedor cambie
// la grafía. No se altera el nombre original guardado ni los enlaces existentes.
const nombres: Record<number, string> = {
  1174: "Guaraní", 1175: "Nacional", 1176: "Cerro Porteño",
  1177: "Sol de América", 1178: "General Díaz", 1179: "Libertad",
  1180: "Deportivo Capiatá", 1183: "Sportivo Luqueño", 1185: "Rubio Ñu",
  1186: "Independiente FBC", 1189: "Deportivo Santaní",
  2125: "Sportivo San Lorenzo", 2126: "Deportivo Caaguazú",
  2127: "Olimpia de Itá", 2130: "Fernando de la Mora", 2131: "Caacupé FBC",
  2132: "Cristóbal Colón", 2133: "Deportivo Liberación", 2136: "Sportivo Iteño",
  2137: "22 de Setiembre", 2138: "Guaireña FC", 2139: "Martín Ledesma",
  10462: "1 de Marzo Fernando de la Mora", 10464: "12 de Octubre Paso Yobái",
  17184: "Coronel Martínez", 17193: "Ytororó", 26312: "Minga Guazú",
  26683: "Deportivo Unión de VH", 26685: "Torres Cué - Paso Yobái",
  26686: "Independiente de J. A. Saldívar", 26688: "San Pedro del Paraná",
  27627: "Paraguarí AC", 28762: "Atlántida SC",
};

export function nombreEquipo(externoId: number | null | undefined, nombre: string): string {
  return (externoId != null && nombres[externoId]) || nombre;
}
