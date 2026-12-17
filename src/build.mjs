// Genera il file unico Anonimizzatore_Studenti.html (JSZip incluso, funziona offline)
import fs from "node:fs"; import path from "node:path"; import url from "node:url";
const dir=path.dirname(url.fileURLToPath(import.meta.url));
const rd=f=>fs.readFileSync(path.join(dir,f));
// Immagine coordinata: stile.css, font e logo diventano parte del file (nessun collegamento esterno)
const b64=f=>rd(f).toString("base64");
const metti=(testo,a,b)=>{if(!testo.includes(a)) throw new Error("manca nel sorgente: "+a); return testo.replace(a,()=>b);};
const stile=rd("stile.css").toString("utf8")
  .replace(/url\((font\/[\w-]+\.woff2)\)/g,(_,f)=>`url(data:font/woff2;base64,${b64(f)})`)
  .replace("url(profilo.svg)","none"); // illustrazione delle sole pagine di presentazione
if(/url\((?!data:)/.test(stile)) throw new Error("stile.css contiene un collegamento non incorporato");
let src=rd("app.src.html").toString("utf8");
src=metti(src,'<link rel="stylesheet" href="stile.css">',"<style>\n/* Titillium Web: SIL Open Font License 1.1, testo in src/font/LICENZA-OFL.txt */\n"+stile+"</style>");
src=metti(src,'src="logo/logo.png"','src="data:image/png;base64,'+b64("logo/logo.png")+'"');
const jszip=fs.readFileSync(path.join(dir,"jszip.min.js"),"utf8");
if(/<\/script/i.test(jszip)) throw new Error("jszip contiene </script>");
let out=src.replace("<!--JSZIP-->",()=>"<script>/*! JSZip v3.10.1 - MIT/GPLv3 - https://stuk.github.io/jszip */\n"+jszip+"\n</script>");
fs.writeFileSync(path.join(dir,"..","Anonimizzatore_Studenti.html"),out);
if(process.argv[2]){ // build di test senza CSP
  fs.writeFileSync(process.argv[2],out.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,""));
}
console.log("ok",out.length,"bytes");
