import { clubs } from "@/data/clubs";
import { matches } from "@/data/matches";
import { calculateStandings } from "@/lib/standings";

export const standings = calculateStandings(matches, clubs);

