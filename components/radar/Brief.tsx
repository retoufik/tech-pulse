import Challenge from "./Challenge";
import { ArrowDown, ArrowRight, Radar } from "lucide-react";
import { brief, type Row } from "@/lib/radar";

type Props = {
  rows: Row[];
  known: string[];
  date: string;
  period: number;
  analyze: (row: Row) => void;
  reset: () => void;
};

export default function Brief({ rows, known, date, period, analyze, reset }: Props) {
  const lead = brief(rows, known);
  const skill = known.length === 1 ? known[0] : "a skill you know";
  return (
    <section className="brief" aria-labelledby="radar-title">
      <div className="brief-body">
        <div className="edition">
          <Radar size={15} /> Snapshot · {date}
        </div>
        <h1 id="radar-title">Opportunity Radar</h1>
        <p>
          {!lead ? (
            "We don’t have enough data to rank these results. Try a wider search to see what teams are hiring for."
          ) : lead.shared ? (
            <>
              <b>{lead.shared} hiring posts</b> mentioned both {skill} and <b>{lead.row.name}</b>.{" "}
            </>
          ) : (
            <>
              <b>{lead.row.name}</b> appeared in{" "}
              <b>
                {lead.row.jobs.length} hiring {lead.row.jobs.length === 1 ? "post" : "posts"}
              </b>{" "}
              over {period} days. {lead.row.jobs.length < 10 ? "Small sample." : ""}
            </>
          )}
        </p>
      </div>
      <div className="brief-actions">
        <button className="btn primary" onClick={() => (lead ? analyze(lead.row) : reset())}>
          {lead ? `Explore ${lead.row.name}` : "Show all markets"} <ArrowRight size={16} />
        </button>
        <Challenge rows={rows} date={date} period={period} analyze={analyze} />
        <a href="#rankings">
          View rankings <ArrowDown size={15} />
        </a>
      </div>
    </section>
  );
}
