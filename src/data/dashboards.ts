export interface DashboardCard {
  title: string;
  topic: string;
  href: string;
  dataYear: string;
  thumb: "map" | "grid" | "bars" | "solar" | "crop" | "tri" | "eu";
}

export const dashboardCards: DashboardCard[] = [
  {
    title: "U.S. Plastics",
    topic: "Capacity & supply chain",
    href: "https://responsiblealpha.com/us-plastics/",
    dataYear: "2019",
    thumb: "map",
  },
  {
    title: "EU Plastics",
    topic: "Capacity & supply chain",
    href: "https://responsiblealpha.com/eu-plastics/",
    dataYear: "Data year to confirm",
    thumb: "eu",
  },
  {
    title: "EPA Toxic Release Inventory by U.S. Congressional District",
    topic: "Toxics",
    href: "https://responsiblealpha.com/tri-by-district/",
    dataYear: "Data year to confirm",
    thumb: "tri",
  },
  {
    title: "Direct GHG Emissions by U.S. Congressional District",
    topic: "Emissions",
    href: "https://responsiblealpha.com/ghg-emissions-by-district/",
    dataYear: "2020",
    thumb: "bars",
  },
  {
    title: "U.S. Crops and Climate Change",
    topic: "Agriculture",
    href: "https://responsiblealpha.com/crop-suitability/",
    dataYear: "Data year to confirm",
    thumb: "crop",
  },
  {
    title: "U.S. Renewable Energy: Green Investment vs CO2 Emissions",
    topic: "Energy & emissions",
    href: "https://responsiblealpha.com/emissions-and-investment-map/",
    dataYear: "Data year to confirm",
    thumb: "grid",
  },
  {
    title: "U.S. PV Potential and Usage",
    topic: "Solar",
    href: "https://responsiblealpha.com/solar-potential-and-usage/",
    dataYear: "Data year to confirm",
    thumb: "solar",
  },
];
