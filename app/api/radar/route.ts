import {latest} from "@/lib/history";

export async function GET(){
  return Response.json(await latest(),{headers:{"Cache-Control":"public, max-age=300, s-maxage=3600"}});
}
