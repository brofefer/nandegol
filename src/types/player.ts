export type Player = {
  id: string;
  clubId: string;
  name: string;
  slug: string;
  position: "goalkeeper" | "defender" | "midfielder" | "forward";
  nationality: string;
  birthDate?: string;
  shirtNumber?: number;
  photoUrl?: string;
  active: boolean;
};

