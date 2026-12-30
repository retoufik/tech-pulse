import {NextResponse} from "next/server";
import {getCareerContext,validateCareerQuery} from "@/lib/career-context";

export async function GET(request:Request){
  const url=new URL(request.url);
  const country=url.searchParams.get("country")??"Worldwide";
  const region=url.searchParams.get("region")??"Worldwide";
  if(!validateCareerQuery(country,region))return NextResponse.json({error:"unsafe_input"},{status:400});
  try{
    const context=await getCareerContext(country,region);
    return NextResponse.json(context,{headers:{"Cache-Control":"public, s-maxage=3600, stale-while-revalidate=86400"}});
  }catch{
    return NextResponse.json({error:"career_context_unavailable"},{status:503});
  }
}
