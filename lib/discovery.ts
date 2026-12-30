import { catalogue } from "./catalogue.ts";
import { inspectInput } from "./input-safety.ts";
import { regionOf, type CustomLanguage } from "./preferences.ts";
import { defaults, tech, type Filters, type Job, type Row } from "./radar.ts";

export function chooseCountry(filters: Filters, country: string): Filters {
  return { ...filters, country, region: regionOf(country) };
}

export function chooseRegion(filters: Filters, region: string): Filters {
  return { ...filters, region, country: defaults.country };
}

export function activeFilters(f: Filters) {
  const items: { label: string; clear: Filters }[] = [];
  if (f.country !== defaults.country || f.region !== defaults.region) {
    items.push({
      label: f.country === defaults.country ? f.region : f.country,
      clear: chooseRegion(f, defaults.region),
    });
  }
  for (const key of ["sourceFacet", "level", "industry"] as const) {
    if (f[key] !== defaults[key]) items.push({ label: f[key], clear: { ...f, [key]: defaults[key] } });
  }
  return items;
}

export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[.\s_-]+/g, " ")
    .trim();
}
const compact = (text: string) => normalize(text).replaceAll(" ", "");
const knownNames = new Set(Object.keys(tech).map(compact));
const shortcuts: Record<string, string[]> = {
  Go: ["golang"],
  TypeScript: ["ts"],
  Kubernetes: ["k8s"],
  Python: ["py"],
  React: ["reactjs"],
  Vue: ["vuejs"],
  JavaScript: ["js"],
  "Node.js": ["node"],
  "Next.js": ["next"],
};

export function uniqueJobs(jobs: Job[]) {
  return [...new Map(jobs.map((job) => [job.url, job])).values()];
}

// Build searchable fields once per snapshot/filter change, outside the keystroke path.
export function buildIndex(rows: Row[], jobs: Job[], custom: CustomLanguage[] = [], includeCatalogue = true) {
  const entries = new Map<string, { name: string; category: string; aliases: string[]; row?: Row }>();
  if (includeCatalogue) for (const entry of catalogue) entries.set(entry.name, entry);
  for (const row of rows) {
    const category = Object.hasOwn(tech, row.name) ? tech[row.name][1] : "Custom";
    entries.set(row.name, {
      name: row.name,
      category,
      aliases: custom.find((entry) => entry.name === row.name)?.aliases ?? [],
      row,
    });
  }
  const technologies = [...entries.values()].map((entry) => ({
    ...entry,
    keys: [
      entry.name,
      ...entry.aliases,
      ...(Object.hasOwn(shortcuts, entry.name) ? shortcuts[entry.name] : []),
    ]
      .map((key) => compact(key.replaceAll("\\b", "").replaceAll("\\", "")))
      .filter(Boolean),
  }));
  const synonyms = new Map(
    technologies.flatMap((entry) => entry.keys.map((k) => [k, compact(entry.name)] as const)),
  );
  for (const entry of technologies) synonyms.set(compact(entry.name), compact(entry.name));
  const posts = uniqueJobs(jobs)
    .sort((a, b) => b.day - a.day)
    .map((job) => ({
      job,
      skills: job.skills.map(compact),
      words: normalize(
        [job.title, job.company, job.country, job.source, job.level, job.industry, ...job.skills].join(" "),
      ).split(/[^\p{L}\p{N}+#]+/u),
    }));
  return { technologies, posts, synonyms };
}

export function searchIndex(index: ReturnType<typeof buildIndex>, input: string) {
  const query = normalize(input);
  const safe = inspectInput(input, "search").safe;
  const key = compact(query);
  const tokens = query.split(" ").filter(Boolean);
  const technologies = index.technologies
    .flatMap((entry) => {
      if (!safe || !key) return [];
      const score = entry.keys.includes(key)
        ? 0
        : entry.keys.some((k) => k.startsWith(key))
          ? 1
          : key.length >= 3 && entry.keys.some((k) => k.includes(key))
            ? 2
            : key.length >= 3 && normalize(entry.category).includes(query)
              ? 3
              : 4;
      return score < 4 ? [{ ...entry, score }] : [];
    })
    .sort((a, b) => a.score - b.score || Number(!!b.row) - Number(!!a.row) || a.name.localeCompare(b.name));
  const { synonyms } = index;
  const jobs: Job[] = [];
  if (safe && key)
    for (const { job, words, skills } of index.posts) {
      const matches =
        skills.includes(synonyms.get(key) ?? key) ||
        tokens.every((token) => {
          const canonical = synonyms.get(token);
          if (canonical && (skills.includes(canonical) || words.includes(canonical))) return true;
          return words.some(
            (word) =>
              word === token ||
              (!canonical && !knownNames.has(token) && token.length > 1 && word.startsWith(token)),
          );
        });
      if (matches) jobs.push(job);
    }
  return { technologies, jobs, safe };
}

export const rankingViews: Record<string, (row: Row, saved: string[]) => boolean> = {
  "All technologies": () => true,
  "With hiring posts": (row) => row.jobs.length > 0,
  "Scored only": (row) => row.score !== null,
  "Rising stars": (row) => row.growth !== null && row.growth > 0,
  "Low competition": (row) => row.competitionLabel === "Low",
  "Saved only": (row, saved) => saved.includes(row.name),
};
