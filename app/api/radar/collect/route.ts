import {collect} from "@/lib/collect";
import {save} from "@/lib/history";
export const maxDuration=120;
export async function GET(request:Request){
  const secret=process.env.CRON_SECRET;
  if(!secret||request.headers.get("authorization")!==`Bearer ${secret}`)return new Response(null,{status:401});
  if(!process.env.DATABASE_URL)return new Response(null,{status:503});
  try{
    const data=await collect();
    await save(data);
    return Response.json({end:data.end});
  }catch{
    return Response.json({error:"Snapshot failed. Previous history retained."},{status:502});
  }
}
