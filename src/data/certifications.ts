import { asset } from "./assets";

export const certRow1 = [
  asset("asset_01.png"),
  asset("asset_02.png"),
  asset("asset_03.png"),
  asset("asset_04.png"),
  asset("asset_05.png"),
  asset("asset_06.png"),
  asset("asset_07.png"),
];

export const certRow2 = [
  asset("asset_08.png"),
  asset("asset_09.png"),
  asset("asset_10.jpg"),
  asset("asset_11.png"),
  asset("asset_12.png"),
  asset("asset_13.png"),
  asset("asset_14.png"),
];

const cert = (name: string) => `/assets/certs/${name}`;

export const certOverviewCards = [
  {
    title: "Key Approvals & Certifications",
    photo: cert("card-photo-1.jpg"),
    items: [
      { label: "ISO 9001: Quality Management System", icon: asset("asset_05.png") },
      { label: "Startup India Recognition (Government of India)", icon: asset("asset_04.png") },
      { label: "CE Certification (where applicable)", icon: asset("asset_07.png") },
      { label: "RoHS Compliance Certification", icon: asset("asset_09.png") },
      { label: "Product Compliance as per IS Standards", icon: asset("asset_06.png") },
    ],
  },
  {
    title: "Testing & Validation",
    photo: cert("card-photo-2.jpg"),
    items: [
      { label: "NABL Accredited Laboratory Testing", icon: asset("asset_03.png") },
      { label: "In-House Quality & Performance Tests", icon: asset("asset_11.png") },
      { label: "Environmental & Functional Testing", icon: asset("asset_12.png") },
      { label: "Endurance & Safety Parameter Tests", icon: asset("asset_13.png") },
    ],
  },
  {
    title: "Customer Assurance",
    photo: cert("card-photo-3.jpg"),
    items: [
      { label: "Assured Product Reliability", icon: "shield" as const },
      { label: "Compliance with Government Regulations", icon: "shield" as const },
      { label: "Trusted by Consultants & EPC Contractors", icon: "shield" as const },
      { label: "Approved for PWD, CPWD & Approved Project Requirements", icon: "shield" as const },
    ],
  },
];

/** Full certificate documents — Our Certificate gallery */
export const certificateDocs = [
  { title: "LPCB", image: cert("lpcb-loop-isolator.jpg") },
  { title: "STQC", image: cert("stqc.png") },
  { title: "ISO", image: cert("iso.jpg") },
  { title: "CE", image: cert("ce.jpg") },
  { title: "Trade Mark", image: cert("trademark.jpeg") },
];

export const approvalLogos = [
  ...certRow1,
  ...certRow2,
];
