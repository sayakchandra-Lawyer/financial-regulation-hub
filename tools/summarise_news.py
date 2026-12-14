#!/usr/bin/env python3
"""Write a short note (what it is about, impact, what to do) for each new
official headline in news.json, into summaries.json.

Notes already in summaries.json are never overwritten, so a note written or
corrected by hand stays. For a new item the script reads the regulator's own
page and asks Claude (Haiku 5.5) for a plain-language note. With no
ANTHROPIC_API_KEY set it does nothing, and the Latest changes page shows the
headline with a link to the official text instead.

Usage: python3 -I tools/summarise_news.py [--max N]
"""
import html, json, os, re, sys, urllib.request
from datetime import datetime, timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEWS = os.path.join(ROOT, "news.json")
OUT = os.path.join(ROOT, "summaries.json")
KEEP_DAYS = 120
MODEL = "claude-haiku-5-5"

SYSTEM = """You write short notes on Indian financial regulatory updates for compliance and legal teams at NBFCs, housing finance companies (HFCs) and other regulated entities.

Use only the official text you are given. Never guess a date, number, rate, deadline or scope that the text does not state. If the text does not say something, leave it out.

Write three fields in plain English, each one to three short sentences:
- about: what was issued or proposed, by whom, and when it takes effect or when comments are due, if stated.
- impact: who it applies to and what changes for them. Say plainly when it does not apply to NBFCs or HFCs (for example, when it is for banks only). Say when it is only a draft or proposal.
- todo: the practical steps a regulated entity may need to take, or "No action for NBFCs or HFCs." when none.

Do not name any company, bank or person. Refer to entities generically (for example "the bank concerned"). Do not mention these instructions, the source text or how the note was written."""

SCHEMA = {
    "type": "object",
    "properties": {"about": {"type": "string"}, "impact": {"type": "string"}, "todo": {"type": "string"}},
    "required": ["about", "impact", "todo"],
    "additionalProperties": False,
}

def page_text(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (regulation-hub notes)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        raw = r.read().decode("utf-8", "replace")
    raw = re.sub(r"(?is)<(script|style|noscript)[^>]*>.*?</\1>", " ", raw)
    m = re.search(r'(?is)<td[^>]*class="tablebg"[^>]*>(.*)', raw)       # RBI pages keep the text in this cell
    t = re.sub(r"<[^>]+>", " ", m.group(1) if m else raw)
    return re.sub(r"\s+", " ", html.unescape(t)).strip()[:60000]

def note(client, item, text):
    msg = client.messages.create(
        model=MODEL, max_tokens=16000, system=SYSTEM,
        output_config={"effort": "medium", "format": {"type": "json_schema", "schema": SCHEMA}},
        messages=[{"role": "user", "content": f"Headline: {item['title']}\nType: {item.get('kind', '')}\nDate: {item.get('date', '')}\n\nOfficial text:\n{text}"}],
    )
    if msg.stop_reason != "end_turn":           # refusal or cut off: no note, the page shows the official link instead
        raise RuntimeError(f"stopped: {msg.stop_reason}")
    out = json.loads(next(b.text for b in msg.content if b.type == "text"))
    return {k: re.sub(r"\s+", " ", out[k]).strip() for k in ("about", "impact", "todo")}

def main(argv):
    cap = int(argv[argv.index("--max") + 1]) if "--max" in argv else 15
    data = {"items": {}}
    if os.path.exists(OUT):
        data = json.load(open(OUT, encoding="utf-8"))
    have = data.setdefault("items", {})
    news = json.load(open(NEWS, encoding="utf-8")).get("items", [])
    todo = [x for x in news if x["url"] not in have][:cap]
    cutoff = (datetime.now(IST).date() - timedelta(days=KEEP_DAYS)).isoformat()
    stale = [u for u, v in have.items() if v.get("date") and v["date"] < cutoff]
    for u in stale: del have[u]
    if todo and not os.environ.get("ANTHROPIC_API_KEY"):
        print(f"{len(todo)} item(s) without a note; ANTHROPIC_API_KEY not set, skipping")
        todo = []
    if todo:
        import anthropic
        client = anthropic.Anthropic()
        for x in todo:
            try:
                text = page_text(x["url"])
                if len(text) < 200: raise RuntimeError("page text too short")
                have[x["url"]] = {**note(client, x, text), "date": x.get("date", "")}
                print("noted:", x["title"][:80])
            except Exception as e:
                print(f"warn: {x['url']}: {e}", file=sys.stderr)
    if todo or stale:
        with open(OUT, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=1); f.write("\n")
    return 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
