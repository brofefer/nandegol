export type Standing = {
  clubId: string;
  position: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  lastFive: Array<"W" | "D" | "L">;
  clubName?: string;
  clubLogoUrl?: string;
  description?: string | null;
};
