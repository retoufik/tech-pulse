import { connection } from "next/server";
import Workspace from "@/components/radar/Workspace";
import { latest } from "@/lib/history";

export default async function Radar() {
  await connection();
  return <Workspace data={await latest()} />;
}
