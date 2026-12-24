"""HTML backend for the report. Produces one HTML file that paginates itself
(in the browser) into A4 pages with the template header and footer, then is
printed to PDF by tools/report/render_pdf.js.

Same block API as docx_builder.Doc, so content.py drives both outputs.
"""

import base64
import html
import re
from pathlib import Path

from figures import FIGURES

HEADER = ("MPDRECG - CSE", "", "M001-Project Synopsis")
FOOTER_TITLE = "Gaon Ghar: Rural Rooms and Home Services"


def inline(text):
    out = []
    for part in re.split(r"(\*\*.+?\*\*|\[\[.+?\]\]|\*[^*\s][^*]*?\*)", text):
        if not part:
            continue
        if part.startswith("**"):
            out.append(f"<b>{html.escape(part[2:-2])}</b>")
        elif part.startswith("[["):
            out.append(f'<span class="fill">[{html.escape(part[2:-2])}]</span>')
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            out.append(f"<i>{html.escape(part[1:-1])}</i>")
        else:
            out.append(re.sub(r"\^\{(.+?)\}", r"<sup>\1</sup>", html.escape(part)))
    return "".join(out)


class HtmlDoc:
    def __init__(self, font_dir):
        self.blocks = []
        self.toc_entries = []
        self.table_no = 0
        self.figure_no = 0
        self.first_h1 = True
        self.hid = 0
        self.font_dir = Path(font_dir)

    def _heading(self, level, text):
        self.hid += 1
        hid = f"h{self.hid}"
        if level <= 2:
            self.toc_entries.append((level, text, hid))
        cls = f"h{level} keep"
        if level == 1:
            cls += " newpage"
        self.blocks.append(f'<div class="blk {cls}" id="{hid}">{inline(text)}</div>')

    def h1(self, text, page_break=True):
        self._heading(1, text)

    def h2(self, text):
        self._heading(2, text)

    def h3(self, text):
        self._heading(3, text)

    def p(self, text, align=None):
        style = f' style="text-align:{align}"' if align else ""
        self.blocks.append(f'<p class="blk"{style}>{inline(text)}</p>')

    def eq(self, text):
        self.blocks.append(f'<div class="blk eq">{inline(text)}</div>')

    def bullets(self, items):
        for i, item in enumerate(items):
            last = " last" if i == len(items) - 1 else ""
            self.blocks.append(f'<div class="blk li{last}"><span class="mark">\u2022</span><div>{inline(item)}</div></div>')

    def numbered(self, items):
        for i, item in enumerate(items, 1):
            last = " last" if i == len(items) else ""
            self.blocks.append(f'<div class="blk li{last}"><span class="mark">{i}.</span><div>{inline(item)}</div></div>')

    def code(self, text):
        self.blocks.append(f'<pre class="blk code">{html.escape(text.strip(chr(10)))}</pre>')

    def caption(self, kind, text):
        if kind == "Table":
            self.table_no += 1
            n, cls = self.table_no, "cap cap-t keep"
        else:
            self.figure_no += 1
            n, cls = self.figure_no, "cap cap-f"
        self.blocks.append(f'<div class="blk {cls}"><b>{kind} {n}:</b> {inline(text)}</div>')

    def table(self, header, rows, widths=None, caption=None):
        if caption:
            self.caption("Table", caption)
        widths = widths or [1] * len(header)
        total = sum(widths)
        cols = "".join(f'<col style="width:{100 * w / total:.1f}%">' for w in widths)
        head = "".join(f"<th>{inline(h)}</th>" for h in header)
        body = "".join(
            "<tr>" + "".join(f"<td>{inline(str(c)).replace(chr(10), '<br>')}</td>" for c in r) + "</tr>"
            for r in rows
        )
        self.blocks.append(
            f'<table class="blk tbl"><colgroup>{cols}</colgroup><thead><tr>{head}</tr></thead><tbody>{body}</tbody></table>'
        )

    def figure(self, key, caption, height_in=2.6):
        if key.startswith("img:"):
            pth = Path(key[4:])
            mime = "image/png" if pth.suffix == ".png" else "image/jpeg"
            data = base64.b64encode(pth.read_bytes()).decode()
            self.blocks.append(f'<div class="blk fig"><img src="data:{mime};base64,{data}" style="max-height:{height_in}in;max-width:100%;border:0.5pt solid #bfbfbf"></div>')
        elif key in FIGURES:
            inner = FIGURES[key]()
            self.blocks.append(f'<div class="blk fig">{inner}</div>')
        else:
            name = key.split(":", 1)[-1]
            self.blocks.append(
                f'<div class="blk fig missing" style="height:{height_in}in"><span class="fill">'
                f"[Image to be added: {html.escape(name)} from results.zip]</span></div>"
            )
        self.caption("Figure", caption)

    def raw(self, xml):
        pass

    def cover(self, title, guide, students, month_year, department_lines):
        studs = "".join(f"<div>{html.escape(s)}</div>" for s in students)
        dept = "".join(f'<div class="dept">{html.escape(d)}</div>' for d in department_lines)
        self.blocks.append(
            f"""<div class="blk cover">
  <div class="c-report">Project Progress Report</div>
  <div class="c-on">on</div>
  <div class="c-title">{html.escape(title)}</div>
  <div class="c-sub">Submitted in the partial fulfillment of the requirement for the degree of</div>
  <div class="c-deg">BACHELOR OF TECHNOLOGY</div>
  <div class="c-deg">In</div>
  <div class="c-deg">Computer Science &amp; Engineering</div>
  <div class="c-people">
    <div><div class="c-lab">PROJECT GUIDE:</div><div class="c-names">{html.escape(guide)}</div></div>
    <div><div class="c-lab">SUBMITTED BY:</div><div class="c-names">{studs}</div></div>
  </div>
  <div class="c-month">{html.escape(month_year)}</div>
  <div class="c-logo">{self._logo()}</div>
  {dept}
</div>"""
        )

    def _logo(self):
        for name in ("logo.png", "logo.jpg", "logo.jpeg"):
            p = self.font_dir.parent / name
            if p.exists():
                mime = "image/png" if name.endswith("png") else "image/jpeg"
                return f'<img src="data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}">'
        return '<div class="logo-missing"><span class="fill">[College logo]</span></div>'

    def toc(self):
        self.blocks.append('<div class="blk tocmark"></div>')

    # ------------------------------------------------------------------ output
    def _fonts_css(self):
        faces = [
            ("Carlito", "Carlito-Regular.ttf", 400, "normal"),
            ("Carlito", "Carlito-Bold.ttf", 700, "normal"),
            ("Carlito", "Carlito-Italic.ttf", 400, "italic"),
            ("Carlito", "Carlito-BoldItalic.ttf", 700, "italic"),
            ("C059", "C059-Roman.ttf", 400, "normal"),
            ("C059", "C059-Bold.ttf", 700, "normal"),
            ("C059", "C059-Italic.ttf", 400, "italic"),
            ("Source Code Pro", "SourceCodePro.ttf", 400, "normal"),
        ]
        css = []
        for fam, file, weight, style in faces:
            data = base64.b64encode((self.font_dir / file).read_bytes()).decode()
            css.append(
                f"@font-face{{font-family:'{fam}';src:url(data:font/ttf;base64,{data}) format('truetype');"
                f"font-weight:{weight};font-style:{style};}}"
            )
        return "\n".join(css)

    def save(self, path):
        toc = "".join(
            f'<div class="blk toc l{lvl}" data-target="{hid}"><span class="t">{inline(text)}</span>'
            f'<span class="dots"></span><span class="n">0</span></div>'
            for lvl, text, hid in self.toc_entries
        )
        toc_block = f'<div class="blk toctitle">Table of Contents</div>{toc}<div class="blk tocend"></div>'
        body = "\n".join(self.blocks).replace('<div class="blk tocmark"></div>', toc_block)
        doc = PAGE_HTML.replace("/*FONTS*/", self._fonts_css()).replace("<!--FLOW-->", body)
        doc = doc.replace("__H1__", html.escape(HEADER[0])).replace("__H2__", html.escape(HEADER[1]))
        doc = doc.replace("__H3__", html.escape(HEADER[2])).replace("__FT__", html.escape(FOOTER_TITLE))
        Path(path).write_text(doc, encoding="utf-8")


PAGE_HTML = r"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
/*FONTS*/
@page { size: A4; margin: 0; }
html, body { margin: 0; padding: 0; background: #fff; }
body { font-family: 'Carlito', sans-serif; font-size: 12pt; color: #000; }
#flow { position: absolute; left: -10000px; width: 159.2mm; }
.page { width: 210mm; height: 297mm; position: relative; overflow: hidden; page-break-after: always; break-after: page; background: #fff; }
.page:last-child { page-break-after: auto; break-after: auto; }
.hdr, .ftr { position: absolute; left: 25.4mm; right: 25.4mm; display: flex; justify-content: space-between; font-size: 11pt; line-height: 1.2; }
.hdr { top: 12.5mm; border-bottom: 0.8pt solid #000; padding-bottom: 1mm; }
.ftr { bottom: 11mm; border-top: 0.8pt solid #000; padding-top: 1mm; }
.ftr .ft { color: #339900; }
.ftr b { font-weight: 700; }
.body { position: absolute; top: 24mm; left: 25.4mm; width: 159.2mm; height: 247mm; overflow: hidden; }
p.blk { margin: 0 0 6pt 0; line-height: 1.5; text-align: justify; hyphens: none; }
.h1 { font-family: 'C059', serif; font-size: 16pt; margin: 4pt 0 10pt 0; line-height: 1.2; }
.h2 { font-family: 'C059', serif; font-size: 13pt; font-weight: 700; margin: 12pt 0 6pt 0; line-height: 1.2; }
.h3 { font-family: 'C059', serif; font-size: 12pt; font-weight: 700; margin: 10pt 0 4pt 0; line-height: 1.2; }
.body > .blk:first-child { margin-top: 0; }
.li { display: flex; margin: 0 0 3pt 0; line-height: 1.5; text-align: justify; }
.li.last { margin-bottom: 8pt; }
.li .mark { flex: 0 0 9mm; text-align: left; padding-left: 3mm; box-sizing: border-box; }
.li > div { flex: 1; }
.eq { text-align: center; font-family: 'C059', serif; font-style: italic; margin: 4pt 0 8pt 0; line-height: 1.4; }
.cap { text-align: center; font-size: 11pt; line-height: 1.3; margin: 6pt 0 10pt 0; }
.cap-t { margin: 8pt 0 4pt 0; }
table.tbl { width: 100%; border-collapse: collapse; margin: 0 0 10pt 0; font-size: 10.5pt; line-height: 1.25; table-layout: fixed; }
table.tbl th, table.tbl td { border: 0.75pt solid #000; padding: 2.5pt 4pt; vertical-align: top; text-align: left; overflow-wrap: break-word; }
table.tbl th { background: #f2f2f2; font-family: 'C059', serif; text-align: center; font-weight: 700; }
pre.code { font-family: 'Source Code Pro', monospace; font-size: 8.6pt; line-height: 1.35; background: #f2f2f2; padding: 5pt 8pt; margin: 4pt 0 0 0; white-space: pre-wrap; border-left: 2pt solid #bfbfbf; }
.fig { text-align: center; margin: 6pt 0 0 0; }
.fig svg { display: block; margin: 0 auto; }
.fig.missing { border: 1pt dashed #7f7f7f; display: flex; align-items: center; justify-content: center; }
.fill { background: #ffff00; }
.toctitle { font-family: 'C059', serif; font-weight: 700; font-size: 20pt; text-align: center; margin: 6pt 0 18pt 0; }
.toc { display: flex; align-items: baseline; font-family: 'C059', serif; font-size: 11pt; line-height: 1.5; margin: 0 0 2pt 0; }
.toc.l1 { margin-top: 5pt; }
.toc.l2 { padding-left: 8mm; }
.toc .dots { flex: 1; border-bottom: 1pt dotted #000; margin: 0 4pt; transform: translateY(-3pt); }
.toc .t { max-width: 85%; }
.tocend { height: 0; }
.cover { text-align: center; font-family: 'C059', serif; padding-top: 6mm; }
.c-report { font-size: 17pt; margin-bottom: 8pt; }
.c-on { font-size: 13pt; margin-bottom: 8pt; }
.c-title { font-size: 19pt; color: #339900; line-height: 1.25; margin: 0 6mm 14pt 6mm; }
.c-sub { font-size: 11.5pt; margin-bottom: 14pt; }
.c-deg { font-size: 17pt; margin-bottom: 12pt; }
.c-people { display: flex; justify-content: space-around; margin: 26pt 0 18pt 0; }
.c-lab { font-size: 12pt; margin-bottom: 10pt; }
.c-names { color: #339900; font-weight: 700; font-size: 11.5pt; line-height: 1.3; }
.c-month { color: #339900; font-size: 14pt; margin: 6pt 0 14pt 0; }
.c-logo img { height: 46mm; }
.logo-missing { width: 46mm; height: 46mm; margin: 0 auto; border: 1pt dashed #7f7f7f; display: flex; align-items: center; justify-content: center; font-family: 'Carlito'; }
.c-logo { margin-bottom: 18pt; }
.dept { font-size: 16pt; margin-bottom: 6pt; }
</style></head><body>
<div id="flow"><!--FLOW--></div>
<div id="pages"></div>
<script>
(async function () {
  await document.fonts.ready;
  const flow = document.getElementById('flow');
  const pagesEl = document.getElementById('pages');
  const blocks = Array.from(flow.children);
  const pages = [];
  function newPage(plain) {
    const pg = document.createElement('div'); pg.className = 'page';
    if (!plain) {
      pg.innerHTML = '<div class="hdr"><span>__H1__</span><span>__H2__</span><span>__H3__</span></div>' +
        '<div class="ftr"><span class="ft">__FT__</span><span class="pn"></span></div>';
    }
    const body = document.createElement('div'); body.className = 'body'; pg.appendChild(body);
    pagesEl.appendChild(pg); pages.push(pg); return body;
  }
  const fits = (b) => b.scrollHeight <= b.clientHeight + 1;
  let body = null;
  let glue = [];   // trailing keep-with-next blocks on the current page

  function moveToNewPage(extra) {
    const moving = glue.filter(g => g.parentNode === body && g !== body.firstElementChild);
    body = newPage(false);
    for (const g of moving) body.appendChild(g);
    glue = moving.slice();
  }

  function splitTable(tbl) {
    // put as many rows as fit on this page, continue on next pages with repeated header
    const rows = Array.from(tbl.tBodies[0].rows);
    let current = tbl.cloneNode(false);
    current.appendChild(tbl.querySelector('colgroup').cloneNode(true));
    current.appendChild(tbl.tHead.cloneNode(true));
    let tb = document.createElement('tbody'); current.appendChild(tb);
    body.appendChild(current);
    let placedOnThisPage = 0;
    for (const r of rows) {
      tb.appendChild(r);
      if (!fits(body)) {
        tb.removeChild(r);
        if (placedOnThisPage === 0) {
          body.removeChild(current);
          moveToNewPage();
          body.appendChild(current);
          tb.appendChild(r);
        } else {
          body = newPage(false); glue = [];
          current = tbl.cloneNode(false);
          current.appendChild(tbl.querySelector('colgroup').cloneNode(true));
          current.appendChild(tbl.tHead.cloneNode(true));
          tb = document.createElement('tbody'); current.appendChild(tb);
          body.appendChild(current);
          tb.appendChild(r);
          placedOnThisPage = 0;
        }
      }
      placedOnThisPage++;
    }
    glue = [];
  }

  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    const cl = b.classList;
    if (cl.contains('cover')) { newPage(true).appendChild(b); body = null; continue; }
    if (cl.contains('toctitle')) { body = newPage(false); body.appendChild(b); glue = []; continue; }
    if (cl.contains('newpage') && !(body && body.childElementCount === 0)) { body = newPage(false); glue = []; }
    if (!body) body = newPage(false);

    if (b.tagName === 'TABLE') { splitTable(b); continue; }

    body.appendChild(b);
    if (!fits(body)) {
      body.removeChild(b);
      if (cl.contains('cap-f') && b.previousElementSibling === null) { /* unreachable */ }
      if (cl.contains('cap-f')) {
        // keep figure caption with its figure/code block
        const prev = body.lastElementChild;
        if (prev && prev !== body.firstElementChild) { body.removeChild(prev); glue = [prev]; moveToNewPage(); body.appendChild(prev); }
        else { body = newPage(false); }
        body.appendChild(b); glue = []; continue;
      }
      moveToNewPage();
      body.appendChild(b);
    }
    if (cl.contains('keep')) glue.push(b); else glue = [];
  }

  // drop blank pages (can occur after a forced break)
  for (const pg of Array.from(pagesEl.children)) {
    const bd = pg.querySelector('.body');
    if (bd && bd.childElementCount === 0) { pg.remove(); }
  }
  const all = Array.from(pagesEl.children);
  const total = all.length;
  all.forEach((pg, idx) => {
    const pn = pg.querySelector('.pn');
    if (pn) pn.innerHTML = 'Page <b>' + (idx + 1) + '</b> of <b>' + total + '</b>';
  });
  const pageOf = (el) => all.indexOf(el.closest('.page')) + 1;
  document.querySelectorAll('.toc').forEach(t => {
    const target = document.getElementById(t.dataset.target);
    t.querySelector('.n').textContent = target ? pageOf(target) : '?';
  });
  // report layout problems for checking
  const problems = [];
  all.forEach((pg, idx) => {
    const bd = pg.querySelector('.body');
    if (bd && bd.scrollHeight > bd.clientHeight + 1) problems.push('overflow on page ' + (idx + 1));
    const last = bd && bd.lastElementChild;
    if (last && (last.classList.contains('h1') || last.classList.contains('h2') || last.classList.contains('h3') || last.classList.contains('cap-t')))
      problems.push('heading/caption at bottom of page ' + (idx + 1) + ': ' + last.textContent.slice(0, 50));
    const first = bd && bd.firstElementChild;
    if (first && first.classList.contains('cap-f')) problems.push('figure caption at top of page ' + (idx + 1));
  });
  window.__report = { total, problems };
  window.__done = true;
})();
</script></body></html>"""
