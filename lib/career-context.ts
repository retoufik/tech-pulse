import guide from "../data/career-guide.json" with {type:"json"};
import {regions,countries,regionOf} from "./preferences.ts";
import {hasUnsafeInput,sanitizeText} from "./input-safety.ts";

export type CareerContext={
  country:string; region:string; asOf:string; guideFound:boolean;
  rules:{text:string;sources:{label:string;url:string}[]};
  plans:{text:string;sources:{label:string;url:string}[]};
  risks:{text:string;sources:{label:string;url:string}[]};
  indicators:{worldBank:{value:number|null;year:string;source:string;label:string;units:string};who:{value:number|null;year:string;source:string;label:string;units:string}};
};

export function validateCareerQuery(country:unknown,region:unknown):string|null{
  if(typeof country!=="string"||typeof region!=="string")return null;
  const cleanCountry=sanitizeText(country,60), cleanRegion=sanitizeText(region,60);
  if(!cleanCountry||cleanRegion.length>60||hasUnsafeInput(cleanCountry,"name")||hasUnsafeInput(cleanRegion,"search"))return null;
  if(cleanCountry!=="Worldwide"&&!countries.includes(cleanCountry)&&!cleanCountry.match(/^\p{L}[\p{L}\p{N} ._-]{0,59}$/u))return null;
  if(!(regions as readonly string[]).includes(cleanRegion))return null;
  return cleanCountry;
}

const isoCountryCodes:Record<string,string>= {Morocco:"MA","United States":"USA","United Kingdom":"GBR","Canada":"CAN","France":"FRA","Germany":"DEU","India":"IND"};

async function worldBankGrowth(country:string,fetcher:typeof fetch):Promise<{value:number|null;year:string;source:string;label:string;units:string}>{
  const code=isoCountryCodes[country];
  if(!code)return {value:null,year:"not measured",source:"World Bank",label:"GDP growth",units:"%"};
  try{
    const response=await fetcher(`https://api.worldbank.org/v2/country/${encodeURIComponent(code)}/indicator/NY.GDP.MKTP.KD.ZG?format=json&per_page=1`,{signal:AbortSignal.timeout(8000),redirect:"error",cache:"no-store"});
    if(!response.ok)throw new Error("World Bank unavailable");
    const payload=await response.json() as [unknown,{value?:number;date?:string}[]];
    const item=payload[1]?.[0];
    return {value:typeof item?.value=== "number"?item.value:null,year:item?.date??"not measured",source:"World Bank",label:"GDP growth",units:"%"};
  }catch{
    return {value:null,year:"not measured",source:"World Bank",label:"GDP growth",units:"%"};
  }
}

async function whoLifeExpectancy(country:string,fetcher:typeof fetch):Promise<{value:number|null;year:string;source:string;label:string;units:string}>{
  const code=isoCountryCodes[country];
  if(!code)return {value:null,year:"not measured",source:"WHO GHO",label:"Life expectancy context",units:"years"};
  try{
    const response=await fetcher(`https://ghoapi.azureedge.net/api/WHOSIS_000001?$filter=SpatialDim%20eq%20%27${encodeURIComponent(code)}%27&$top=1`,{signal:AbortSignal.timeout(8000),redirect:"error",cache:"no-store"});
    if(!response.ok)throw new Error("WHO unavailable");
    const payload=await response.json() as {value?:{NumericValue?:number;TimeDim?:number}[]};
    const item=payload.value?.[0];
    return {value:typeof item?.NumericValue=== "number"?item.NumericValue:null,year:item?.TimeDim?String(item.TimeDim):"not measured",source:"WHO GHO",label:"Life expectancy",units:"years"};
  }catch{
    return {value:null,year:"not measured",source:"WHO GHO",label:"Life expectancy context",units:"years"};
  }
}

export function getCareerContextSync(country:string,region:string):CareerContext{
  const cleanCountry=validateCareerQuery(country,region);
  if(!cleanCountry)throw new Error("invalid_career_query");
  const entry=(guide as Record<string,unknown>)[cleanCountry] as {asOf?:string;rules?:CareerContext["rules"];plans?:CareerContext["plans"];risks?:CareerContext["risks"]}|undefined;
  const fallbackRules={text:"No verified guide is available for this market yet. Review official immigration, labour and public-health sources before making a career decision.",sources:[{label:"World Bank country information",url:"https://www.worldbank.org/en/countries"}]};
  const fallbackPlans={text:"No dated economic-plan summary has been verified for this market yet.",sources:[{label:"World Bank country information",url:"https://www.worldbank.org/en/countries"}]};
  const fallbackRisks={text:"No dated conflict, disease, climate or labour-risk summary has been verified for this market yet.",sources:[{label:"WHO global health data",url:"https://www.who.int/data"}]};
  return {
    country:cleanCountry,
    region:cleanRegion(region,cleanCountry),
    asOf:entry?.asOf??"2026-12-30",
    guideFound:Boolean(entry),
    rules:entry?.rules??fallbackRules,
    plans:entry?.plans??fallbackPlans,
    risks:entry?.risks??fallbackRisks,
    indicators:{
      worldBank:{value:null,year:"not measured",source:"World Bank",label:"GDP growth",units:"%"},
      who:{value:null,year:"not measured",source:"WHO GHO",label:"Life expectancy",units:"years"},
    },
  };
}

export async function getCareerContext(country:string,region:string,fetcher:typeof fetch=fetch):Promise<CareerContext>{
  const cleanCountry=validateCareerQuery(country,region);
  if(!cleanCountry)throw new Error("invalid_career_query");
  const entry=(guide as Record<string,unknown>)[cleanCountry] as {asOf?:string;rules?:CareerContext["rules"];plans?:CareerContext["plans"];risks?:CareerContext["risks"]}|undefined;
  const fallbackRules={text:"No verified guide is available for this market yet. Review official immigration, labour and public-health sources before making a career decision.",sources:[{label:"World Bank country information",url:"https://www.worldbank.org/en/countries"}]};
  const fallbackPlans={text:"No dated economic-plan summary has been verified for this market yet.",sources:[{label:"World Bank country information",url:"https://www.worldbank.org/en/countries"}]};
  const fallbackRisks={text:"No dated conflict, disease, climate or labour-risk summary has been verified for this market yet.",sources:[{label:"WHO global health data",url:"https://www.who.int/data"}]};
  const [worldBank,who]=await Promise.all([worldBankGrowth(cleanCountry,fetcher),whoLifeExpectancy(cleanCountry,fetcher)]);
  return {
    country:cleanCountry,
    region:cleanRegion(region,cleanCountry),
    asOf:entry?.asOf??"2026-12-30",
    guideFound:Boolean(entry),
    rules:entry?.rules??fallbackRules,
    plans:entry?.plans??fallbackPlans,
    risks:entry?.risks??fallbackRisks,
    indicators:{worldBank,who},
  };
}

function cleanRegion(region:string,country:string){
  if(region&&region!=="Worldwide")return region;
  return country==="Worldwide"?"Worldwide":regionOf(country);
}
