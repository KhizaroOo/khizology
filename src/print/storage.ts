import { find, restore, type Config } from "./model.ts";
export type Sheet = { name: string; c: Config; qty: number };
export type Library = {
  version: 1;
  recent: string[];
  favorites: string[];
  saved: Sheet[];
  pack: Sheet[];
};
export const empty: Library = {
  version: 1,
  recent: [],
  favorites: [],
  saved: [],
  pack: [],
};
const key = "printooo.v1";
export function read(): Library {
  const raw = localStorage.getItem(key);
  if (!raw) return empty;
  const data = JSON.parse(raw);
  if (data?.version !== 1) throw Error("Unknown library version.");
  for (const list of [data.recent, data.favorites])
    if (!Array.isArray(list) || !list.every((id) => find(id)))
      throw Error("Invalid list.");
  for (const list of [data.saved, data.pack]) {
    if (!Array.isArray(list) || list.length > 60)
      throw Error("Invalid collection.");
    for (const item of list) {
      if (
        typeof item.name !== "string" ||
        !Number.isInteger(item.qty) ||
        item.qty < 1 ||
        item.qty > 60
      )
        throw Error("Invalid sheet.");
      item.c = restore(item.c);
    }
  }
  return data;
}
export function write(data: Library) {
  if (data.pack.length > 60 || data.saved.length > 60)
    throw Error("Limit reached. Remove a sheet first.");
  localStorage.setItem(key, JSON.stringify(data));
}
export function clear() {
  localStorage.removeItem(key);
}
export const share = (c: Config) =>
  encodeURIComponent(
    JSON.stringify({ ...c, date: "", title: "", header: "", footer: "" }),
  );
