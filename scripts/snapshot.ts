import fs from "node:fs";
import path from "node:path";
import { collect } from "../lib/collect.ts";

async function main(){
  const snapshot=await collect();
  const output=path.resolve(process.cwd(),"lib/snapshot.json");
  const backup=path.resolve(process.cwd(),"lib/snapshot.before-open-career.json");
  if(fs.existsSync(output)&&!fs.existsSync(backup))fs.copyFileSync(output,backup);
  fs.writeFileSync(output,JSON.stringify(snapshot,null,2)+"\n");
  console.log(JSON.stringify({end:snapshot.end,days:snapshot.days,jobs:snapshot.jobs.length,sources:snapshot.sources}));
}
main().catch(error=>{console.error(error instanceof Error?error.message:error);process.exit(1);});
