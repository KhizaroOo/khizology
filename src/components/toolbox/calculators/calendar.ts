import { field, type Values } from "./measurement.ts";
export const date = (
  key: string,
  label: string,
  n: number,
  visible?: (v: Values) => boolean,
) =>
  field(key, label, n, "", {
    kind: "date",
    integer: true,
    min: -25567,
    max: 2932896,
    visible,
  });
export const day = (year: number, month: number, date: number) =>
  Date.UTC(year, month - 1, date) / 86400000;
export const weekday = (n: number) => (((n + 4) % 7) + 7) % 7;
