import {useState} from "react";
import {ArrowRight, CheckCircle2, GraduationCap, RotateCcw} from "lucide-react";
import {buildChallenge} from "@/lib/challenge";
import {tech, type Row} from "@/lib/radar";
import {Dialog, Logo} from "./Elements";
import styles from "./Challenge.module.css";

type Props = {rows: Row[], date: string, period: number, analyze: (row: Row) => void};

export default function Challenge({rows, date, period, analyze}: Props) {
  const [game, setGame] = useState<ReturnType<typeof buildChallenge> | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  function start() {
    setGame(buildChallenge(rows));
    setAnswers([]);
    setIndex(0);
  }
  const round = game?.[index];
  const answered = answers.length > index;
  const score = game?.filter((item, i) => item.winner.row.name === answers[i]).length;
  const project = game?.[0]?.winner.row;

  return <>
    <button className="btn" onClick={start}><GraduationCap size={18}/>Take the quiz</button>
    {game && <Dialog title="Radar quiz" close={() => setGame(null)}>
      <div className={styles.lab} aria-live="polite">
        <small>{period} days through {date} · {score}/{game.length} correct</small>
        <div className={styles.track} aria-hidden="true">
          {game.map((item, i) => <span key={item.question} style={{background: !answers[i] ? "var(--line)" :
            answers[i] === item.winner.row.name ? "var(--green)" : "var(--red)"}}/>)}
        </div>
        {round ? <>
          <h3>{round.question}</h3>
          <div className={styles.pair}>
            {round.choices.map(({row, value}) => {
              const winner = answered && round.winner.row === row;
              return <button key={row.name} disabled={answered} data-winner={winner}
                onClick={() => setAnswers([...answers, row.name])}>
                <Logo name={row.name} size={36}/>
                {row.name}
                {answered && <strong>{value.toLocaleString("en-US")}{round.unit}</strong>}
                {answered && <small>{answers[index] === row.name ? "Your pick" : "Other option"}</small>}
              </button>;
            })}
          </div>
          {answered && <>
            <strong>{answers[index] === round.winner.row.name ? "Correct!" : "Not quite."} {round.winner.row.name} led this pair.</strong>
            <p>{round.insight}</p>
            <button className="control primary" onClick={() => setIndex(index + 1)}>
              {index + 1 === game.length ? "Get a project" : "Next question"} <ArrowRight size={16}/>
            </button>
          </>}
        </> : project ? <>
          <h3><CheckCircle2 size={22}/> Try building with {project.name}</h3>
          <p>{tech[project.name][3]}</p>
          <p>Start with one working example. Try an unexpected input, then write a test that shows how your project handles it.</p>
          <button className="control primary" onClick={() => {setGame(null); analyze(project);}}>Explore {project.name} <ArrowRight size={16}/></button>
          <button className="control" onClick={start}><RotateCcw size={16}/>Play again</button>
        </> : <p>No distinct results to compare. Try a different time period.</p>}
      </div>
    </Dialog>}
  </>;
}
