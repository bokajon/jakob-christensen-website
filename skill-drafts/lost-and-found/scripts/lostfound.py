#!/usr/bin/env python3
"""lost-and-found: keep the user's own chat messages and search them.

Claude Code deletes old session logs after a while (default about 30 days), so
`collect` copies the user's own short messages into a store that only grows.
Everything else works on that store, without any model:

  collect    add new messages from the session logs to the store
  search     find messages containing all given words (substring, any case)
  questions  list question-like messages of a period, as candidates to rank
  ideas      list messages that say "remember / later / idea / write down",
             marking those whose key words appear in none of the given files
  stats      size of the store and the period it covers

Only the standard library is used. The store is one JSON line per message.
"""
import argparse, datetime, glob, json, os, re, sys

HOME = os.path.expanduser('~')
DEFAULT_STORE = os.environ.get('LOSTFOUND_DIR') or os.path.join(HOME, '.claude', 'lost-and-found')
DEFAULT_LOGS = os.environ.get('LOSTFOUND_LOGS') or os.path.join(HOME, '.claude', 'projects')

# a message starting like this was not typed by the user
SKIP_START = ('<', 'Stop hook', 'Base directory for this skill', 'Caveat:', '[Request interrupted',
              'Background (from', 'This session is being continued')
IDEA_WORDS = re.compile(r'(merk\w*|sp[äa]ter|idee\w*|aufschreib\w*|notier\w*|festhalt\w*|nicht vergessen|'
                        r'remember|later|idea|write (it )?down|note (it )?down|don.?t forget|todo)', re.I)
STOP = set('der die das und oder aber nicht ein eine einen ist sind war wird wie was wer wo wann warum '
           'ich du er sie es wir mit für von auf aus bei nach zu zur zum den dem des im in an als auch noch '
           'the and for with this that from have has not are was but you your can how why what when where '
           'bitte mal doch dann mehr kann soll muss hier dort schon nur sich'.split())


def store_paths(store):
    os.makedirs(store, exist_ok=True)
    return os.path.join(store, 'messages.jsonl')


def load(store):
    p = store_paths(store)
    out = []
    if os.path.exists(p):
        with open(p, encoding='utf-8') as fh:
            for line in fh:
                try:
                    out.append(json.loads(line))
                except ValueError:
                    pass
    return out


def user_text(e):
    c = e.get('message', {}).get('content')
    if isinstance(c, list):
        c = '\n'.join(b.get('text', '') for b in c if isinstance(b, dict) and b.get('type') == 'text')
    return c.strip() if isinstance(c, str) else ''


def cmd_collect(a):
    p = store_paths(a.store)
    seen = {m['id'] for m in load(a.store)}
    files = glob.glob(os.path.join(a.logs, '*', '*.jsonl'))
    added = skipped_long = 0
    with open(p, 'a', encoding='utf-8') as out:
        for f in files:
            proj = os.path.basename(os.path.dirname(f))
            with open(f, encoding='utf-8', errors='ignore') as fh:
                for line in fh:
                    if '"type":"user"' not in line:
                        continue
                    try:
                        e = json.loads(line)
                    except ValueError:
                        continue
                    if e.get('type') != 'user' or e.get('isMeta') or e.get('isSidechain'):
                        continue
                    uid = e.get('uuid')
                    if not uid or uid in seen:
                        continue
                    t = user_text(e)
                    if not t or t.startswith(SKIP_START):
                        continue
                    if len(t) > a.max_chars:  # orders and handoffs, not the user's quick thoughts
                        skipped_long += 1
                        continue
                    seen.add(uid)
                    out.write(json.dumps({'id': uid, 'ts': e.get('timestamp', ''), 'session': e.get('sessionId') or os.path.basename(f)[:-6],
                                          'project': proj, 'cwd': e.get('cwd', ''), 'text': t}, ensure_ascii=False) + '\n')
                    added += 1
    print(f'added {added}, skipped {skipped_long} longer than {a.max_chars} chars; '
          f'{len(files)} log files; store {p}')


def in_range(m, a):
    d = m['ts'][:10]
    if a.since and d < a.since:
        return False
    if a.until and d > a.until:
        return False
    if a.project and a.project.lower() not in (m['project'] + ' ' + m.get('cwd', '')).lower():
        return False
    return True


def show(m, snippet=None):
    t = snippet if snippet is not None else m['text']
    t = ' '.join(t.split())
    if len(t) > 300:
        t = t[:297] + '...'
    print(f"{m['ts'][:10]}  {m['session']}  {m['cwd'] or m['project']}\n    {t}")


def cmd_search(a):
    words = [w.lower() for w in a.words]
    hits = [m for m in load(a.store) if in_range(m, a) and all(w in m['text'].lower() for w in words)]
    hits.sort(key=lambda m: m['ts'], reverse=True)
    for m in hits[:a.limit]:
        show(m)
    print(f'\n{len(hits)} hits' + (f', first {a.limit} shown' if len(hits) > a.limit else '') +
          ('. Resume one with: claude --resume <session id>' if hits else ''))


def cmd_questions(a):
    ms = [m for m in load(a.store) if in_range(m, a) and '?' in m['text'] and a.min_chars <= len(m['text']) <= a.max_chars]
    ms.sort(key=lambda m: m['ts'])
    for i, m in enumerate(ms, 1):
        t = ' '.join(m['text'].split())
        print(f"{i}\t{m['ts'][:10]}\t{m['session']}\t{t}")
    print(f'\n{len(ms)} question-like messages', file=sys.stderr)


def key_words(t):
    ws = [w for w in re.findall(r'[\wäöüß-]{5,}', t.lower()) if w not in STOP]
    return sorted(set(ws), key=len, reverse=True)[:4]


def cmd_ideas(a):
    corpus = ''
    for f in a.against or []:
        if os.path.exists(f):
            corpus += open(f, encoding='utf-8', errors='ignore').read().lower() + '\n'
    n = lost = 0
    for m in sorted(load(a.store), key=lambda m: m['ts']):
        if not in_range(m, a) or not IDEA_WORDS.search(m['text']) or len(m['text']) < 25:
            continue
        kw = key_words(m['text'])
        found = sum(1 for w in kw if w in corpus)
        # none or only one of the key words appears in the notes: probably never written down
        status = 'LOST?' if corpus and found <= 1 else ('noted' if corpus else '-')
        n += 1
        lost += status == 'LOST?'
        print(f"{status}\t{m['ts'][:10]}\t{m['session']}\t{' '.join(m['text'].split())[:400]}")
    print(f'\n{n} idea-like messages, {lost} not found in the given files', file=sys.stderr)


def cmd_stats(a):
    ms = load(a.store)
    if not ms:
        print('store is empty, run collect first')
        return
    days = sorted({m['ts'][:10] for m in ms})
    print(f"{len(ms)} messages, {len({m['session'] for m in ms})} sessions, {days[0]} to {days[-1]} ({len(days)} days), "
          f"{sum(len(m['text']) for m in ms)} characters")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--store', default=DEFAULT_STORE, help='folder of the growing store (env LOSTFOUND_DIR)')
    sub = ap.add_subparsers(dest='cmd', required=True)

    def rng(p):
        p.add_argument('--since', help='YYYY-MM-DD')
        p.add_argument('--until', help='YYYY-MM-DD')
        p.add_argument('--project', help='part of the project folder or working directory')

    p = sub.add_parser('collect'); p.add_argument('--logs', default=DEFAULT_LOGS)
    p.add_argument('--max-chars', type=int, default=1500); p.set_defaults(f=cmd_collect)
    p = sub.add_parser('search'); p.add_argument('words', nargs='+'); rng(p)
    p.add_argument('--limit', type=int, default=20); p.set_defaults(f=cmd_search)
    p = sub.add_parser('questions'); rng(p); p.add_argument('--min-chars', type=int, default=25)
    p.add_argument('--max-chars', type=int, default=500); p.set_defaults(f=cmd_questions)
    p = sub.add_parser('ideas'); rng(p); p.add_argument('--against', nargs='*', help='notes files to compare with')
    p.set_defaults(f=cmd_ideas)
    p = sub.add_parser('stats'); p.set_defaults(f=cmd_stats)
    a = ap.parse_args()
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    a.f(a)


if __name__ == '__main__':
    main()
