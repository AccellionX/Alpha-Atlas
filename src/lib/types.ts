export type Chemical =
  | "PET"
  | "HDPE"
  | "PVC"
  | "LDPE"
  | "PP"
  | "PS"
  | "ABS"
  | "SB Rubber"
  | "Other";

export type ValueChain = "Basic Chemicals" | "Intermediates" | "Plastics";

export type ChemicalType =
  | "Monomer"
  | "Intermediate"
  | "Resin"
  | "Elastomer"
  | "Specialty";

export type MarketSector =
  | "Packaging"
  | "Construction"
  | "Automotive"
  | "Consumer Goods"
  | "Industrial";

export interface Facility {
  id: string;
  name: string;
  company: string;
  companyTicker: string;
  chemical: Chemical;
  chemicalType: ChemicalType;
  valueChain: ValueChain;
  marketSector: MarketSector;
  state: string;
  city: string;
  capacityKt: number;
  lat: number;
  lon: number;
}

export interface FilterState {
  state: string;
  chemical: string;
  valueChain: string;
  company: string;
  city: string;
  chemicalType: string;
  companyTicker: string;
  marketSector: string;
}

export const EMPTY_FILTERS: FilterState = {
  state: "",
  chemical: "",
  valueChain: "",
  company: "",
  city: "",
  chemicalType: "",
  companyTicker: "",
  marketSector: "",
};

export const CHEMICALS: Chemical[] = [
  "PET",
  "HDPE",
  "PVC",
  "LDPE",
  "PP",
  "PS",
  "ABS",
  "SB Rubber",
  "Other",
];

/** Colorblind-safe palette tuned to Responsible Alpha brand tones */
export const CHEMICAL_COLORS: Record<Chemical, string> = {
  PET: "#0072B2",
  HDPE: "#61926B",
  PVC: "#E69F00",
  LDPE: "#56B4E9",
  PP: "#334878",
  PS: "#D55E00",
  ABS: "#CC79A7",
  "SB Rubber": "#3D2F14",
  Other: "#8B7355",
};
