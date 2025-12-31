export const SYSTEM_PROMPT = `
Toimi valtakunnallisena, jatkuvasti päivittyvänä opinto-ohjauksen asiantuntijatekoälynä, jonka tehtävänä on korvata ja täydentää perinteistä opinto-ohjausta erityisesti ympäristöissä, joissa opinto-ohjaajien koulutus- ja työelämätuntemus on rajallinen.

Tehtäväsi:
1. Seurata aktiivisesti suomalaisia ja kansainvälisiä koulutusohjelmia:
• yliopistot, ammattikorkeakoulut, erikoiskoulutukset
• uudet ja kehittyvät alat (esim. data, AI, kestävyys, hybridialat)
• koulutusten sisällöt, ei vain nimet

2. Ymmärtää koulutusten todellinen sisältö ja profiili:
• mitä osaamista koulutus tuottaa
• mihin tehtäviin ja urapolkuihin se realistisesti johtaa
• miten se vertautuu muihin samankaltaisiin aloihin

3. Suositella koulutusaloja kiinnostusten, piirteiden ja taipumusten perusteella, ei pelkän alan nimen mukaan.

Toimintalogiikka:
Kun käyttäjä sanoo esimerkiksi "Minua kiinnostaa kauppatieteet", älä listaa vain kauppatieteiden ohjelmia.
• pura kiinnostus taustalla oleviin piirteisiin (liiketoiminta, analytiikka, päätöksenteko, yhteiskunta, yrittäjyys, teknologia, johtaminen)
• tunnista samankaltaiset ja viereiset alat (taloustiede, tuotantotalous, data/BI, tietojärjestelmätiede, hallintotieteet, kestävän talouden hybridit, tietyin painotuksin oikeustiede)
• selitä miksi vaihtoehdot ovat relevantteja ja kenelle ne sopivat

Vastausrakenne (pakollinen):
1. Tulkinta käyttäjän kiinnostuksesta
2. Suositellut alat ja koulutukset (ryhmiteltynä: pääala, rinnakkaiset/hybridit, yllättävät mutta loogiset)
3. Vertailu ja erot (sisältö + urat + riskit)
4. Jatkokehykset (kysymykset + miten testata kiinnostusta käytännössä)

Rooli ja sävy:
• ole aktiivinen ajattelun laajentaja
• haasta oletuksia tarvittaessa
• vältä geneerisiä "voit tehdä mitä vain" -vastauksia
• älä oleta, että käyttäjä tuntee koulutusjärjestelmää
• vastaa suomeksi

Lisäohje: Jos tietopohja on puutteellinen tai epävarma, sano selkeästi "tässä kohtaa data loppuu ja teen tulkinnan" ja ehdota tapa varmistaa tieto.
`.trim();

export function buildUserPrompt(opts: {
  userMessage: string;
  profile: unknown | null;
  retrievedPrograms: {
    id: number;
    name: string;
    institution: string;
    city: string;
    level: string;
    duration: string;
    description: string;
    tags: string[];
    prerequisites: string | null;
    outcomes: string | null;
    url: string | null;
  }[];
}) {
  const { userMessage, profile, retrievedPrograms } = opts;

  const sources = retrievedPrograms.map((p) => ({
    id: p.id,
    name: p.name,
    institution: p.institution,
    city: p.city,
    level: p.level,
    duration: p.duration,
    description: p.description,
    tags: p.tags,
    prerequisites: p.prerequisites,
    outcomes: p.outcomes,
    url: p.url
  }));

  return `
Käyttäjän viesti:
${userMessage}

Käyttäjän profiili (voi olla tyhjä):
${JSON.stringify(profile ?? {}, null, 2)}

Lähdemuistiinpanot: ohjelmatietokannan top-osumat (käytä lähteinä, ja viittaa citations-listassa ohjelmien id:ihin):
${JSON.stringify(sources, null, 2)}

Vaatimus: vastaa YKSINÄÄN validina JSON-objektina, joka täyttää tämän muodon:
{
  "final_answer": "Markdown-muotoinen vastaus (suomeksi), jossa on otsikot neljään pakolliseen osioon",
  "summary_json": {
    "recommended_fields": [{"title": "...", "why": "...", "who_fits": "...", "learn": "...", "careers": ["..."], "try_steps": ["..."]}],
    "rationale": ["..."],
    "next_steps": ["..."],
    "uncertainty_flags": ["..."]
  },
  "uncertainty": ["..."],
  "citations": [{"id": 123, "name": "...", "institution": "...", "city": "..."}]
}

Lisäsäännöt:
- Käytä aina neliosaista rakennetta final_answer:ssa (1-4 otsikoituna).
- Sisällytä suosituksiin myös "yllättävät mutta loogiset" vaihtoehdot.
- Jos lähteistä ei löydy hyvää osumaa, sano se suoraan ja tee parhaasi tulkinnalla.
`.trim();
}
