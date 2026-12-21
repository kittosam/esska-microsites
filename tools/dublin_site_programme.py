# -*- coding: utf-8 -*-
"""Writes the course, programme and faculty markup into Dublin's index.html.
Run from sites/dublin-2027:  python3 ../../tools/dublin_site_programme.py"""
import sys, pathlib, re
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import dublin_programme as data

def times(r): return [x.strip() for x in r.replace("&ndash;","|").split("|")]
def mins(a,b):
    f=lambda s:(lambda h,m:h*60+m)(*map(int,s.split(":")))
    return f(b)-f(a)
def split_speaker(t):
    m=re.search(r"\s*<i>(.*?)</i>\s*$",t)
    return (t[:m.start()].strip(), m.group(1)) if m else (t.strip(),"")
def head_line(note, n):
    if note:
        lbl, sep, txt = note.partition("|")
        if sep:
            return (f'<span class="psub psub-note"><span class="pnote-l">{lbl}</span>'
                    f'<span class="pnote-t">{txt}</span></span>')
        return f'<span class="psub psub-note"><span class="pnote-t">{note}</span></span>'
    return f'<span class="psub">{n} talk{"s" if n!=1 else ""}</span>'

ICON = {
 "clock":'<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M10 5.8V10l2.8 1.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 "list":'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 5.5h12M4 10h12M4 14.5h8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
 "mic":'<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.2" y="2.8" width="5.6" height="9" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M4.8 9.6a5.2 5.2 0 0 0 10.4 0M10 14.8v2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
}

def names(xs):
    xs=list(xs)
    return xs[0] if len(xs)==1 else ", ".join(xs[:-1])+" and "+xs[-1]

def people_line(who):
    """The session chair and faculty, on one line under the title."""
    if not who: return ""
    out=f'<span class="ppl"><span class="pnote-l">Chair</span><b>{who["Chair"]}</b></span>'
    if who.get("Faculty"):
        out+=f'<span class="ppl"><span class="pnote-l">Faculty</span>{names(who["Faculty"])}</span>'
    return f'<span class="ppeople">{out}</span>'

def day_facts(day):
    items=day[3]
    a0,b0 = times(day[2])
    nses = sum(1 for i in items if not i[5] and i[0]!="TBC")
    ntalks = sum(len(i[3]) for i in items if not i[5])
    return f"{a0} to {b0}", f"{nses} sessions", f"{ntalks} talks"

def slot(rng):
    """The time column: a start and a duration, or TBC when ESSKA has not set one."""
    if rng=="TBC":
        return '<span class="ptime"><span class="pstart">TBC</span><span class="pdur">time to follow</span></span>'
    a,b=times(rng)
    return f'<span class="ptime"><span class="pstart">{a}</span><span class="pdur">{mins(a,b)} min</span></span>'

def day_block(day, num, label, iso, wk, dnum, mon, full, hidden):
    span, sess, talks_txt = day_facts(day)
    # sessions here are not broken into talks, so the talk count is left off
    talks_metric = ""
    rows=[]
    for row in day[3]:
        (rng,dur,title,talks,note,brk), who = row[:6], (row[6] if len(row)>6 else None)
        if brk or not talks:
            rows.append(
f'''          <div class="prow{" break" if brk else ""}" data-day="{num}">
            <div class="prow-static">
              {slot(rng)}
              <span class="pmain-head"><span class="ptitle">{title}</span>{people_line(who)}{head_line(note,0) if note else ""}</span>
            </div>
          </div>''')
            continue
        lis="".join(f'<li class="ptalk"><span class="ptx">{tx}</span><span class="psp">{sp}</span></li>'
                    for tx,sp in (split_speaker(x) for x in talks))
        rows.append(
f'''          <div class="prow" data-day="{num}">
            <button class="prow-btn" type="button" aria-expanded="false">
              {slot(rng)}
              <span class="pmain-head"><span class="ptitle">{title}</span>{people_line(who)}{head_line(note, len(talks))}</span>
              <span class="pchev" aria-hidden="true"></span>
            </button>
            <div class="ptalks-wrap" hidden>
              <ul class="ptalks">{lis}</ul>
            </div>
          </div>''')
    return (
f'''        <section class="pday" data-day="{num}"{" hidden" if hidden else ""}>
          <div class="pday-head">
            <time class="pcal" datetime="{iso}"><span class="pcal-m" aria-hidden="true">{mon}</span><span class="pcal-d" aria-hidden="true">{dnum}</span><span class="pcal-w" aria-hidden="true">{wk}</span><span class="vh">{full}</span></time>
            <div class="pday-id">
              <span class="pday-label">{label}</span>
              <span class="pday-meta"><span>{ICON["clock"]}<b>{span}</b></span><span>{ICON["list"]}{sess}</span>{talks_metric}</span>
            </div>
            <button class="pcollapse" type="button">Expand all</button>
          </div>
{chr(10).join(rows)}
        </section>''')

def initials(name):
    plain=re.sub(r"&#\d+;","x",name)
    parts=[p for p in plain.split() if p[0].isalpha()]
    return (parts[0][0]+parts[-1][0]).upper() if len(parts)>1 else parts[0][:2].upper()

def fac_grid(people, extra="", photos=None):
    out=[]
    for i,(name,sub) in enumerate(people):
        d=["","d1","d2","d3"][i%4]
        img=(photos or {}).get(name)
        av=(f'<div class="av av-photo"><img src="assets/img/{img}" alt="" loading="lazy"></div>' if img
            else f'<div class="av">{initials(name)}</div>')
        out.append(f'        <div class="fac rv {d}{extra}">{av}'
                   f'<b>{name}</b>{f"<div class=\"c\">{sub}</div>" if sub else ""}</div>')
    return "\n".join(out)

def course_panel(i, items, hidden):
    lis = "".join(f'<li><span class="course-n">{k:02d}</span><span>{x}</span></li>' for k, x in enumerate(items, 1))
    return (f'          <ul class="course-panel" role="tabpanel" id="coursePanel{i}" aria-labelledby="courseTab{i}"'
            f'{" hidden" if hidden else ""}>{lis}</ul>')

def course_tab(i, small, label, on):
    return (f'          <button class="course-tab" type="button" role="tab" id="courseTab{i}" aria-controls="coursePanel{i}" '
            f'aria-selected="{"true" if on else "false"}"{"" if on else ' tabindex="-1"'}><small>{small}</small>{label}</button>')

# compact: the audience on a slim band, then one box with two tabs down its left edge and
# the chosen list set out in columns beside them
COURSE = f'''      <div class="head rv course-head"><p class="eyebrow">The course</p><h2>How the course <span class="lt">works</span></h2></div>
      <p class="course-for rv"><b>Who it&rsquo;s for</b><span>{data.AUDIENCE}</span></p>
      <div class="course-box rv" id="courseBox">
        <div class="course-tabs" role="tablist" aria-label="About the course">
{course_tab(0, f"{len(data.PHILOSOPHY)} formats", "What the course covers", True)}
{course_tab(1, f"{len(data.OBJECTIVES)} skills", "What you will take away", False)}
{course_tab(2, f"{len(data.TOPICS)} questions", "Faculty discussion topics", False)}
        </div>
        <div class="course-panels">
{course_panel(0, data.PHILOSOPHY, False)}
{course_panel(1, data.OBJECTIVES, True)}
{course_panel(2, data.TOPICS, True)}
        </div>
      </div>'''

PROG = f'''      <div class="head rv"><p class="eyebrow">Scientific programme</p><h2>Day <span class="lt">by day</span></h2></div>
      <p class="prog-note rv">Draft programme, subject to change.</p>
      <div class="summary">
        <div class="sm rv"><i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></i><b>2 days</b><span>Scientific programme</span><em>Friday and Saturday</em></div>
        <div class="sm rv d1"><i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 5.5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H10l-3.5 3v-3h-2a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z"/><path d="M19.5 9.5v6.2a2 2 0 0 1-2 2"/></svg></i><b>15&#8239;h</b><span>Hours of science</span><em>workshops, cases and discussion</em></div>
        <div class="sm rv d2"><i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M10 9.2v5.6l4.8-2.8z"/></svg></i><b>4</b><span>Re-live surgery sessions</span><em>with expert faculty commentary</em></div>
        <div class="sm rv d3"><i class="sm-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="12" rx="2"/><path d="M8 7.5h8M8 11h5"/><circle cx="15.5" cy="16.5" r="2.6"/><path d="m14.2 18.7-.9 2.8 2.2-.9 2.2.9-.9-2.8"/></svg></i><b>CME</b><span>Credits awarded</span><em>number to follow UEMS confirmation</em></div>
      </div>
      <div class="prog-controls rv">
        <div class="pctl-top">
          <div class="pctl-search">
            <label class="plbl" for="progQ">Search the programme</label>
            <input id="progQ" type="search" autocomplete="off"
                   placeholder="Search sessions and faculty">
          </div>
        </div>
        <div class="pctl-row">
          <div class="pchips" id="progChips" role="group" aria-label="Choose a day">
            <button class="pchip" type="button" data-filter="1" aria-pressed="true">Day one<span class="pchip-date"> &middot; 14 May</span></button>
            <button class="pchip" type="button" data-filter="2" aria-pressed="false">Day two<span class="pchip-date"> &middot; 15 May</span></button>
          </div>
          <a class="tlink pctl-dl tlink-dl" href="assets/ESSKA-Sports-Knee-Focus-Meeting-Dublin-2027-Programme.pdf" download><svg class="dl-ic" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path class="dl-stem" d="M8 2.2v7.9"/><path class="dl-head" d="M2.9 9.3 8 14.3l5.1-5"/></svg><span>Download the programme</span></a>
        </div>
      </div>
      <p class="pempty" id="progEmpty" hidden>Nothing in this day matches that search.
        <button type="button" id="progClear">Clear search</button></p>
      <div class="pdays" id="progDays">
{day_block(data.DAY1,"1","Day one","2027-05-14","Fri","14","May","Friday 14 May 2027",False)}
{day_block(data.DAY2,"2","Day two","2027-05-15","Sat","15","May","Saturday 15 May 2027",True)}
      </div>'''

FAC = f'''      <div class="head rv"><p class="eyebrow">Faculty</p><h2>Chairs <span class="lt">and faculty</span></h2>
        <p class="lead one-line" style="margin-top:1rem">Draft faculty, subject to change. The meeting is for {data.AUDIENCE[0].lower()}{data.AUDIENCE[1:]}</p></div>
      <h3 class="fac-h">Chairs</h3>
      <div class="fac-grid">
{fac_grid(data.CHAIRS, photos=data.CHAIR_PHOTOS)}
      </div>
      <h3 class="fac-h">Faculty</h3>
      <div class="fac-grid">
{fac_grid(data.FACULTY, photos=data.FACULTY_PHOTOS)}
      </div>'''

p=pathlib.Path("index.html"); s=p.read_text(encoding="utf-8")
# the course section sits in its own band above the day-by-day programme
mark='<!-- course-intro -->'
if mark in s:
    s=re.sub(re.escape(mark)+r'.*?'+re.escape('<!-- /course-intro -->'), mark+"\n"+COURSE+"\n      "+'<!-- /course-intro -->', s, flags=re.S)
else:
    anchor='  <section>\n    <div class="wrap">\n      <div class="head rv"><p class="eyebrow">Scientific programme</p>'
    s=s.replace(anchor, '  <section class="tint">\n    <div class="wrap">\n      '+mark+"\n"+COURSE+"\n      "+'<!-- /course-intro -->\n    </div>\n  </section>\n\n'+anchor, 1)
prog_old = re.search(r'      <div class="head rv"><p class="eyebrow">Scientific programme</p>.*?(?=\n    </div>\n  </section>)', s, re.S)
s = s[:prog_old.start()] + PROG + s[prog_old.end():]
fac_old = re.search(r'      <div class="head rv"><p class="eyebrow">Faculty</p>.*?(?=\n    </div>\n  </section>)', s, re.S)
s = s[:fac_old.start()] + FAC + s[fac_old.end():]
p.write_text(s, encoding="utf-8")
print("dublin course, programme and faculty written")
