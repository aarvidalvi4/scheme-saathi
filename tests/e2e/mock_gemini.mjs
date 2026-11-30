// Minimal stand-in for the Gemini REST API so the whole app can be exercised without a real key.
import http from 'node:http';
const log = [];
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    if (req.url === '/__log') { res.end(JSON.stringify(log)); return; }
    let j = {}; try { j = JSON.parse(body || '{}'); } catch {}
    const contents = JSON.stringify(j.contents || '');
    let text, kind;
    if (contents.includes('inlineData')) {
      kind = 'transcribe'; text = 'I am a woman';
    } else if (contents.includes('Answer options')) {
      kind = 'match';
      const said = (contents.match(/The citizen said[^"]*\\"([^\\]*)\\"/) || [])[1] || '';
      const opts = [...contents.matchAll(/- ([a-zA-Z0-9]+): /g)].map((m) => m[1]);
      let choice = 'none';
      if (/woman|महिला/i.test(said) && opts.includes('woman')) choice = 'woman';
      else if (/\bman\b/i.test(said) && opts.includes('man')) choice = 'man';
      else if (/\bno\b/i.test(said) && opts.includes('no')) choice = 'no';
      text = JSON.stringify({ choice });
    } else if (contents.includes('Household') || contents.includes('Computed eligibility')) {
      kind = 'explain'; text = 'You qualify for several schemes. Complete e-KYC first.';
    } else {
      kind = 'ask';
      text = JSON.stringify({
        answer: 'As a farmer you can apply for PM-KISAN and crop insurance. Keep your 7/12 extract ready.',
        matchedSchemeIds: ['pm-kisan', 'pik-vima', 'not-a-real-id'],
        suggestedAction: 'Open the PM-KISAN checklist',
      });
    }
    let audio;
    try {
      const part = (j.contents?.[0]?.parts || []).find((x) => x.inlineData);
      if (part) {
        const b = Buffer.from(part.inlineData.data, 'base64');
        audio = { mime: part.inlineData.mimeType, riff: b.subarray(0, 4).toString(), wave: b.subarray(8, 12).toString(), rate: b.readUInt32LE(24), channels: b.readUInt16LE(22), bits: b.readUInt16LE(34), bytes: b.length, dataLen: b.readUInt32LE(40) };
      }
    } catch {}
    log.push({ url: req.url, kind, ct: req.headers['content-type'], audio });
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text }] }, finishReason: 'STOP', index: 0 }] }));
  });
});
server.listen(4010, () => console.log('mock gemini on 4010'));
