# Puts mockup C (time chart plus interval chart) into the real Case 006 page, HTML and MD.
import pathlib

root = pathlib.Path(__file__).resolve().parents[2]
hp = root / 'public/case-files/choose-the-smaller-model-first/index.html'
mp = root / 'public/case-files/choose-the-smaller-model-first.md'
h = hp.read_text(encoding='utf-8')
m = mp.read_text(encoding='utf-8')

def sub(s, old, new):
    assert s.count(old) == 1, ('not found once', old[:90])
    return s.replace(old, new)

SF = ' Sonnet with high effort was also faster than Opus, with a median of 123 seconds per run against 149 on the first 18 jobs and 296 against 417 on the four larger jobs.'
R1_OLD = 'Opus took 49 seconds longer per job than Sonnet (interval plus 21 to plus 78 seconds), and Haiku 86 seconds longer (interval plus 46 to plus 127 seconds), because it needed more requests and more output.'
R1_NEW = 'Sonnet was the fastest of the four setups, with a median of 77 seconds per run. Opus took 49 seconds longer per job than Sonnet (interval plus 21 to plus 78 seconds). Haiku took 86 seconds longer per job than Sonnet (interval plus 46 to plus 127 seconds), because it needed more requests and more output.'
R2 = ' Sonnet was again the fastest, with a median of 203 seconds per run against 417 for Opus and 405 for Haiku.'

for s_name in ('h', 'm'):
    s = h if s_name == 'h' else m
    s = sub(s, 'and 1.42 against 3.21 on the four larger jobs.', 'and 1.42 against 3.21 on the four larger jobs.' + SF)
    s = sub(s, R1_OLD, R1_NEW)
    s = sub(s, 'against 52 % in the first round.', 'against 52 % in the first round.' + R2)
    if s_name == 'h': h = s
    else: m = s

FIGT1 = 'Sonnet finished a run fastest in both rounds, and Opus took about twice as long as Sonnet (149 against 77 seconds, and 417 against 203)'
FIGS1 = 'Each bar shows the median time of a run in seconds, per setup and round. All bars share one scale.'
FIGT2 = 'How sure the time difference is: Opus took 21 to 78 seconds longer per job than Sonnet in the first round, and Haiku 46 to 127 seconds longer'
FIGS2 = 'Each bar shows how many seconds longer a job took than on Sonnet, with each of the 18 jobs counted once. The line with end marks shows the interval of plausible values. All bars share one scale.'
NOTE2 = ('Only these two differences have an interval. The analysis computed none for Sonnet with high effort, and round 2 has only four jobs, so its times are single medians without a range. '
         'A second source of error has no number at all: three runs were active at once, so every time includes waiting for the API and for the other runs.')
CAP = 'How this was measured is at the end of the page.'

def bar(group, setup, secs):
    w = round(secs / 480 * 100, 2)
    return (f'<div class="pj-row"><p class="pj-l">{setup}</p><div class="pj-t" role="img" aria-label="{group}, {setup}: median {secs} seconds per run">'
            f'<span style="width:{w}%"></span><b class="pj-v" style="left:{w}%">{secs} s</b></div></div>')

def group(name, note, rows):
    return f'<div class="pj-grp"><p class="pj-g">{name}<small>{note}</small></p>' + ''.join(bar(name, s, v) for s, v in rows) + '</div>'

def ci_row(setup, est, lo, hi, scale=180):
    p = lambda v: round(v / scale * 100, 2)
    return (f'<div class="pj-row"><p class="pj-l">{setup}</p><div class="ci-t" role="img" aria-label="{setup}: {est} seconds longer per job than Sonnet, interval plus {lo} to plus {hi} seconds">'
            f'<span class="ci-bar" style="width:{p(est)}%"></span><span class="ci-w" style="left:{p(lo)}%;width:{p(hi - lo)}%"></span>'
            f'<b class="ci-v" style="left:{p(hi)}%">+{est} s<small>{lo} to {hi}</small></b></div></div>')

R1 = [('Haiku', 120), ('Sonnet', 77), ('Sonnet, high effort', 123), ('Opus', 149)]
R2T = [('Haiku', 405), ('Sonnet', 203), ('Sonnet, high effort', 296), ('Opus', 417)]
G1 = 'All 18 jobs of the first round'
G2 = 'Jobs 19 to 22, larger jobs from the second round'

FIG = ('    <figure class="figbox" id="time">\n'
       f'      <p class="figt">{FIGT1}</p>\n'
       f'      <p class="figs">{FIGS1}</p>\n'
       '      ' + group(G1, '60 runs per setup', R1) + '\n'
       '      ' + group(G2, '20 runs per setup', R2T) + '\n'
       '      <div class="pj-axis" aria-hidden="true"><span></span><div><i style="left:0">0 s</i><i style="left:25%">120</i><i style="left:50%">240</i><i style="left:75%">360</i><i style="left:100%">480 s</i></div></div>\n'
       f'      <p class="figt ci-sub">{FIGT2}</p>\n'
       f'      <p class="figs">{FIGS2}</p>\n'
       '      <div class="pj-grp"><p class="pj-g">All 18 jobs of the first round, compared with Sonnet</p>' + ci_row('Haiku', 86, 46, 127) + ci_row('Opus', 49, 21, 78) + '</div>\n'
       '      <div class="pj-axis" aria-hidden="true"><span></span><div><i style="left:0">0 s</i><i style="left:25%">+45</i><i style="left:50%">+90</i><i style="left:75%">+135</i><i style="left:100%">+180 s</i></div></div>\n'
       f'      <p class="figs">{NOTE2}</p>\n'
       f'      <figcaption class="cap">{CAP}</figcaption>\n'
       '    </figure>\n')
h = sub(h, '    <h2>Round 3: a search', FIG + '    <h2>Round 3: a search')

CSS = ('    .ci-t { position: relative; height: 1.9rem; background-image: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), rgba(255,255,255,.05) calc(25% - 1px) 25%); }\n'
       '    .ci-t .ci-bar { position: absolute; left: 0; top: .55rem; bottom: .55rem; background: var(--learn); border-radius: 0 .25rem .25rem 0; }\n'
       '    .ci-t .ci-w { position: absolute; top: 50%; height: 0; border-top: 2px solid var(--fg); opacity: .75; }\n'
       '    .ci-t .ci-w::before, .ci-t .ci-w::after { content: ""; position: absolute; top: -7px; height: 12px; border-left: 2px solid var(--fg); }\n'
       '    .ci-t .ci-w::before { left: -1px; } .ci-t .ci-w::after { right: -1px; }\n'
       '    .ci-t .ci-v { position: absolute; top: 50%; transform: translateY(-50%); margin-left: .6rem; font-size: .8125rem; font-weight: 600; color: var(--fg); font-variant-numeric: tabular-nums; white-space: nowrap; }\n'
       '    .ci-t .ci-v small { font-weight: 400; color: var(--muted); font-size: .75rem; margin-left: .35rem; }\n'
       '    .figbox .figt.ci-sub { margin-top: 1.6rem; padding-top: 1.1rem; border-top: 1px dashed var(--border); }\n')
h = sub(h, '    .pj-axis i:last-child { transform: translateX(-100%); }\n', '    .pj-axis i:last-child { transform: translateX(-100%); }\n' + CSS)

MDFIG = ('\n' + FIGT1 + '. ' + FIGS1 + '\n\n'
         '| Jobs | Haiku | Sonnet | Sonnet, high effort | Opus |\n| --- | --- | --- | --- | --- |\n'
         f'| {G1} | 120 s | 77 s | 123 s | 149 s |\n| {G2} | 405 s | 203 s | 296 s | 417 s |\n\n'
         + FIGT2 + '. ' + FIGS2 + '\n\n'
         '| Setup | Seconds longer per job than Sonnet | Interval |\n| --- | --- | --- |\n'
         '| Haiku | 86 seconds | plus 46 to plus 127 seconds |\n| Opus | 49 seconds | plus 21 to plus 78 seconds |\n\n'
         + NOTE2 + ' ' + CAP + '\n')
m = sub(m, '\n## Round 3: a search', MDFIG + '\n## Round 3: a search')

hp.write_text(h, encoding='utf-8')
mp.write_text(m, encoding='utf-8')
print('ok')
