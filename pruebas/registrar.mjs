// Registra el resolvedor de alias antes de que se cargue cualquier prueba.
import { register } from "node:module";

register("./resolver-alias.mjs", import.meta.url);
