import {kinds, simulate, validate, type Kind, type Inputs} from "../../../lib/model";

export async function POST(request: Request) {
  const headers = {"Cache-Control": "no-store"};
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))
    return Response.json({error: "Send JSON."}, {status: 415, headers});
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let raw = "";
  let size = 0;
  if (reader) {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 8192) {
        await reader.cancel();
        return Response.json({error: "Scenario exceeds 8 KB."}, {status: 413, headers});
      }
      raw += decoder.decode(value, {stream: true});
    }
    raw += decoder.decode();
  }
  let body;
  try { body = JSON.parse(raw); } catch {
    return Response.json({error: "Invalid JSON."}, {status: 400, headers});
  }
  const kind = body?.kind as Kind;
  if (!kinds.includes(kind))
    return Response.json({error: "Unknown simulator."}, {status: 400, headers});
  const error = validate(kind, body.inputs, body.years);
  if (error) return Response.json({error}, {status: 400, headers});
  return Response.json(simulate(kind, body.inputs as Inputs, body.years), {headers});
}
