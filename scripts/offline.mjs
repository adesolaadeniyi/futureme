import {build} from "esbuild";
import {readFile, writeFile} from "node:fs/promises";
import {resolve} from "node:path";

const output = resolve(process.argv[2] ?? "../FutureMe-v0.1.html");
const {outputFiles} = await build({
  stdin: {
    contents: 'import {createRoot} from "react-dom/client"; import App from "./app/simulator"; createRoot(document.getElementById("root")).render(<App/>);',
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  jsx: "automatic",
  define: {"process.env.NODE_ENV": '"production"'},
  bundle: true, minify: true, write: false, legalComments: "inline",
});
const stylesheet = await readFile("app/style.css", "utf8");
const script = outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
await writeFile(output, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>FutureMe · Decision simulator</title><style>${stylesheet}</style></head>
<body><div id="root"></div><script>${script}</script></body></html>`);
console.log(output);
