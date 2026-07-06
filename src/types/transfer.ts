export type Transfer = {
  id: string;
  player: string;
  fromClub: string;
  toClub: string;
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

