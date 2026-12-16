import ExcelJS from "exceljs"; import fs from "node:fs";
import {Document,Packer,Paragraph,TextRun,Table,TableRow,TableCell,HeadingLevel,WidthType,Header,Footer} from "docx";
const out=process.argv[2]; fs.mkdirSync(out,{recursive:true});
// [cognome, nome, sesso] — dati inventati; include casi limite: cognomi uguali, cognomi composti, apostrofi, accenti, doppi nomi
const S=[["Rossi","Mario","M"],["Rossi","Luca","M"],["Bianchi","Giulia Maria","F"],["De Luca","Anna","F"],["Esposito","Francesco","M"],
["Ricci","Sofia","F"],["Marino","Alessandro","M"],["Greco","Aurora","F"],["Bruno","Leonardo","M"],["Gallo","Ginevra","F"],
["Conti","Lorenzo","M"],["D'Angelo","Beatrice","F"],["Mancini","Tommaso","M"],["Costa","Alice","F"],["Giordano","Riccardo","M"],
["Rizzo","Emma","F"],["Lombardi","Niccolò","M"],["Moretti","Chiara","F"],["Barbieri","Gabriele","M"],["Fontana","Martina","F"],
["Santoro","Pietro Paolo","M"],["Mariani","Giorgia","F"],["Rinaldi","Matteo","M"],["Caruso","Elena","F"],["Ferrara","Davide","M"],
["Galli","Noemi","F"],["Di Stefano","Andrea","M"],["Martini","Camilla","F"],["Leone","Samuele","M"],["Longo","Viola","F"]];
let seed=42; const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648; const pick=a=>a[Math.floor(rnd()*a.length)];
const MC="ABCDEHLMPRST", L="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const cons=s=>(s.toUpperCase().replace(/[^A-Z]/g,"").replace(/[AEIOU]/g,"")+"XXX");
const vow=s=>s.toUpperCase().replace(/[^AEIOU]/g,"");
const cf3=s=>(cons(s).replace(/X+$/,"")+vow(s)+"XXX").slice(0,3);
const pad=n=>String(n).padStart(2,"0");
const studs=S.map(([c,n,sx],i)=>{
  const d=new Date(Date.UTC(2010,Math.floor(rnd()*12),1+Math.floor(rnd()*28)));
  const yy=pad(d.getUTCFullYear()%100), dd=d.getUTCDate()+(sx==="F"?40:0);
  const cf=cf3(c)+cf3(n.split(" ")[0])+yy+MC[d.getUTCMonth()]+pad(dd)+"H501"+pick(L);
  const nn=n.split(" ")[0].toLowerCase().normalize("NFD").replace(/[^a-z]/g,""), cc=c.toLowerCase().replace(/[^a-z]/g,"");
  return {c,n,sx,d,cf,email:`${nn}.${cc}@studenti.scuolaesempio.it`,tel:`3${Math.floor(20+rnd()*79)} ${Math.floor(1000000+rnd()*8999999)}`,
    voti:[5,6,7,8,9].map(()=>4+Math.floor(rnd()*7)), genitore:pick(["Paola","Marco","Laura","Stefano","Silvia","Roberto"])+" "+c};
});
const fmt=d=>pad(d.getUTCDate())+"/"+pad(d.getUTCMonth()+1)+"/"+d.getUTCFullYear();
const NOTE=[s=>`${s.n} partecipa attivamente.`,s=>`Assente il 12/11/2025, giustificato.`,s=>`${s.c} deve recuperare la verifica del 03/12/2025.`,
 s=>`Colloquio con il genitore ${s.genitore} il 20 novembre 2025.`,s=>`${s.n} ${s.c} ha consegnato in ritardo la relazione.`,s=>``,s=>`Lavora bene in coppia con ${studs[(studs.indexOf(s)+1)%30].n}.`];

// ---------- EXCEL ----------
const wb=new ExcelJS.Workbook(); wb.creator="Prof. Esempio";
const ws=wb.addWorksheet("Anagrafica 3B");
ws.addRow(["Registro classe 3B — a.s. 2025/26 (DATI DI TEST INVENTATI)"]).font={bold:true,size:13};
const h=ws.addRow(["N.","Cognome","Nome","Data di nascita","Codice fiscale","Email","Cellulare","Media","Note"]);
h.font={bold:true}; h.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFDCE6F1"}});
studs.forEach((s,i)=>{const r=ws.addRow([i+1,s.c,s.n,s.d,s.cf,s.email,s.tel,null,NOTE[i%NOTE.length](s)]);
  r.getCell(8).value={formula:`AVERAGE('Voti'!C${i+2}:G${i+2})`}; });
ws.getColumn(4).numFmt="dd/mm/yyyy"; ws.getColumn(8).numFmt="0.00";
[5,14,16,13,20,36,14,8,55].forEach((w,i)=>ws.getColumn(i+1).width=w);
const wv=wb.addWorksheet("Voti");
const dates=[new Date(Date.UTC(2025,9,8)),new Date(Date.UTC(2025,9,22)),new Date(Date.UTC(2025,10,5)),new Date(Date.UTC(2025,10,19)),new Date(Date.UTC(2025,11,3))];
const hv=wv.addRow(["Studente","Classe",...dates]); hv.font={bold:true}; for(let c=3;c<=7;c++) hv.getCell(c).numFmt="dd/mm/yyyy";
studs.forEach(s=>wv.addRow([`${s.c} ${s.n}`,"3B",...s.voti]));
wv.getColumn(1).width=26;
const wa=wb.addWorksheet("Assenze");
const ha=wa.addRow(["Cognome e nome","Data assenza","Motivo"]); ha.font={bold:true};
for(let k=0;k<25;k++){const s=pick(studs); wa.addRow([`${s.c} ${s.n}`,new Date(Date.UTC(2025,8+Math.floor(rnd()*4),1+Math.floor(rnd()*28))),pick(["Malattia","Motivi familiari","Visita medica","Non giustificata"])]);}
wa.getColumn(2).numFmt="dd/mm/yyyy"; wa.getColumn(1).width=26; wa.getColumn(2).width=14; wa.getColumn(3).width=20;
await wb.xlsx.writeFile(out+"/test_classe_3B.xlsx");

// ---------- WORD ----------
const P=(t,o={})=>new Paragraph({children:[new TextRun({text:t,...o})],spacing:{after:120}});
const cell=(t,b)=>new TableCell({children:[new Paragraph({children:[new TextRun({text:String(t),bold:!!b})]})]});
const giudizi=["Ottimo","Distinto","Buono","Discreto","Sufficiente","Non sufficiente"];
const tbl=new Table({width:{size:100,type:WidthType.PERCENTAGE},rows:[
  new TableRow({tableHeader:true,children:["Nominativo","Data di nascita","Comportamento","Profitto","Osservazioni"].map(t=>cell(t,true))}),
  ...studs.map((s,i)=>new TableRow({children:[cell(`${s.c} ${s.n}`),cell(fmt(s.d)),cell(pick(giudizi.slice(0,4))),cell(pick(giudizi)),
    cell(i%5===0?`Contattare la famiglia (${s.email})`:i%7===0?`CF ${s.cf} da verificare in segreteria`:"")]}))]});
const doc=new Document({sections:[{
 headers:{default:new Header({children:[P("Istituto di prova — Classe 3B — documento di TEST con dati inventati",{italics:true,size:18})]})},
 footers:{default:new Footer({children:[P("Coordinatore di classe — verbale del 27/11/2025",{size:18})]})},
 children:[
  new Paragraph({text:"Verbale del Consiglio di Classe 3B",heading:HeadingLevel.HEADING_1}),
  P("Il giorno 27 novembre 2025 alle ore 15:00 si è riunito il Consiglio della classe 3B per la valutazione infra-quadrimestrale."),
  new Paragraph({text:"1. Andamento generale",heading:HeadingLevel.HEADING_2}),
  new Paragraph({children:[new TextRun("La classe, composta da 30 studenti, mostra un andamento complessivamente discreto. Si segnalano in positivo "),
    new TextRun({text:"Giulia Maria Bianchi",bold:true}),new TextRun(", "),new TextRun({text:"Niccolò Lombardi",bold:true}),new TextRun(" e "),
    new TextRun({text:"Beatrice D'Angelo",bold:true}),new TextRun(", che hanno ottenuto risultati eccellenti nelle verifiche del 22/10/2025 e del 05/11/2025.")],spacing:{after:120}}),
  P("Destano preoccupazione ROSSI LUCA e Andrea Di Stefano, con numerose insufficienze. Rossi Mario invece è migliorato rispetto al primo mese. Si ricorda che i due Rossi non sono parenti."),
  P("Anna De Luca (nata il "+fmt(studs[3].d)+") ha presentato certificazione; la famiglia è raggiungibile al "+studs[3].tel+"."),
  new Paragraph({text:"2. Situazione individuale",heading:HeadingLevel.HEADING_2}),
  tbl,
  new Paragraph({text:"3. Interventi",heading:HeadingLevel.HEADING_2}),
  ...studs.filter((_,i)=>i%4===1).map(s=>P(`${s.n} ${s.c}: attivare corso di recupero a partire dal 15/12/2025; comunicazione a ${s.genitore.split(" ")[0]} (genitore) entro il 2025-12-05.`)),
  P("Pietro Paolo Santoro e Pietro Santoro sono la stessa persona; Lombardi parteciperà alle Olimpiadi di matematica con Sofia Ricci e Matteo Rinaldi."),
  P("La seduta è tolta alle ore 16:30.")]}]});
fs.writeFileSync(out+"/test_verbale_3B.docx",await Packer.toBuffer(doc));
console.log("ok", studs.slice(0,3).map(s=>s.cf+" "+fmt(s.d)).join(" | "));
