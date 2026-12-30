import { defaults } from "./filters.ts";
import { tech } from "./radar.ts";
import { catalogueByName } from "./catalogue.ts";
import { inspectInput, sanitizeText } from "./input-safety.ts";

const isoCountries = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia",
  "Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium",
  "Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria",
  "Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Central African Republic","Chad","Chile",
  "China","Colombia","Comoros","Congo","Costa Rica","Côte d'Ivoire","Croatia","Cuba","Cyprus","Czechia",
  "Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador",
  "Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland",
  "Gabon","Gambia","Georgia","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana",
  "Haiti","Honduras","Hungary","Iceland","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica",
  "Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho",
  "Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives",
  "Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia",
  "Montenegro","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua",
  "Niger","Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Palestine",
  "Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania",
  "Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa",
  "San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone",
  "Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan",
  "Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania",
  "Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Türkiye","Turkmenistan",
  "Tuvalu","Uganda","Ukraine","United Arab Emirates","Uruguay","Uzbekistan","Vanuatu","Vatican City",
  "Venezuela","Vietnam","Yemen","Zambia","Zimbabwe",
].map(name => name === "Türkiye" ? "Turkey" : name);

export const countries = ["Worldwide", ...isoCountries, "Canada", "France", "Germany", "India", "Morocco", "United Kingdom", "United States", "Other"]
  .filter((name, index, list) => list.indexOf(name) === index);

export const regions = ["Worldwide","North America","Europe","MENA / North Africa","Sub-Saharan Africa","South Asia","East Asia","Latin America","Oceania"] as const;
export const sourceFacets = ["All sources","Community","Remote boards","Company boards"] as const;
export const levels = ["All levels","Junior","Mid-level","Senior","Unspecified"];
export const industries = ["All industries","AI / ML","Education","Finance","Health","Security","Other"];
export const periods = [7,30,365];
export const thresholds = ["10% or more","25% or more","50% or more","Off"];

const regionGroups: Record<string, string[]> = {
  "North America": ["Canada","United States"],
  "Europe": ["Albania","Andorra","Austria","Belarus","Belgium","Bosnia and Herzegovina","Bulgaria","Croatia","Cyprus","Czechia","Denmark","Estonia","Finland","France","Georgia","Germany","Greece","Hungary","Iceland","Ireland","Italy","Kosovo","Latvia","Liechtenstein","Lithuania","Luxembourg","Malta","Moldova","Monaco","Montenegro","Netherlands","North Macedonia","Norway","Poland","Portugal","Romania","Russia","San Marino","Serbia","Slovakia","Slovenia","Spain","Sweden","Switzerland","Ukraine","United Kingdom","Vatican City"],
  "MENA / North Africa": ["Algeria","Bahrain","Egypt","Iran","Iraq","Israel","Jordan","Kuwait","Lebanon","Libya","Morocco","Oman","Palestine","Qatar","Saudi Arabia","Sudan","Syria","Tunisia","Turkey","United Arab Emirates","Yemen"],
  "Sub-Saharan Africa": ["Angola","Benin","Botswana","Burkina Faso","Burundi","Cabo Verde","Cameroon","Central African Republic","Chad","Comoros","Congo","Côte d'Ivoire","Democratic Republic of the Congo","Djibouti","Equatorial Guinea","Eritrea","Eswatini","Ethiopia","Gabon","Gambia","Ghana","Guinea","Guinea-Bissau","Kenya","Lesotho","Liberia","Madagascar","Malawi","Mali","Mauritania","Mauritius","Mozambique","Namibia","Niger","Nigeria","Rwanda","Sao Tome and Principe","Senegal","Seychelles","Sierra Leone","Somalia","South Africa","South Sudan","Tanzania","Togo","Uganda","Zambia","Zimbabwe"],
  "South Asia": ["Afghanistan","Bangladesh","Bhutan","India","Maldives","Nepal","Pakistan","Sri Lanka"],
  "East Asia": ["Brunei","China","Indonesia","Japan","Laos","Malaysia","Mongolia","Myanmar","North Korea","Philippines","Singapore","South Korea","Taiwan","Thailand","Timor-Leste","Vietnam"],
  "Latin America": ["Antigua and Barbuda","Argentina","Bahamas","Barbados","Belize","Bolivia","Brazil","Chile","Colombia","Costa Rica","Cuba","Dominica","Dominican Republic","Ecuador","El Salvador","Grenada","Guatemala","Guyana","Haiti","Honduras","Jamaica","Mexico","Nicaragua","Panama","Paraguay","Peru","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Suriname","Trinidad and Tobago","Uruguay","Venezuela"],
  "Oceania": ["Australia","Fiji","Kiribati","Marshall Islands","Micronesia","Nauru","New Zealand","Palau","Papua New Guinea","Samoa","Solomon Islands","Tonga","Tuvalu","Vanuatu"],
};
export const countryRegion: Record<string, string> = Object.fromEntries(
  Object.entries(regionGroups).flatMap(([region, list]) => list.map(country => [country, region])),
);

export function regionOf(country: string): string {
  return countryRegion[country] ?? "Worldwide";
}

const REPO = /^[A-Za-z0-9_.-]{1,39}\/[A-Za-z0-9_.-]{1,100}$/;
export function parseRepo(repo: string): string | null {
  return REPO.test(repo) ? repo : null;
}

const SAFE_NAME = /^[\p{L}\p{N}][\p{L}\p{N} +#._-]{0,39}$/u;
const MAX_CUSTOM = 25;

function safeName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = sanitizeText(value, 40);
  if (!SAFE_NAME.test(text) || !inspectInput(text, "name").safe) return null;
  return text;
}

export type CustomLanguage = {name: string; aliases?: string[]; repo?: string};

export type Preferences = {
  saved: string[];
  skills: string[];
  threshold: string;
  filters: typeof defaults;
  customLanguages: CustomLanguage[];
  customPlaces: string[];
};

export const defaultPreferences: Preferences = {
  saved: [], skills: [], threshold: "25% or more", filters: { ...defaults },
  customLanguages: [], customPlaces: [],
};

function validateCustomLanguages(raw: unknown): CustomLanguage[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_CUSTOM) return null;
  const seen = new Set<string>();
  const result: CustomLanguage[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const entry = item as Record<string, unknown>;
    const name = safeName(entry.name);
    if (!name) return null;
    const key = name.toLowerCase();
    if (seen.has(key) || Object.hasOwn(tech, name) || Object.hasOwn(catalogueByName, name)) return null;
    seen.add(key);
    const custom: CustomLanguage = {name};
    if (entry.aliases !== undefined) {
      if (!Array.isArray(entry.aliases) || entry.aliases.length > 5) return null;
      const aliases = entry.aliases.map(a => safeName(a));
      if (aliases.some(a => a === null)) return null;
      if (aliases.length) custom.aliases = [...new Set(aliases as string[])];
    }
    if (entry.repo !== undefined) {
      if (typeof entry.repo !== "string" || !parseRepo(entry.repo)) return null;
      custom.repo = entry.repo;
    }
    result.push(custom);
  }
  return result;
}

function validateCustomPlaces(raw: unknown): string[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.length > MAX_CUSTOM) return null;
  const result: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const name = safeName(item);
    if (!name) return null;
    const key = name.toLowerCase();
    if (seen.has(key) || countries.includes(name)) return null;
    seen.add(key);
    result.push(name);
  }
  return result;
}

export function validatePreferences(raw: unknown): Preferences | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const p = raw as Record<string, unknown>;
  const f = p.filters;
  if (!f || typeof f !== "object" || Array.isArray(f)) return null;
  const filters = f as Record<string, unknown>;
  const customLanguages = validateCustomLanguages(p.customLanguages);
  const customPlaces = validateCustomPlaces(p.customPlaces);
  if (!customLanguages || !customPlaces) return null;
  const allowed = new Set([...Object.keys(tech), ...Object.keys(catalogueByName), ...customLanguages.map(c => c.name)]);
  const names = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every(n => typeof n === "string" && allowed.has(n));
  if (!names(p.saved) || !names(p.skills)) return null;
  if (typeof p.threshold !== "string" || !thresholds.includes(p.threshold)) return null;
  if (!countries.includes(filters.country as string) && !customPlaces.includes(filters.country as string)) return null;
  if (!(regions as readonly string[]).includes(filters.region as string)) return null;
  if (!(sourceFacets as readonly string[]).includes(filters.sourceFacet as string)) return null;
  if (!levels.includes(filters.level as string)) return null;
  if (!industries.includes(filters.industry as string)) return null;
  if (typeof filters.period !== "number" || !periods.includes(filters.period)) return null;
  if (typeof filters.offset !== "number" || !Number.isInteger(filters.offset) || filters.offset < 0 || filters.offset > 60) return null;
  return {
    saved: [...new Set(p.saved)],
    skills: [...new Set(p.skills)],
    threshold: p.threshold,
    customLanguages,
    customPlaces,
    filters: {
      country: filters.country as string,
      region: filters.region as string,
      sourceFacet: filters.sourceFacet as string,
      level: filters.level as string,
      industry: filters.industry as string,
      period: filters.period,
      offset: 0,
    },
  };
}
