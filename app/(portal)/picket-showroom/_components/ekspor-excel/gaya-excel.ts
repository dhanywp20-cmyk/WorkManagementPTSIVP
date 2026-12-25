export type Gaya = Record<string, unknown>;
export type Sel = { v: unknown; s: Gaya; t: string };

const border = {top:{style:'thin',color:{rgb:'D1D5DB'}},bottom:{style:'thin',color:{rgb:'D1D5DB'}},left:{style:'thin',color:{rgb:'D1D5DB'}},right:{style:'thin',color:{rgb:'D1D5DB'}}};
export const boldBorder = {top:{style:'thin',color:{rgb:'000000'}},bottom:{style:'thin',color:{rgb:'000000'}},left:{style:'thin',color:{rgb:'000000'}},right:{style:'thin',color:{rgb:'000000'}}};
export const hdrStyle = {font:{name:'Arial',bold:true,sz:11,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'991B1B'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center',wrapText:true},border:boldBorder};
export const hdrBlue = {font:{name:'Arial',bold:true,sz:11,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'1E3A5F'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center',wrapText:true},border:boldBorder};
export const secHdr = {font:{name:'Arial',bold:true,sz:10,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'DC2626'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center'},border:boldBorder};
export const secHdrGreen = {font:{name:'Arial',bold:true,sz:10,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'059669'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center'},border:boldBorder};
export const secHdrPurple = {font:{name:'Arial',bold:true,sz:10,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'7C3AED'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center'},border:boldBorder};
export const secHdrBlue2 = {font:{name:'Arial',bold:true,sz:10,color:{rgb:'FFFFFF'}},fill:{fgColor:{rgb:'2563EB'},patternType:'solid'},alignment:{horizontal:'center',vertical:'center'},border:boldBorder};
export const cellStyle = {font:{name:'Arial',sz:10},alignment:{vertical:'center',wrapText:true},border};
export const altStyle = {...cellStyle,fill:{fgColor:{rgb:'FFF5F5'},patternType:'solid'}};
export const titleStyle = {font:{name:'Arial',bold:true,sz:16,color:{rgb:'991B1B'}},alignment:{horizontal:'left',vertical:'center'}};
export const subTitleStyle = {font:{name:'Arial',sz:10,color:{rgb:'6B7280'}},alignment:{horizontal:'left',vertical:'center'}};

export const ctr = (v: unknown, s: Gaya): Sel => ({v,s,t:typeof v==='number'?'n':'s'});
export const cell = (v: unknown,s?: Gaya): Sel => ({v,s:s||cellStyle,t:typeof v==='number'?'n':'s'});
export const empty = (s?: Gaya): Sel => ({v:'',s:s||cellStyle,t:'s'});
export const row0 = (n:number,s?: Gaya) => Array(n).fill(null).map(()=>empty(s));

export const barisSeling = (i:number) => i%2===0?cellStyle:altStyle;
export const rataTengah = (gaya: Gaya) => ({...gaya,alignment:{horizontal:'center',vertical:'center'}});

export const kgColorMap:Record<string,{bg:string;fg:string}> = {
  'Demo Product'   :{bg:'DBEAFE',fg:'1E40AF'},
  'RnD'            :{bg:'EDE9FE',fg:'6D28D9'},
  'Maintenance'    :{bg:'FEF3C7',fg:'92400E'},
  'Shooting Markom':{bg:'D1FAE5',fg:'065F46'},
};
export const kgStyle=(jenis:string,base: Gaya={})=>({
  ...base,...cellStyle,
  ...(kgColorMap[jenis]?{font:{name:'Arial',sz:10,bold:true,color:{rgb:kgColorMap[jenis].fg}},fill:{fgColor:{rgb:kgColorMap[jenis].bg},patternType:'solid'}}:{}),
});

export const picStyle=(team:string,base: Gaya={})=>{
  const colors:Record<string,{bg:string;fg:string}> = {'PTS IVP':{bg:'FEE2E2',fg:'991B1B'},'PTS UMP':{bg:'DBEAFE',fg:'1E3A5F'},'PTS MVI':{bg:'EDE9FE',fg:'6D28D9'}};
  const c=colors[team]||{bg:'F3F4F6',fg:'374151'};
  return{...base,...cellStyle,font:{name:'Arial',sz:9,bold:true,color:{rgb:c.fg}},fill:{fgColor:{rgb:c.bg},patternType:'solid'}};
};
