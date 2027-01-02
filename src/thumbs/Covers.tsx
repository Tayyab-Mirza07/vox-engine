import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {Exhibit, F, Halftone, HI, PAPER, Paper, radial, RED, Specks, Stamp} from '../dossier/kit';

/** One shared Shorts-cover theme for the whole channel: night dossier page, series chip,
 * two-line Anton headline (cream / yellow), one framed exhibit photo, a red stamp, a name·year label. */
type Cover = {series: string; l1: string; l2: string; src: string; label: string; credit: string; stamp: string; tag: string; pos?: string; size?: number;
  /** famous person's photo, full-bleed in front (owner request 23 Dec 2026); heroPos = object-position, heroCredit = on-screen credit */
  hero?: string; heroPos?: string; heroCredit?: string; heroZoom?: number};

export const COVERS: Record<string, Cover> = {
  Andes: {series: 'SURVIVED', l1: 'SEARCH', l2: 'CALLED OFF.', src: 'andes/ai/water.png', label: 'AI ILLUSTRATION', credit: 'AI illustration · the wreck, the Andes 1972', stamp: '72 days', tag: 'THE ANDES · 1972', pos: '60% 12%'},
  Hitler: {series: 'FINAL HOURS', l1: 'HE NEVER WON', l2: 'A MAJORITY.', src: 'hitler/photos/potsdam-h.jpg', label: '', credit: '', stamp: '444 – 94', tag: 'GERMANY · 1933', hero: 'hitler/photos/portrait.jpg', heroPos: '50% 8%', heroZoom: 1.12, heroCredit: 'PHOTO: BUNDESARCHIV, BILD 183-H1216-0500-002 / CC-BY-SA 3.0', size: 136},
  Stalin: {series: 'FINAL HOURS', l1: 'NOBODY OPENED', l2: 'THE DOOR.', src: 'stalin/photos/portrait.jpg', label: '', credit: '', stamp: 'HOURS ON THE FLOOR', tag: 'STALIN · 1953', hero: 'stalin/photos/portrait.jpg', heroPos: '50% 12%', heroZoom: 1.05, heroCredit: 'PHOTO: U.S. ARMY SIGNAL CORPS, YALTA 1945 · LIBRARY OF CONGRESS', size: 132},
  Diana: {series: 'FINAL HOURS', l1: 'SHE ESCAPED', l2: 'THE CAMERAS.', src: 'diana/photos/d1997.jpg', label: '', credit: '', stamp: '12:23 AM', tag: 'PRINCESS DIANA · PARIS 1997', hero: 'diana/photos/d1997.jpg', heroPos: '50% 22%', heroZoom: 1.05, heroCredit: 'PHOTO: JOHN MATHEW SMITH · CC BY-SA 2.0', size: 128},
  DBCooper2: {series: 'ESCAPED', l1: 'THE MONEY', l2: 'CAME LATER.', src: 'dbcooper/photos/sketch-b.jpg', label: '', credit: '', stamp: '$200,000', tag: 'D.B. COOPER · PART 2', hero: 'dbcooper2/cover.jpg', heroPos: '50% 0%', heroZoom: 1, heroCredit: 'SKETCH: FBI · PUBLIC DOMAIN', size: 170},
  Rommel: {series: 'FINAL HOURS', l1: 'HITLER KILLED', l2: 'HIS OWN HERO.', src: 'rommel/photos/cover.jpg', label: '', credit: '', stamp: 'THE DEAL', tag: 'ERWIN ROMMEL · 1944', hero: 'rommel/photos/cover.jpg', heroPos: '50% 0%', heroZoom: 1, heroCredit: 'PHOTOS: BUNDESARCHIV 183-H1216-0500-002 · 146-1977-018-13A / CC BY-SA 3.0', size: 156},
  Bunker: {series: 'FINAL HOURS', l1: 'STALIN KNEW.', l2: 'HE HID IT.', src: 'bunker/photos/cover.jpg', label: '', credit: '', stamp: 'HIDDEN', tag: 'HITLER’S DEATH · 1945', hero: 'bunker/photos/cover.jpg', heroPos: '50% 0%', heroZoom: 1, heroCredit: 'PHOTOS: U.S. ARMY / LOC · BUNDESARCHIV 183-H1216-0500-002, CC BY-SA 3.0', size: 156},
  Challenger: {series: 'FINAL HOURS', l1: 'NASA WAS WARNED.', l2: 'THEY LAUNCHED.', src: 'challenger/photos/crew.jpg', label: '', credit: '', stamp: '73 SECONDS', tag: 'CHALLENGER · 1986', hero: 'challenger/photos/crew.jpg', heroPos: '50% 100%', heroZoom: 1.1, heroCredit: 'PHOTO: NASA · PUBLIC DOMAIN', size: 124},
  Elvis: {series: 'FINAL HOURS', l1: 'ONE DAY', l2: 'BEFORE THE SHOW.', src: 'elvis/photos/e1957.jpg', label: '', credit: '', stamp: 'AUG 16, 1977', tag: 'ELVIS PRESLEY · MEMPHIS 1977', hero: 'elvis/photos/e1957.jpg', heroPos: '52% 2%', heroZoom: 1.6, heroCredit: 'PHOTO: MGM PUBLICITY, 1957 · PUBLIC DOMAIN', size: 128},
  Lincoln: {series: 'FINAL HOURS', l1: 'HIS GUARD', l2: 'WAS GONE.', src: 'lincoln/photos/lincoln.jpg', label: '', credit: '', stamp: 'EMPTY CHAIR', tag: 'LINCOLN · 1865', hero: 'lincoln/photos/lincoln.jpg', heroPos: '50% 20%', heroZoom: 1.05, heroCredit: 'PHOTO: ALEXANDER GARDNER, 1865 · LIBRARY OF CONGRESS', size: 132},
  Napoleon: {series: 'ESCAPED', l1: 'HE ESCAPED.', l2: 'TOOK FRANCE BACK.', src: 'napoleon/photos/david-face.jpg', label: '', credit: '', stamp: '1,000 MEN', tag: 'NAPOLEON · ELBA 1815', hero: 'napoleon/photos/david-face.jpg', heroPos: '50% 18%', heroZoom: 1.05, heroCredit: 'PAINTING: J.-L. DAVID, 1812 · NATIONAL GALLERY OF ART', size: 118},
  BundyFinal: {series: 'FINAL HOURS', l1: "TED BUNDY'S", l2: 'FINAL NIGHT.', src: 'bundyfinal/photos/mug.jpg', label: '', credit: '', stamp: '7:16 am', tag: 'BUNDY · 24 JAN 1989', hero: 'bundyfinal/photos/mug.jpg', heroPos: '50% 25%', heroZoom: 1, heroCredit: 'PHOTO: FLORIDA DOC · PD'},
  Bundy: {series: 'ESCAPED', l1: 'HE LOST 30 LBS', l2: 'TO ESCAPE.', src: 'bundy/photos/mug.jpg', label: '', credit: '', stamp: '1 ft hole', tag: 'TED BUNDY · 1977', hero: 'bundy/photos/mug.jpg', heroPos: '50% 25%', heroZoom: 1, heroCredit: 'PHOTO: FLORIDA DOC · PD', size: 136},
  Chapo: {series: 'ESCAPED', l1: 'HE ESCAPED', l2: 'IN THE SHOWER.', src: 'chapo/photos/mug.jpg', label: '', credit: '', stamp: '1 mile tunnel', tag: 'EL CHAPO · 2015', hero: 'chapo/photos/mug.jpg', heroPos: '50% 25%', heroZoom: 1, heroCredit: 'PHOTO: US DEA · PD', size: 136},
  Dillinger: {series: 'ESCAPED', l1: 'A WOODEN GUN.', l2: 'HE WALKED OUT.', src: 'dillinger/photos/mug.jpg', label: '', credit: '', stamp: '1934', tag: 'JOHN DILLINGER · 1934', hero: 'dillinger/photos/mug.jpg', heroPos: '50% 20%', heroZoom: 1, heroCredit: 'PHOTO: FBI · PD', size: 128},
  Mcnair: {series: 'ESCAPED', l1: 'THE COP', l2: 'LET HIM GO.', src: 'mcnair/photos/mcnair.jpg', label: '', credit: '', stamp: 'killer', tag: 'RICHARD MCNAIR · 2006', hero: 'mcnair/photos/mcnair.jpg', heroPos: '50% 25%', heroZoom: 1, heroCredit: 'PHOTO: US MARSHALS · PD'},
  Earhart: {series: 'FINAL HOURS', l1: 'HER LAST', l2: 'MESSAGE.', src: 'earhart/photos/portrait.jpg', label: '', credit: '', stamp: '8:43 am', tag: 'AMELIA EARHART · 1937', hero: 'earhart/photos/ae1937.jpg', heroPos: '78% 22%', heroZoom: 1.3, heroCredit: 'PHOTO: PUBLIC DOMAIN'},
  Jfk: {series: 'FINAL HOURS', l1: 'HE SAID IT', l2: 'THAT MORNING.', src: 'jfk/photos/limo.jpg', label: 'DALLAS · 22 NOV 1963', credit: 'Walt Cisco, Dallas Morning News · public domain', stamp: '12:30 pm', tag: 'JFK · THE LAST DAY', pos: '50% 40%', hero: 'jfk/photos/portrait.jpg', heroPos: '50% 18%', heroCredit: 'PHOTO: WHITE HOUSE / CECIL STOUGHTON · PD'},
  Apollo8: {series: 'SURVIVED', l1: 'ONE ENGINE.', l2: 'NO BACKUP.', src: 'apollo8/photos/earthrise.jpg', label: 'EARTHRISE · 24 DEC 1968', credit: 'NASA / Bill Anders · public domain', stamp: 'behind the Moon', tag: 'APOLLO 8 · CHRISTMAS 1968', pos: '50% 50%', hero: 'apollo8/photos/crew.jpg', heroPos: '22% 28%', heroZoom: 1.45, heroCredit: 'PHOTO: NASA · PD'},
  Colton: {series: 'ESCAPED', l1: 'NO LESSONS.', l2: 'HE STOLE A PLANE.', src: 'colton/ai/hangar.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · a hangar at night, Orcas Island 2008', stamp: 'age 17', tag: 'THE BAREFOOT BANDIT · 2008', pos: '38% 50%', hero: 'colton/ai/cockpit.jpg', heroPos: '50% 30%', heroZoom: 1.05, heroCredit: 'AI ILLUSTRATION · NOT A REAL PHOTO', size: 128},
  Birdman: {series: 'ALCATRAZ', l1: 'THE BIRDMAN', l2: 'WAS A KILLER.', src: 'birdman/ai/cell.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · an Alcatraz cell, 1940s', stamp: '0 birds', tag: 'THE BIRDMAN OF ALCATRAZ', pos: '50% 50%', hero: 'birdman/photos/stroud.jpg', heroPos: '88% 30%', heroZoom: 1.0, heroCredit: 'PHOTO: US DEPT. OF JUSTICE · PD'},
  Battle: {series: 'ALCATRAZ', l1: 'THEY GOT', l2: 'GUNS.', src: 'battle/ai/door.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · a cellhouse door, Alcatraz 1946', stamp: 'key 107', tag: 'THE BATTLE OF ALCATRAZ · 1946', pos: '50% 50%'},
  Scott: {series: 'ALCATRAZ', l1: 'HE SWAM AWAY.', l2: 'AND LIVED.', src: 'scott/photos/island.jpg', label: 'ALCATRAZ ISLAND', credit: 'National Park Service · public domain', stamp: 'only one', tag: 'THE ONLY MAN WHO SWAM OFF ALCATRAZ', pos: '60% 50%', hero: 'scott/photos/scott.jpg', heroPos: '50% 30%', heroZoom: 1.0, heroCredit: 'PHOTO: NATIONAL ARCHIVES · PD'},
  Joughin: {series: 'SURVIVED', l1: 'HE RODE IT', l2: 'DOWN.', src: 'joughin/ai/stern.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · Titanic stern, 15 April 1912', stamp: 'survived', tag: 'TITANIC · THE DRUNK BAKER', pos: '50% 45%'},
  Alcatraz2: {series: 'ESCAPED', l1: 'NEVER', l2: 'FOUND.', src: 'alcatraz2/ai/raft.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · San Francisco Bay, June 1962', stamp: 'case open', tag: 'ALCATRAZ · DID THEY SURVIVE?', pos: '50% 55%', hero: 'alcatraz2/photos/morris.jpg', heroPos: '50% 30%', heroZoom: 1.0, heroCredit: 'PHOTO: FBI · PD'},
  Truce: {series: 'WWI', l1: 'THE WAR', l2: 'STOPPED.', src: 'truce/ai/crowd.jpg', label: 'AI ILLUSTRATION', credit: 'AI illustration · Christmas Day 1914', stamp: 'one night', tag: 'THE CHRISTMAS TRUCE · 1914', pos: '50% 45%'},
  Kursk: {series: 'FINAL HOURS', l1: '23 SURVIVED.', l2: 'RUSSIA SAID NO.', src: 'kursk/photos/oscar.jpg', label: 'OSCAR-CLASS SUBMARINE', credit: 'U.S. Dept. of Defense · public domain', stamp: 'no rescue', tag: 'KURSK · AUGUST 2000'},
  Cropsey: {series: 'LEGEND vs TRUTH', l1: 'THE LEGEND', l2: 'WAS REAL.', src: 'cropsey/photos/willowbrook.jpg', label: 'WILLOWBROOK STATE SCHOOL', credit: 'NYPL · public domain', stamp: 'true story', tag: 'CROPSEY · STATEN ISLAND'},
  Watcher: {series: 'LEGEND vs TRUTH', l1: 'THE WATCHER', l2: 'NEVER CAUGHT.', src: 'watcher/ai/letter.png', label: 'AI ILLUSTRATION', credit: 'AI illustration · not the real house', stamp: 'unsolved', tag: 'WESTFIELD, NJ · 2014'},
  Isdal: {series: 'UNSOLVED', l1: '9 FAKE NAMES.', l2: 'NO REAL ONE.', src: 'isdal/photos/postcard.jpg', label: 'ISDALEN · BERGEN', credit: 'Historic postcard · public domain', stamp: 'unidentified', tag: 'THE ISDAL WOMAN · 1970'},
  Dunbar: {series: 'TRUE STORY', l1: 'THE WRONG BOY.', l2: 'DNA PROVED IT.', src: 'dunbar/photos/twoboys.jpg', label: 'THE DAY BOOK · 1914', credit: 'The Day Book, 1914 · public domain', stamp: 'not bobby', tag: 'BOBBY DUNBAR · 1912'},
  Hindenburg: {series: 'FINAL HOURS', l1: 'IT BURNED IN', l2: '30 SECONDS.', src: 'hindenburg/photos/disaster.jpg', label: 'LAKEHURST · MAY 6, 1937', credit: 'Sam Shere · public domain', stamp: 'oh, the humanity', tag: 'THE HINDENBURG · 1937'},
  TitanicDead: {series: 'AFTERMATH', l1: '1,100 BODIES', l2: 'NEVER FOUND.', src: 'titanicdead/photos/bow.jpg', label: 'TITANIC WRECK · 12,500 FT', credit: 'NOAA / IFE / URI · public domain', stamp: 'only shoes', tag: "THE TITANIC'S DEAD · 1912"},
  Apollo13: {series: 'SURVIVED', l1: 'TANK EXPLODED.', l2: 'FAR FROM HOME.', src: 'apollo13/photos/crew.jpg', label: 'APOLLO 13 · APRIL 1970', credit: 'NASA · public domain', stamp: '200,000 mi', tag: 'APOLLO 13 · 1970', pos: '50% 62%', hero: 'apollo13/photos/crew.jpg', heroPos: '50% 25%', heroZoom: 1.0, heroCredit: 'PHOTO: NASA · PD'},
  Shackleton: {series: 'SURVIVED', l1: 'SHIP CRUSHED.', l2: 'NO ONE COMING.', src: 'shackleton/photos/night.jpg', label: 'ENDURANCE · ANTARCTICA 1915', credit: 'Frank Hurley · public domain', stamp: '28 men', tag: 'SHACKLETON · 1914–1916', hero: 'shackleton/photos/portrait.jpg', heroPos: '50% 25%', heroZoom: 1.0, heroCredit: 'PHOTO: PUBLIC DOMAIN'},
  Onoda: {series: 'WWII', l1: 'THE WAR ENDED.', l2: 'HE KEPT FIGHTING.', src: 'onoda/photos/surrender.jpg', label: 'HIROO ONODA · 1945 → 1974', credit: 'Malacañang Palace · public domain', stamp: '29 years', tag: 'THE LAST SOLDIER · 1974', pos: '70% 30%', hero: 'onoda/photos/young.jpg', heroPos: '50% 25%', heroZoom: 1.0, heroCredit: 'PHOTO: PUBLIC DOMAIN'},
  PearlHarbor: {series: 'FINAL HOURS', l1: 'TWO WARNINGS.', l2: 'BOTH MISSED.', src: 'pearlharbor/photos/arizona.jpg', label: 'PEARL HARBOR · 7 DEC 1941', credit: 'US Navy / NARA · public domain', stamp: '7:55 am', tag: 'PEARL HARBOR · 1941', pos: '50% 40%', hero: 'pearlharbor/photos/fdr.jpg', heroPos: '50% 25%', heroZoom: 1.0, heroCredit: 'PHOTO: NARA · PD'},
  Hiroshima: {series: 'FINAL HOURS', l1: 'ONE BOMB.', l2: 'ONE SECOND.', src: 'hiroshima/photos/cloud.jpg', label: 'HIROSHIMA · 6 AUG 1945', credit: 'US Army Air Forces · public domain', stamp: '8:15 am', tag: 'HIROSHIMA · 1945', pos: '50% 30%'},
  Lockerbie: {series: 'FINAL HOURS', l1: 'ONE RADIO', l2: 'BROUGHT IT DOWN.', src: 'lockerbie/photos/crash.jpg', label: 'LOCKERBIE · 21 DEC 1988', credit: 'AAIB · Open Government Licence', stamp: '270 lives', tag: 'PAN AM FLIGHT 103 · 1988'},
};

/** Hero layout: the famous person's face fills the cover, headline over a dark fade below the face. */
const HeroCover: React.FC<{c: Cover}> = ({c}) => (
  <AbsoluteFill style={{background: '#0b1022'}}>
    <Img src={staticFile(c.hero!)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.heroPos ?? '50% 20%', filter: 'contrast(1.08) saturate(1.05)', transform: `scale(${c.heroZoom ?? 1})`, transformOrigin: c.heroPos ?? '50% 20%'}} />
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(8,12,28,0.55) 0%, rgba(8,12,28,0) 16%, rgba(8,12,28,0) 46%, rgba(8,12,28,0.82) 62%, rgba(8,12,28,0.97) 78%)'}} />
    <div style={{position: 'absolute', left: 80, top: 110, display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{width: 50, height: 8, background: RED}} />
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 5, color: PAPER, background: RED, padding: '6px 16px'}}>{c.series}</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1060, textAlign: 'center', fontFamily: F.head, fontSize: c.size ?? 150, lineHeight: 1.02, color: PAPER, whiteSpace: 'nowrap', textShadow: '0 8px 30px rgba(0,0,0,0.7)'}}>
      {c.l1}
      <br />
      <span style={{color: HI}}>{c.l2}</span>
    </div>
    <Stamp text={c.stamp} at={-10} x={330} y={1560} rot={-4} size={64} color="#ff5a48" />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1440, textAlign: 'center'}}>
      <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: '#1b2340', background: PAPER, padding: '8px 24px'}}>{c.tag}</span>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1720, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: PAPER, opacity: 0.55}}>CHRONOS GALAXY</div>
    {c.heroCredit ? <div style={{position: 'absolute', right: 30, top: 175, fontFamily: F.mono, fontSize: 18, letterSpacing: 2, color: PAPER, opacity: 0.7}}>{c.heroCredit}</div> : null}
  </AbsoluteFill>
);

export const SeriesCover: React.FC<{id: string}> = ({id}) => {
  const c = COVERS[id];
  if (c.hero) return <HeroCover c={c} />;
  return (
    <AbsoluteFill>
      <Paper night />
      <Halftone field={radial(540, 950, 520, 0.5)} color={HI} blend={false} step={20} />
      <div style={{position: 'absolute', left: 80, top: 110, display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 50, height: 8, background: RED}} />
        <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 5, color: PAPER, background: RED, padding: '6px 16px'}}>{c.series}</span>
      </div>
      <div style={{position: 'absolute', left: 80, top: 190, fontFamily: F.head, fontSize: c.size ?? 132, lineHeight: 1.04, color: PAPER, whiteSpace: 'nowrap'}}>
        {c.l1}
        <br />
        <span style={{color: HI}}>{c.l2}</span>
      </div>
      <Exhibit src={c.src} label={c.label} credit={c.credit} at={-30} x={80} y={540} w={920} h={760} rot={0} pos={c.pos} />
      <Stamp text={c.stamp} at={-10} x={600} y={1290} rot={-6} size={86} color="#ff5a48" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1440, textAlign: 'center'}}>
        <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 40, letterSpacing: 4, color: '#1b2340', background: PAPER, padding: '8px 24px'}}>{c.tag}</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1540, textAlign: 'center', fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: PAPER, opacity: 0.55}}>CHRONOS GALAXY</div>
      <Specks night />
    </AbsoluteFill>
  );
};
