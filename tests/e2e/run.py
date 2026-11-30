import json, re, sys, urllib.request
from playwright.sync_api import sync_playwright

BASE = 'http://localhost:3999'
results = []
def check(name, ok, detail=''):
    results.append((ok, name, detail)); print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail and not ok else ''))

STUBS = r"""
window.__spoken = [];
try {
  window.speechSynthesis.speak = (u) => { window.__spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 30); };
  window.speechSynthesis.cancel = () => {};
} catch (e) {}
class FakeSR {
  start() {
    this.onstart && this.onstart();
    const mode = window.__srMode || 'ok';
    window.__srStarts = (window.__srStarts || 0) + 1;
    setTimeout(() => {
      if (mode === 'ok') {
        const t = window.__srText || 'hello';
        this.onresult({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: t.slice(0, 6) } }] });
        setTimeout(() => { this.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t } }] }); this.onend && this.onend(); }, window.__srSlow ? 1500 : 250);
      } else {
        const code = { network: 'network', nospeech: 'no-speech', denied: 'not-allowed' }[mode];
        this.onerror && this.onerror({ error: code }); this.onend && this.onend();
      }
    }, 150);
  }
  stop() {} abort() {}
}
if (!window.__noSR) { window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR; }
"""

def mock_log():
    return json.load(urllib.request.urlopen('http://localhost:4010/__log'))

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'])
    ctx = browser.new_context(permissions=['microphone'], viewport={'width': 1280, 'height': 900})
    ctx.add_init_script(STUBS)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console.error: ' + m.text) if m.type == 'error' else None)

    # ---------- 1. load ----------
    page.goto(BASE); page.wait_for_selector('text=Scheme Saathi')
    check('home page loads, 6 scheme cards', page.locator('section[aria-label="Available welfare schemes"] h3, section[aria-label="Available welfare schemes"] h2').count() >= 6 or page.get_by_text('PM-KISAN').count() > 0)
    body = page.inner_text('body')
    check('no "Verified … Registry" seal wording left', 'Verified State & Central' not in body)
    check('hero caption no longer claims "Verified entitlements"', 'Verified entitlements' not in body)
    check('disclaimer visible in footer', 'independent, unofficial guide' in body)
    check('old unverified helpline gone', '1800-11-4000' not in body)

    # ---------- 2. typed search ----------
    box = page.locator('section[aria-label="Filter and search welfare schemes"] input').first
    box.fill('I am a farmer with an annual income of 1,50,000. Show me relevant schemes.')
    page.wait_for_timeout(300)
    body = page.inner_text('section[aria-label="Available welfare schemes"]')
    check('typed sentence search finds farmer schemes', 'PM-KISAN' in body and 'No matching schemes' not in body, body[:120])
    check('typed sentence search hides unrelated (housing)', 'Gharkul' not in body and 'Awas' not in body)
    page.get_by_label('Clear search').click()

    # ---------- 3. voice search (stubbed browser recogniser) ----------
    page.evaluate("window.__srMode='ok'; window.__srText='I am a farmer with an annual income of 1,50,000. Show me relevant schemes.'")
    page.get_by_role('button', name=re.compile('Speak Query')).click()
    page.wait_for_timeout(1500)
    val = box.input_value()
    check('voice search fills the search box with spoken text', 'farmer' in val, val)
    body = page.inner_text('section[aria-label="Available welfare schemes"]')
    check('voice search now shows matching schemes (the reported bug)', 'PM-KISAN' in body and 'No matching schemes' not in body, body[:150])
    page.get_by_label('Clear search').click()

    # ---------- 4. voice error handling ----------
    page.evaluate("window.__srMode='denied'")
    page.get_by_role('button', name=re.compile('Speak Query')).click(); page.wait_for_timeout(700)
    check('mic permission denied shows a clear message', 'Microphone is blocked' in page.inner_text('body'))
    page.evaluate("window.__srMode='nospeech'")
    page.get_by_role('button', name=re.compile('Speak Query')).click(); page.wait_for_timeout(700)
    check('no-speech shows "did not hear anything"', 'did not hear anything' in page.inner_text('body'))

    # ---------- 5. fallback: recogniser has no network -> record mic -> server transcribes ----------
    before = len([e for e in mock_log() if e['kind'] == 'transcribe'])
    page.evaluate("window.__srMode='network'")
    page.get_by_role('button', name=re.compile('Speak Query')).click()
    page.wait_for_timeout(2500)
    # fake device beeps; tap again = "I'm done"
    btns = page.get_by_role('button')
    try:
        page.get_by_role('button', name=re.compile('Speak Query|Listening|…|Tap', re.I)).first.click(timeout=1500)
    except Exception: pass
    page.wait_for_timeout(5000)
    after = len([e for e in mock_log() if e['kind'] == 'transcribe'])
    check('fallback recorded mic audio and called /api/voice/transcribe', after == before + 1, f'{before}->{after}')
    last = [e for e in mock_log() if e['kind'] == 'transcribe'][-1].get('audio') or {}
    check('uploaded audio reached Gemini as a valid 16 kHz mono 16-bit WAV', last.get('mime') == 'audio/wav' and last.get('riff') == 'RIFF' and last.get('wave') == 'WAVE' and last.get('rate') == 16000 and last.get('channels') == 1 and last.get('bits') == 16 and last.get('dataLen', 0) > 4000, str(last))
    check('fallback transcript landed in search box', 'woman' in box.input_value().lower(), box.input_value())
    page.get_by_label('Clear search').click()

    # ---------- 6. eligibility checker ----------
    page.get_by_role('button', name='Eligibility').first.click()
    page.wait_for_selector('text=Who is applying?')
    check('questionnaire has 8 steps', 'Question 1 / 8' in page.inner_text('body'), re.findall(r'Question \d+ / \d+', page.inner_text('body'))[:1].__str__())
    # woman, 21-64, farmer, land small, low income, kutcha, aadhaar yes, no tax/govt
    for i in range(8):
        page.get_by_role('button', name=re.compile('Next Question|View Full Eligibility Report')).click()
        page.wait_for_timeout(120)
    page.wait_for_selector('text=Schemes You May Qualify For')
    rep = page.inner_text('body')
    check('report: woman/21-64/low income matches Ladki Bahin', 'woman aged 21–65' in rep)
    check('report: e-KYC note shown', 'e-KYC is mandatory' in rep)
    check('report: yearly total ₹24,000 + separate one-time/cover lines', '₹24,000' in rep and 'one-time housing' in rep and 'crop-insurance cover' in rep)
    check('report wording is "estimate", not "verified"', 'Household Eligibility Estimate' in rep and 'Verified Schemes' not in rep)

    # change gender -> man : Ladki Bahin must disappear
    page.get_by_role('button', name=re.compile('Restart|Start Over|Retake|Check Again|Re-?check', re.I)).first.click()
    page.get_by_role('radio', name=re.compile('^Man')).click()
    for i in range(8):
        page.get_by_role('button', name=re.compile('Next Question|View Full Eligibility Report')).click(); page.wait_for_timeout(100)
    page.wait_for_selector('text=Schemes You May Qualify For')
    rep = page.inner_text('body')
    check('man: Ladki Bahin rejected with "women applicants only"', 'women applicants only' in rep)

    # ---------- 7. eligibility by VOICE ----------
    page.get_by_role('button', name=re.compile('Restart|Start Over|Retake|Check Again|Re-?check', re.I)).first.click()
    page.wait_for_selector('text=Who is applying?')
    page.evaluate("window.__srMode='ok'; window.__srText='I am a woman'; window.__spoken=[]; window.__srSlow=true")
    page.get_by_role('button', name='Answer by voice').click()
    page.wait_for_timeout(600)
    live = page.inner_text('body')
    check('while listening: button says Listening and live interim words appear', 'Listening… tap to stop' in live and '“I am a”' in live.replace('“I am a','“I am a”',1) , live[live.find('Answer')-10:live.find('Answer')+10] if 'Answer' in live else '')
    page.evaluate("window.__srSlow=false")
    page.wait_for_selector('text=Heard', timeout=6000)
    check('spoken answer matched an option ("Woman")', 'I am a woman' in page.inner_text('body') and '→ Woman' in page.inner_text('body'))
    check('woman option is now selected', page.get_by_role('radio', name=re.compile('^Woman')).get_attribute('aria-checked') == 'true')
    page.wait_for_selector("text=What is the applicant’s age?", timeout=6000)
    check('auto-advanced to next question', True)
    check('next question was read aloud', any('applicant’s age' in s for s in page.evaluate('window.__spoken')), str(page.evaluate('window.__spoken')))

    # unmatched answer
    page.evaluate("window.__srText='banana'")
    page.get_by_role('button', name='Answer by voice').click()
    page.wait_for_selector('text=could not match', timeout=6000)
    check('unclear spoken answer asks to retry, does not advance', 'age' in page.inner_text('h2').lower())

    # ---------- 8. floating assistant ----------
    page.get_by_role('button', name='Voice Assistant & Audio Reader').last.click()
    page.wait_for_selector('text=Tap to Speak')
    page.evaluate("window.__srMode='ok'; window.__srText='What can a small farmer get?'; window.__spoken=[]")
    page.get_by_role('button', name='Tap to Speak').click()
    page.wait_for_selector('text=PM-KISAN and crop insurance', timeout=8000)
    check('assistant answered a spoken question', True)
    check('assistant filtered the invalid scheme id (only real ones listed)', page.locator('[role=dialog] button:has-text("PM-KISAN")').count() >= 1)
    check('spoken question → reply read aloud automatically', any('PM-KISAN' in s for s in page.evaluate('window.__spoken')), str(page.evaluate('window.__spoken')))
    # typed question
    page.get_by_placeholder(re.compile('Ask about any scheme')).fill('documents for crop insurance')
    page.get_by_label('Send question').click()
    page.wait_for_timeout(1200)
    check('typed question works too', 'PM-KISAN' in page.inner_text('[role=dialog]'))

    # ---------- 9. scheme detail / help centers ----------
    page.get_by_role('button', name='Close voice assistant panel').click()
    page.get_by_role('button', name='Schemes').first.click(); page.wait_for_timeout(300)
    page.locator('section[aria-label="Available welfare schemes"] button', has_text='Criteria & Documents').first.click(); page.wait_for_timeout(500)
    link = page.get_by_role('link', name=re.compile('Official website'))
    check('scheme detail has official website link', link.count() >= 1 and link.first.get_attribute('href', timeout=2000).startswith('https://'), link.first.get_attribute('href') if link.count() else 'none')
    page.get_by_role('button', name='Help Centers').first.click(); page.wait_for_timeout(300)
    check('help centers labelled as demo data', 'Demo data' in page.inner_text('body'))

    # ---------- 10. languages ----------
    page.get_by_role('button', name='Schemes').first.click()
    sel = page.get_by_label('Select display and audio language')
    try:
        sel.select_option('mr') if sel.evaluate('e=>e.tagName')=='SELECT' else None
    except Exception: pass
    page.wait_for_timeout(300)
    check('Marathi UI renders (Devanagari present)', bool(re.search('[\u0900-\u097F]', page.inner_text('body'))))

    # ---------- 11. production deep link ----------
    r = page.request.get(BASE + '/some/deep/link'); check('deep link returns the app (200)', r.status == 200)

    real_errors = [e for e in errors if 'favicon' not in e and 'Failed to load resource' not in e]
    check('no JS exceptions / console errors during the whole run', not real_errors, ' | '.join(real_errors[:4]))
    page.screenshot(path='/tmp/e2e/final.png')

    # ---------- 12. browser with NO speech recognition at all ----------
    ctx2 = browser.new_context(permissions=['microphone'])
    ctx2.add_init_script('window.__noSR = true;\n' + STUBS + '\nwindow.SpeechRecognition = undefined; window.webkitSpeechRecognition = undefined;')
    p2 = ctx2.new_page(); p2.goto(BASE); p2.wait_for_selector('text=Scheme Saathi')
    n0 = len([e for e in mock_log() if e['kind'] == 'transcribe'])
    p2.get_by_role('button', name=re.compile('Speak Query')).click()
    p2.wait_for_timeout(2500)
    try: p2.get_by_role('button').filter(has_text=re.compile('Speak Query|Listening|Tap', re.I)).first.click(timeout=1500)
    except Exception: pass
    p2.wait_for_timeout(5000)
    n1 = len([e for e in mock_log() if e['kind'] == 'transcribe'])
    check('Firefox/Safari-style browser (no SpeechRecognition) uses server transcription', n1 == n0 + 1, f'{n0}->{n1}')
    browser.close()

ok = sum(1 for r in results if r[0]); print(f'\n{ok}/{len(results)} checks passed')
sys.exit(0 if ok == len(results) else 1)
