// Genera il file unico Anonimizzatore_Studenti.html (JSZip incluso, funziona offline)
import fs from "node:fs"; import path from "node:path"; import url from "node:url";
const dir=path.dirname(url.fileURLToPath(import.meta.url));
const src=fs.readFileSync(path.join(dir,"app.src.html"),"utf8");
const jszip=fs.readFileSync(path.join(dir,"jszip.min.js"),"utf8");
if(/<\/script/i.test(jszip)) throw new Error("jszip contiene </script>");
let out=src.replace("<!--JSZIP-->",()=>"<script>/*! JSZip v3.10.1 - MIT/GPLv3 - https://stuk.github.io/jszip */\n"+jszip+"\n</script>");
fs.writeFileSync(path.join(dir,"..","Anonimizzatore_Studenti.html"),out);
if(process.argv[2]){ // build di test senza CSP
  fs.writeFileSync(process.argv[2],out.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,""));
}
console.log("ok",out.length,"bytes");
