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

for name, with_fig in (('a-nur-text', False), ('b-text-und-graph', True)):
    h = text_changes(src)
    h = sub(h, '</head>', CSS + '</head>')
    links = '<a href="#sf-h">Short finding</a><a href="#mk-r1">Round 1 text</a><a href="#mk-r2">Round 2 text</a>' + ('<a href="#time">Time chart</a>' if with_fig else '')
    label = 'Mockup B: time in the text and as a chart' if with_fig else 'Mockup A: time only in the text'
    h = sub(h, '<main class="page-card">', '<main class="page-card">\n    <p class="mk-banner"><b>' + label + '.</b> New text has a blue underlay. Jump to: ' + links + '</p>')
    h = sub(h, '<p>A finished job on Haiku cost 0.38 times', '<p id="mk-r1">A finished job on Haiku cost 0.38 times')
    h = sub(h, '<p>All four setups solved all 20 of their runs', '<p id="mk-r2">All four setups solved all 20 of their runs')
    if with_fig:
        h = sub(h, '    <h2>Round 3: a search', FIG + '    <h2>Round 3: a search')
    h = re.sub(r'<title>(.*?)</title>', lambda m: '<title>Case 006 time ' + name[0].upper() + ' - ' + m.group(1) + '</title>', h, count=1)
    (out / f'case006-zeit-{name}.html').write_text(h, encoding='utf-8')
    print('wrote', name)
