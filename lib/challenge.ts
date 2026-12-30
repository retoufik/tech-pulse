import {tech, type Row} from "./radar.ts";

const lessons = [
  {
    question: "Which technology appeared in more hiring posts?",
    value: (row: Row) => row.jobs.length,
    unit: " posts",
    insight: "One post can mention several skills. Counts reflect your filters and the boards sampled. They can’t tell you how many people got hired.",
  },
  {
    question: "Which repository earned more new GitHub stars?",
    value: (row: Row) => row.stars,
    unit: " stars",
    insight: "Stars measure attention to one reference repository worldwide. A popular project can still appear in very few local job listings.",
  },
  {
    question: "Which had the higher growth rate for new stars?",
    value: (row: Row) => row.growth,
    unit: "%",
    insight: "Compare new stars with the previous equal period. Going from 10 to 15 is +50%, while 100 to 120 is only +20%. A negative rate means stars arrived more slowly.",
  },
];

export function buildChallenge(rows: Row[], random = Math.random) {
  const tracked = rows.filter(row => row.series.length && Object.hasOwn(tech, row.name));
  return lessons.flatMap(lesson => {
    const options = tracked.flatMap(row => {
      const value = lesson.value(row);
      return value === null ? [] : [{row, value}];
    });
    if (!options.length) return [];
    const first = options[Math.floor(random() * options.length)];
    const others = options.filter(option => option.value !== first.value);
    if (!others.length) return [];
    const second = others[Math.floor(random() * others.length)];
    return [{...lesson, choices: [first, second], winner: first.value > second.value ? first : second}];
  });
}
