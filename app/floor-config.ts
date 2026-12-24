// Illustrative floor-plan coordinates, not inventory or live availability.
// A client's catalog rate ID is the game ID; table IDs must be unique across floors.
// Walls and label positions use the plan's 400 × 300 viewBox. Table centers use the same units.
export type PlanTable = { id: string; label: string; game: string; x: number; y: number };
export type PlanFloor = {
  id: string; label: string; walls: string;
  spaces: { x: number; y: number; label: string }[];
  tables: PlanTable[];
};
export const floors: PlanFloor[] = [
  {
    id: 'ground', label: '1 этаж',
    walls: 'M157 275H17V25H383V275H222 M17 224H103V275 M287 25V67 M327 67H383 M293 216V275 M293 216H345',
    spaces: [{x: 59,y:254,label:'Гардероб'},{x:334,y:49,label:'Бар'},{x:340,y:251,label:'Лестница'},{x:190,y:280,label:'Вход'}],
    tables: [
      {id:'g01',label:'01',game:'pool',x:84,y:84}, {id:'g02',label:'02',game:'pool',x:194,y:84},
      {id:'g03',label:'03',game:'pyramid',x:84,y:165}, {id:'g04',label:'04',game:'pyramid',x:194,y:165},
      {id:'g05',label:'05',game:'pool',x:318,y:136},
    ],
  },
  {
    id: 'upper', label: '2 этаж',
    walls: 'M291 275H17V25H310V57H383V275H354 M17 207H112 M112 244V275 M275 191H383 M275 191V222',
    spaces: [{x:64,y:248,label:'Лаунж'},{x:330,y:235,label:'Лестница'}],
    tables: [
      {id:'u06',label:'06',game:'pyramid',x:83,y:80}, {id:'u07',label:'07',game:'pool',x:196,y:80},
      {id:'u08',label:'08',game:'pyramid',x:83,y:157}, {id:'u09',label:'09',game:'pool',x:196,y:183},
      {id:'u10',label:'10',game:'pyramid',x:317,y:122},
    ],
  },
];
export type Preferences = { floorId: string; tableIds: string[] };
export function slotGame(table:PlanTable,rates?:readonly {id:string}[]) {
  if(!rates?.length || rates.some(r=>r.id===table.game)) return table.game;
  const ids=rates.map(x=>x.id);
  if(ids.includes('k8') && table.game==='pool')return 'k8';
  return ids[(Number(table.label)-1)%ids.length];
}
export function matchTables(f: Preferences, game: string, rates?:readonly {id:string}[]) {
  const floor = floors.find(x => x.id === f.floorId);
  return floor?.tables.filter(t => f.tableIds.includes(t.id) && (!game || slotGame(t,rates) === game)) ?? [];
}
export function floorSummary(f: Preferences, game: string, rates?:readonly {id:string}[]) {
  const floor = floors.find(x => x.id === f.floorId);
  if (!floor) return '';
  const tables = matchTables(f, game,rates).map(t => '№' + t.label);
  return [floor.label, tables.length ? (tables.length > 1 ? 'столы ' : 'стол ') + tables.join(', ') : 'без номера стола'].join(' · ');
}
