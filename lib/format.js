export const bdt = (n) => (n === null || n === undefined ? "-" : `${Number(n).toFixed(2)} BDT`);

export const dt = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-";

export const dtTime = (d) => (d ? new Date(d).toLocaleString("en-GB") : "-");