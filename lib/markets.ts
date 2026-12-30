// Shared market/city and role classifiers for collection and display-time text matching.
// Order matters: the original seven classified markets stay first for stability.

export const markets: [string, RegExp][] = [
  ["Morocco", /\b(morocco|maroc|casablanca|rabat|tangier|tanger|marrakech|fes|fez)\b/i],
  ["Germany", /\b(germany|deutschland|berlin|munich|münchen|hamburg|frankfurt|cologne|köln|stuttgart)\b/i],
  ["France", /\b(france|paris|lyon|toulouse|marseille|nantes|lille|bordeaux)\b/i],
  ["India", /\b(india|bangalore|bengaluru|delhi|new delhi|mumbai|hyderabad|pune|chennai|noida|gurgaon)\b/i],
  ["Canada", /\b(canada|toronto|vancouver|montreal|montréal|ottawa|calgary|edmonton)\b/i],
  ["United Kingdom", /\b(uk|u\.k\.|united kingdom|london|england|scotland|edinburgh|manchester|bristol|leeds)\b/i],
  ["United States", /\b(USA?|United States|San Francisco|SF|NYC|New York|Boston|Seattle|Austin|Chicago|Bay Area|Los Angeles|Denver|Atlanta|Miami|Washington DC)\b/],
  ["Japan", /\b(japan|tokyo|osaka|kyoto|yokohama|nagoya|fukuoka)\b/i],
  ["Poland", /\b(poland|polska|warsaw|warszawa|krakow|kraków|wroclaw|wrocław|gdansk|gdańsk)\b/i],
  ["Netherlands", /\b(netherlands|holland|amsterdam|rotterdam|utrecht|eindhoven|the hague)\b/i],
  ["Spain", /\b(spain|españa|madrid|barcelona|valencia|seville|sevilla|bilbao)\b/i],
  ["Italy", /\b(italy|italia|milan|milano|rome|roma|turin|torino|bologna)\b/i],
  ["Portugal", /\b(portugal|lisbon|lisboa|porto|braga|coimbra)\b/i],
  ["Switzerland", /\b(switzerland|zurich|zürich|geneva|genève|basel|bern|lausanne)\b/i],
  ["Sweden", /\b(sweden|stockholm|gothenburg|göteborg|malmö|uppsala)\b/i],
  ["Norway", /\b(norway|oslo|bergen|trondheim|stavanger)\b/i],
  ["Denmark", /\b(denmark|danmark|copenhagen|københavn|aarhus|odense)\b/i],
  ["Finland", /\b(finland|suomi|helsinki|espoo|tampere|turku)\b/i],
  ["Belgium", /\b(belgium|belgië|brussels|bruxelles|antwerp|ghent|leuven)\b/i],
  ["Austria", /\b(austria|österreich|vienna|wien|graz|linz|salzburg)\b/i],
  ["Ireland", /\b(ireland|dublin|cork|galway|limerick)\b/i],
  ["Czechia", /\b(czechia|czech republic|prague|praha|brno|ostrava)\b/i],
  ["Romania", /\b(romania|românia|bucharest|bucurești|cluj|timisoara|timișoara)\b/i],
  ["Ukraine", /\b(ukraine|kyiv|kiev|lviv|kharkiv|odesa)\b/i],
  ["Turkey", /\b(turkey|türkiye|istanbul|ankara|izmir|bursa)\b/i],
  ["United Arab Emirates", /\b(uae|united arab emirates|dubai|abu dhabi|sharjah)\b/i],
  ["Saudi Arabia", /\b(saudi arabia|riyadh|jeddah|dammam|khobar)\b/i],
  ["Egypt", /\b(egypt|cairo|alexandria|giza)\b/i],
  ["Tunisia", /\b(tunisia|tunis|sfax|sousse)\b/i],
  ["Algeria", /\b(algeria|algiers|oran|constantine)\b/i],
  ["Israel", /\b(israel|tel aviv|haifa|jerusalem)\b/i],
  ["South Africa", /\b(south africa|johannesburg|cape town|pretoria|durban)\b/i],
  ["Nigeria", /\b(nigeria|lagos|abuja|port harcourt)\b/i],
  ["Kenya", /\b(kenya|nairobi|mombasa|kisumu)\b/i],
  ["Brazil", /\b(brazil|brasil|são paulo|sao paulo|rio de janeiro|belo horizonte|curitiba)\b/i],
  ["Mexico", /\b(mexico|méxico|mexico city|cdmx|guadalajara|monterrey)\b/i],
  ["Argentina", /\b(argentina|buenos aires|córdoba|rosario)\b/i],
  ["Colombia", /\b(colombia|bogotá|bogota|medellín|medellin|cali)\b/i],
  ["Chile", /\b(chile|santiago|valparaíso|concepción)\b/i],
  ["Australia", /\b(australia|sydney|melbourne|brisbane|perth|adelaide|canberra)\b/i],
  ["New Zealand", /\b(new zealand|auckland|wellington|christchurch)\b/i],
  ["Singapore", /\b(singapore)\b/i],
  ["South Korea", /\b(south korea|korea|seoul|busan|incheon)\b/i],
  ["China", /\b(china|beijing|shanghai|shenzhen|hangzhou|guangzhou)\b/i],
  ["Taiwan", /\b(taiwan|taipei|hsinchu|kaohsiung)\b/i],
  ["Indonesia", /\b(indonesia|jakarta|bandung|surabaya|bali)\b/i],
  ["Vietnam", /\b(vietnam|viet nam|ho chi minh|hanoi|da nang)\b/i],
  ["Philippines", /\b(philippines|manila|cebu|makati|quezon city)\b/i],
  ["Malaysia", /\b(malaysia|kuala lumpur|penang|johor bahru)\b/i],
  ["Thailand", /\b(thailand|bangkok|chiang mai|phuket)\b/i],
  ["Pakistan", /\b(pakistan|karachi|lahore|islamabad|rawalpindi)\b/i],
  ["Bangladesh", /\b(bangladesh|dhaka|chittagong|sylhet)\b/i],
  ["Greece", /\b(greece|athens|thessaloniki)\b/i],
  ["Hungary", /\b(hungary|budapest|debrecen|szeged)\b/i],
  ["Bulgaria", /\b(bulgaria|sofia|plovdiv|varna)\b/i],
  ["Croatia", /\b(croatia|zagreb|split|rijeka)\b/i],
  ["Serbia", /\b(serbia|belgrade|beograd|novi sad)\b/i],
  ["Estonia", /\b(estonia|tallinn|tartu)\b/i],
  ["Lithuania", /\b(lithuania|vilnius|kaunas)\b/i],
  ["Latvia", /\b(latvia|riga)\b/i],
  ["Slovakia", /\b(slovakia|bratislava|košice)\b/i],
  ["Slovenia", /\b(slovenia|ljubljana|maribor)\b/i],
  ["Iceland", /\b(iceland|reykjavik)\b/i],
  ["Luxembourg", /\b(luxembourg)\b/i],
  ["Qatar", /\b(qatar|doha)\b/i],
  ["Kuwait", /\b(kuwait)\b/i],
  ["Bahrain", /\b(bahrain|manama)\b/i],
  ["Oman", /\b(oman|muscat)\b/i],
  ["Jordan", /\b(jordan|amman)\b/i],
  ["Lebanon", /\b(lebanon|beirut)\b/i],
  ["Ghana", /\b(ghana|accra|kumasi)\b/i],
];

export function classify(title: string) {
  const level = /junior|intern\b|stagiaire|entry.level|graduate/i.test(title) ? "Junior"
    : /senior|sénior|staff|lead|principal|expert|expérimenté|sr\./i.test(title) ? "Senior"
    : /mid.level|intermediate/i.test(title) ? "Mid-level" : "Unspecified";
  const industry = /financ|bank|fintech|trading|payment/i.test(title) ? "Finance"
    : /health|medical|biotech|clinical/i.test(title) ? "Health"
    : /educat|edtech|school/i.test(title) ? "Education"
    : /\bAI\b|machine learning|LLM|artificial intelligence/i.test(title) ? "AI / ML"
    : /security|cyber/i.test(title) ? "Security" : "Other";
  return {level, industry};
}

export function classifyCountry(title: string): string {
  return markets.find(([, pattern]) => pattern.test(title))?.[0] ?? "Other";
}

export function marketPattern(country: string): RegExp | null {
  const known = markets.find(([name]) => name === country);
  if (known) return known[1];
  if (!country || country === "Worldwide" || country === "Other") return null;
  const escaped = country.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![A-Za-z])${escaped}(?![A-Za-z])`, "i");
}
