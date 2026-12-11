# Builds two mockups of Case 006 (choose-the-smaller-model-first) with the run time made visible.
# A: time only in the text. B: the same text plus a small bar chart of the median time per run.
import pathlib, re

root = pathlib.Path(__file__).resolve().parents[2]
src = (root / 'public/case-files/choose-the-smaller-model-first/index.html').read_text(encoding='utf-8')
out = pathlib.Path(__file__).resolve().parent

def sub(html, old, new):
    assert html.count(old) == 1, ('not found once', old[:80])
    return html.replace(old, new)

NEW = '<span class="mk-new">'
END = '</span>'

def text_changes(h):
    # 1. Short finding: one sentence on time
    h = sub(h, 'and 1.42 against 3.21 on the four larger jobs.</p>',
            'and 1.42 against 3.21 on the four larger jobs. ' + NEW + 'Sonnet with high effort was also faster than Opus, with a median of 123 seconds per run against 149 on the first 18 jobs and 296 against 417 on the four larger jobs.' + END + '</p>')
    # 2. Round 1 paragraph: clear subject per sentence
    h = sub(h, 'Opus took 49 seconds longer per job than Sonnet (interval plus 21 to plus 78 seconds), and Haiku 86 seconds longer (interval plus 46 to plus 127 seconds), because it needed more requests and more output.</p>',
            NEW + 'Sonnet was the fastest of the four setups, with a median of 77 seconds per run. Opus took 49 seconds longer per job than Sonnet (interval plus 21 to plus 78 seconds). Haiku took 86 seconds longer per job than Sonnet (interval plus 46 to plus 127 seconds), because it needed more requests and more output.' + END + '</p>')
    # 3. Round 2 paragraph
    h = sub(h, 'against 52 % in the first round.</p>',
            'against 52 % in the first round. ' + NEW + 'Sonnet was again the fastest, with a median of 203 seconds per run against 417 for Opus and 405 for Haiku.' + END + '</p>')
    return h

CSS = '''
<style>
  .mk-new { box-shadow: inset 0 -2px 0 rgba(123,142,198,.55); background: rgba(123,142,198,.10); border-radius: 2px; }
  figure.mk-new-fig { outline: 2px dashed rgba(123,142,198,.6); outline-offset: 4px; }
  .mk-banner { margin: 0 0 1.2rem; padding: .7rem 1rem; border: 1px dashed rgba(123,142,198,.6); border-radius: .5rem; font-size: .875rem; color: var(--soft); }
  .mk-banner b { color: var(--fg); }
  .mk-banner a { margin-right: .9rem; }
</style>
'''

def bar(group, setup, secs, w):
    return (f'<div class="pj-row"><p class="pj-l">{setup}</p><div class="pj-t" role="img" aria-label="{group}, {setup}: median {secs} seconds per run">'
            f'<span style="width:{w}%"></span><b class="pj-v" style="left:{w}%">{secs} s</b></div></div>')

def group(name, note, rows, tot=False):
    cls = 'pj-grp pj-tot' if tot else 'pj-grp'
    return f'<div class="{cls}"><p class="pj-g">{name}<small>{note}</small></p>' + ''.join(bar(name, s, v, round(v / 480 * 100, 2)) for s, v in rows) + '</div>'

FIG = ('\n    <figure class="figbox mk-new-fig" id="time">\n'
       '      <p class="figt">Sonnet finished a run fastest in both rounds, and Opus took about twice as long as Sonnet (149 against 77 seconds, and 417 against 203)</p>\n'
       '      <p class="figs">Each bar shows the median time of a run in seconds, per setup and round. All bars share one scale.</p>\n'
       '      ' + group('All 18 jobs of the first round', '60 runs per setup', [('Haiku', 120), ('Sonnet', 77), ('Sonnet, high effort', 123), ('Opus', 149)]) + '\n'
       '      ' + group('Jobs 19 to 22, larger jobs from the second round', '20 runs per setup', [('Haiku', 405), ('Sonnet', 203), ('Sonnet, high effort', 296), ('Opus', 417)]) + '\n'
       '      <div class="pj-axis" aria-hidden="true"><span></span><div><i style="left:0">0 s</i><i style="left:25%">120</i><i style="left:50%">240</i><i style="left:75%">360</i><i style="left:100%">480 s</i></div></div>\n'
       '      <figcaption class="cap">The time includes waiting for the API and for other runs, because three runs were active at once. How this was measured is at the end of the page.</figcaption>\n'
       '    </figure>\n')

# C: B plus a second chart with the only time intervals the measurement has (round 1, difference to Sonnet).
CI_CSS = '''
<style>
  .ci-t { position: relative; height: 1.9rem; background-image: repeating-linear-gradient(90deg, transparent 0 calc(25% - 1px), rgba(255,255,255,.05) calc(25% - 1px) 25%); }
  .ci-t .ci-bar { position: absolute; left: 0; top: .55rem; bottom: .55rem; background: var(--learn); border-radius: 0 .25rem .25rem 0; }
  .ci-t .ci-w { position: absolute; top: 50%; height: 0; border-top: 2px solid var(--fg); opacity: .75; }
  .ci-t .ci-w::before, .ci-t .ci-w::after { content: ""; position: absolute; top: -7px; height: 12px; border-left: 2px solid var(--fg); }
  .ci-t .ci-w::before { left: -1px; } .ci-t .ci-w::after { right: -1px; }
  .ci-t .ci-v { position: absolute; top: 50%; transform: translateY(-50%); margin-left: .6rem; font-size: .8125rem; font-weight: 600; color: var(--fg); font-variant-numeric: tabular-nums; white-space: nowrap; }
  .ci-t .ci-v small { font-weight: 400; color: var(--muted); font-size: .75rem; margin-left: .35rem; }
  .ci-none { margin: 0; font-size: .8125rem; color: var(--muted); }
  .figbox .figt.ci-sub { margin-top: 1.6rem; padding-top: 1.1rem; border-top: 1px dashed var(--border); }
</style>
'''

def ci_row(setup, est, lo, hi, scale=180):
    p = lambda v: round(v / scale * 100, 2)
    return (f'<div class="pj-row"><p class="pj-l">{setup}</p><div class="ci-t" role="img" aria-label="{setup}: {est} seconds longer per job than Sonnet, interval plus {lo} to plus {hi} seconds">'
            f'<span class="ci-bar" style="width:{p(est)}%"></span><span class="ci-w" style="left:{p(lo)}%;width:{p(hi - lo)}%"></span>'
            f'<b class="ci-v" style="left:{p(hi)}%">+{est} s<small>{lo} to {hi}</small></b></div></div>')

CI = ('      <p class="figt ci-sub">How sure the time difference is: Opus took 21 to 78 seconds longer per job than Sonnet in the first round, and Haiku 46 to 127 seconds longer</p>\n'
      '      <p class="figs">Each bar shows how many seconds longer a job took than on Sonnet, with each of the 18 jobs counted once. The line across the bar end is the interval of plausible values. All bars share one scale.</p>\n'
      '      <div class="pj-grp"><p class="pj-g">All 18 jobs of the first round, compared with Sonnet</p>'
      + ci_row('Haiku', 86, 46, 127) + ci_row('Opus', 49, 21, 78) +
      '<div class="pj-row"><p class="pj-l">Sonnet, high effort</p><p class="ci-none">no interval computed</p></div></div>\n'
      '      <div class="pj-axis" aria-hidden="true"><span></span><div><i style="left:0">0 s</i><i style="left:25%">+45</i><i style="left:50%">+90</i><i style="left:75%">+135</i><i style="left:100%">+180 s</i></div></div>\n'
      '      <p class="figs">Round 2 has only four jobs and no intervals, so its times above are single medians without a range. A second source of error has no number at all: three runs were active at once, so every time includes waiting for the API and for the other runs.</p>\n')

for name, with_fig in (('a-nur-text', False), ('b-text-und-graph', True), ('c-graph-mit-unsicherheit', 'ci')):
    h = text_changes(src)
    h = sub(h, '</head>', CSS + '</head>')
    links = '<a href="#sf-h">Short finding</a><a href="#mk-r1">Round 1 text</a><a href="#mk-r2">Round 2 text</a>' + ('<a href="#time">Time chart</a>' if with_fig else '')
    label = 'Mockup B: time in the text and as a chart' if with_fig else 'Mockup A: time only in the text'
    h = sub(h, '<main class="page-card">', '<main class="page-card">\n    <p class="mk-banner"><b>' + label + '.</b> New text has a blue underlay. Jump to: ' + links + '</p>')
    h = sub(h, '<p>A finished job on Haiku cost 0.38 times', '<p id="mk-r1">A finished job on Haiku cost 0.38 times')
    h = sub(h, '<p>All four setups solved all 20 of their runs', '<p id="mk-r2">All four setups solved all 20 of their runs')
    if with_fig:
        fig = FIG
        if with_fig == 'ci':
            fig = fig.replace('      <figcaption', CI + '      <figcaption').replace('The time includes waiting for the API and for other runs, because three runs were active at once. ', '')
            h = sub(h, '</head>', CI_CSS + '</head>')
            h = h.replace('Mockup B: time in the text and as a chart', 'Mockup C: time chart plus how sure the numbers are')
        h = sub(h, '    <h2>Round 3: a search', fig + '    <h2>Round 3: a search')
    h = re.sub(r'<title>(.*?)</title>', lambda m: '<title>Case 006 time ' + name[0].upper() + ' - ' + m.group(1) + '</title>', h, count=1)
    (out / f'case006-zeit-{name}.html').write_text(h, encoding='utf-8')
    print('wrote', name)
