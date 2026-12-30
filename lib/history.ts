import {readFile} from "node:fs/promises";
import path from "node:path";
import {and,desc,eq,sql} from "drizzle-orm";
import {db,techSnapshots} from "@/db";
import type {Snapshot} from "./radar";

const source="radar-v1";
export async function latest():Promise<Snapshot>{
  const fallback:Snapshot=JSON.parse(await readFile(path.join(process.cwd(),"lib/snapshot.json"),"utf8"));
  if(process.env.CRON_SECRET && process.env.DATABASE_URL){
    try{
      const [record]=await db.select({data:techSnapshots.metadata}).from(techSnapshots)
        .where(eq(techSnapshots.source,source)).orderBy(desc(techSnapshots.fetchedAt)).limit(1);
      const stored=record?.data as Snapshot|undefined;
      if(stored && stored.end>=fallback.end)return stored;
    }catch{console.warn("Radar database unavailable. Using the dated snapshot.");}
  }
  return fallback;
}
export async function save(data:Snapshot){
  await db.transaction(async tx=>{
    await tx.execute(sql`select pg_advisory_xact_lock(763320)`);
    await tx.delete(techSnapshots).where(and(eq(techSnapshots.source,source),
      sql`(${techSnapshots.technology} = ${data.end} OR ${techSnapshots.fetchedAt} < now() - interval '14 days')`));
    await tx.insert(techSnapshots).values({source,technology:data.end,metadata:data});
  });
}
