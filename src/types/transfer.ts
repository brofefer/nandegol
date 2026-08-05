export type Transfer = {
  id: string;
  playerId?: number;
  paraguayanClubIds?: string[];
  player: string;
  fromClub: string;
  toClub: string;
  fromClubLogoUrl?: string;
  toClubLogoUrl?: string;
  type: string;
  status:
    | "Oficial"
    | "Rumor"
    | "Negociación"
    | "Caído"
    | "Renovación"
    | "Préstamo"
    | "Libre";
  date: string;
  source: string;
};

export type MarketClub = {
  id: string;
  name: string;
  logoUrl?: string;
};
