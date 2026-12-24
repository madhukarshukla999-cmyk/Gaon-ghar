"""Minimal .docx writer (standard library only) that reproduces the
MPDREG-CSE project template: serif headings, Calibri 12 black body,
'MPDREG - CSE | Version 1.0 | M001-Project Synopsis' header and a
green '<Project Title>' + 'Page X of Y' footer.

Content is a list of blocks, see content.py.
Inline markup in text: **bold**, *italic*, [[placeholder]] (yellow highlight).
"""

import re
import zipfile
from xml.sax.saxutils import escape

HEAD_FONT = "Century Schoolbook"
BODY_FONT = "Calibri"
GREEN = "339900"
TEXT_WIDTH = 9026  # A4 width 11906 minus 2 x 1440 margins (twips)

W_NS = (
    'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
    'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
)


def rpr(font=None, bold=False, italic=False, color=None, size=None, highlight=None):
    """Build <w:rPr> children in the order the OOXML schema requires."""
    out = ""
    if font:
        out += f'<w:rFonts w:ascii="{font}" w:hAnsi="{font}" w:cs="{font}"/>'
    if bold:
        out += "<w:b/>"
    if italic:
        out += "<w:i/>"
    if color:
        out += f'<w:color w:val="{color}"/>'
    if size:
        out += f'<w:sz w:val="{size}"/><w:szCs w:val="{size}"/>'
    if highlight:
        out += f'<w:highlight w:val="{highlight}"/>'
    return out


def _runs(text, base=None):
    base = base or {}
    out = []
    text = re.sub(r"\^\{(.+?)\}", r"^\1", text)
    for part in re.split(r"(\*\*.+?\*\*|\[\[.+?\]\]|\*[^*\s][^*]*?\*)", text):
        if not part:
            continue
        props = dict(base)
        if part.startswith("**"):
            part, props["bold"] = part[2:-2], True
        elif part.startswith("[["):
            part, props["highlight"] = "[" + part[2:-2] + "]", "yellow"
        elif part.startswith("*") and part.endswith("*") and len(part) > 2:
            part, props["italic"] = part[1:-1], True
        out.append(
            f'<w:r><w:rPr>{rpr(**props)}</w:rPr><w:t xml:space="preserve">{escape(part)}</w:t></w:r>'
        )
    return "".join(out)


def _p(text="", style=None, ppr="", base=None):
    st = f'<w:pStyle w:val="{style}"/>' if style else ""
    return f"<w:p><w:pPr>{st}{ppr}</w:pPr>{_runs(text, base)}</w:p>"


def _img_size(data):
    import struct
    if data[:4] == b"\x89PNG":
        return struct.unpack(">II", data[16:24])
    i = 2
    while i < len(data):
        marker, ln = data[i + 1], struct.unpack(">H", data[i + 2:i + 4])[0]
        if marker in (0xC0, 0xC1, 0xC2):
            h, w = struct.unpack(">HH", data[i + 5:i + 9])
            return w, h
        i += 2 + ln
    raise ValueError("unknown image")


PAGE_BREAK = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


class Doc:
    def __init__(self):
        self.body = []
        self.num_instances = []  # (numId, abstractId)
        self.table_no = 0
        self.figure_no = 0
        self.first_h1 = True
        self.images = []
        self.image_names = []
        self.logo = None

    # ---------- block helpers ----------
    def h1(self, text, page_break=True):
        if page_break and not self.first_h1:
            self.body.append(PAGE_BREAK)
        self.first_h1 = False
        self.body.append(_p(text, "Heading1"))

    def h2(self, text):
        self.body.append(_p(text, "Heading2"))

    def h3(self, text):
        self.body.append(_p(text, "Heading3"))

    def p(self, text, align=None):
        ppr = f'<w:jc w:val="{align}"/>' if align else ""
        self.body.append(_p(text, None, ppr))

    def eq(self, text):
        self.body.append(_p(text, "Equation"))

    def _list(self, items, abstract):
        num_id = len(self.num_instances) + 1
        self.num_instances.append((num_id, abstract))
        for item in items:
            ppr = f'<w:numPr><w:ilvl w:val="0"/><w:numId w:val="{num_id}"/></w:numPr>'
            self.body.append(_p(item, "ListPara", ppr))

    def bullets(self, items):
        self._list(items, 0)

    def numbered(self, items):
        self._list(items, 1)

    def code(self, text):
        for line in text.strip("\n").split("\n"):
            self.body.append(
                f'<w:p><w:pPr><w:pStyle w:val="Code"/></w:pPr>'
                f'<w:r><w:t xml:space="preserve">{escape(line) or " "}</w:t></w:r></w:p>'
            )
        self.body.append(_p("", "Code"))

    def caption(self, kind, text):
        if kind == "Table":
            self.table_no += 1
            n = self.table_no
        else:
            self.figure_no += 1
            n = self.figure_no
        self.body.append(_p(f"**{kind} {n}:** {text}", "Caption"))
        return n

    def table(self, header, rows, widths=None, caption=None):
        if caption:
            self.caption("Table", caption)
        cols = len(header)
        widths = widths or [1] * cols
        total = sum(widths)
        tw = [int(TEXT_WIDTH * w / total) for w in widths]
        grid = "".join(f'<w:gridCol w:w="{w}"/>' for w in tw)
        border = "".join(
            f'<w:{s} w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
            for s in ("top", "left", "bottom", "right", "insideH", "insideV")
        )
        xml = [
            f'<w:tbl><w:tblPr><w:tblW w:w="{TEXT_WIDTH}" w:type="dxa"/><w:jc w:val="center"/>'
            f"<w:tblBorders>{border}</w:tblBorders>"
            '<w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar>'
            f"</w:tblPr><w:tblGrid>{grid}</w:tblGrid>"
        ]

        def row(cells, head):
            trpr = "<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>" if head else "<w:trPr><w:cantSplit/></w:trPr>"
            out = [f"<w:tr>{trpr}"]
            for i, cell in enumerate(cells):
                shade = '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/>' if head else ""
                paras = "".join(
                    _p(f"**{line}**" if head and line else line, "TableHead" if head else "TableText")
                    for line in str(cell).split("\n")
                )
                out.append(
                    f'<w:tc><w:tcPr><w:tcW w:w="{tw[i]}" w:type="dxa"/>{shade}</w:tcPr>{paras}</w:tc>'
                )
            out.append("</w:tr>")
            return "".join(out)

        xml.append(row(header, True))
        for r in rows:
            xml.append(row(r, False))
        xml.append("</w:tbl>")
        self.body.append("".join(xml))
        self.body.append(_p("", None, '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>'))

    def figure(self, placeholder, caption, height_in=2.6):
        if placeholder.startswith("img:"):
            self.body.append(_p("", None, '<w:keepNext/><w:spacing w:before="120" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>').replace("</w:pPr>", "</w:pPr>" + self._image(placeholder[4:], height_in)))
            self.caption("Figure", caption)
            return
        h = int(height_in * 1440)
        dash = "".join(
            f'<w:{s} w:val="dashed" w:sz="6" w:space="0" w:color="7F7F7F"/>'
            for s in ("top", "left", "bottom", "right")
        )
        self.body.append(
            f'<w:tbl><w:tblPr><w:tblW w:w="{TEXT_WIDTH}" w:type="dxa"/><w:jc w:val="center"/>'
            f"<w:tblBorders>{dash}</w:tblBorders></w:tblPr>"
            f'<w:tblGrid><w:gridCol w:w="{TEXT_WIDTH}"/></w:tblGrid>'
            f'<w:tr><w:trPr><w:trHeight w:val="{h}" w:hRule="exact"/></w:trPr>'
            f'<w:tc><w:tcPr><w:tcW w:w="{TEXT_WIDTH}" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'
            f'{_p("[[Insert figure: " + caption + "]]", "TableHead")}</w:tc></w:tr></w:tbl>'
        )
        self.caption("Figure", caption)

    def _image(self, path, height_in, width_in=None):
        data = open(path, "rb").read()
        w, h = _img_size(data)
        maxw = width_in or 6.27
        sh = min(height_in, maxw * h / w)
        sw = sh * w / h
        cx, cy = int(sw * 914400), int(sh * 914400)
        self.images.append((path, data))
        n = len(self.images)
        ext = "png" if data[:4] == b"\x89PNG" else "jpeg"
        self.image_names.append(f"image{n}.{ext}")
        rid = f"rIdImg{n}"
        return (
            f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{cx}" cy="{cy}"/>'
            f'<wp:docPr id="{n}" name="Picture {n}"/>'
            '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
            f'<pic:nvPicPr><pic:cNvPr id="{n}" name="image{n}"/><pic:cNvPicPr/></pic:nvPicPr>'
            f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
            f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>'
            '</wp:inline></w:drawing></w:r>'
        )

    def raw(self, xml):
        self.body.append(xml)

    # ---------- cover and TOC ----------
    def cover(self, title, guide, students, month_year, department_lines):
        def line(text, size, color="000000", bold=False, before=0, after=120, font=HEAD_FONT):
            ppr = f'<w:spacing w:before="{before}" w:after="{after}" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>'
            self.body.append(_p(text, None, ppr, dict(font=font, bold=bold, color=color, size=size)))

        line("Project Report", 32, before=600)
        line("on", 24)
        line(title, 36, GREEN, after=240)
        line("Submitted in the partial fulfillment of the requirement for the degree of", 22)
        line("BACHELOR OF TECHNOLOGY", 32, before=120)
        line("In", 32)
        line("Computer Science & Engineering", 32, after=360)

        # Guide / students in a borderless two-column table, as in the template.
        def cell(paras, w):
            return f'<w:tc><w:tcPr><w:tcW w:w="{w}" w:type="dxa"/></w:tcPr>{"".join(paras)}</w:tc>'

        def cp(text, color="000000", bold=False, size=22):
            return _p(
                text, None, '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>',
                dict(font=HEAD_FONT, bold=bold, color=color, size=size),
            )

        left = [cp("PROJECT GUIDE:", size=24), cp("")] + [cp(guide, GREEN, True)]
        right = [cp("SUBMITTED BY:", size=24), cp("")] + [cp(s, GREEN, True) for s in students]
        half = TEXT_WIDTH // 2
        self.body.append(
            f'<w:tbl><w:tblPr><w:tblW w:w="{TEXT_WIDTH}" w:type="dxa"/><w:jc w:val="center"/></w:tblPr>'
            f'<w:tblGrid><w:gridCol w:w="{half}"/><w:gridCol w:w="{half}"/></w:tblGrid>'
            f"<w:tr>{cell(left, half)}{cell(right, half)}</w:tr></w:tbl>"
        )
        line(month_year, 28, GREEN, before=360, after=240)
        if self.logo:
            self.body.append(_p("", None, '<w:spacing w:before="300" w:after="300" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/>').replace("</w:pPr>", "</w:pPr>" + self._image(self.logo, 1.7)))
        else:
            line("[[Insert college logo here]]", 22, before=400, after=400, font=BODY_FONT)
        for i, d in enumerate(department_lines):
            line(d, 32 if i == 0 else 30, bold=False, before=240 if i == 0 else 0)
        self.body.append(PAGE_BREAK)

    def toc(self):
        self.body.append(_p("Table of Contents", None, '<w:spacing w:after="360"/><w:jc w:val="center"/>',
                            dict(font=HEAD_FONT, bold=True, size=40)))
        import json, os
        path = os.path.join(os.path.dirname(__file__), "toc.json")
        entries = json.load(open(path)) if os.path.exists(path) else [[1, "Update this field", ""]]
        paras = []
        for i, (lvl, text, num) in enumerate(entries):
            begin = ('<w:r><w:fldChar w:fldCharType="begin"/></w:r>'
                     '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-2" \\h \\z \\u </w:instrText></w:r>'
                     '<w:r><w:fldChar w:fldCharType="separate"/></w:r>') if i == 0 else ""
            end = '<w:r><w:fldChar w:fldCharType="end"/></w:r>' if i == len(entries) - 1 else ""
            paras.append(f'<w:p><w:pPr><w:pStyle w:val="TOC{lvl}"/></w:pPr>{begin}'
                         f'<w:r><w:t xml:space="preserve">{escape(text)}</w:t></w:r><w:r><w:tab/></w:r>'
                         f'<w:r><w:t>{num}</w:t></w:r>{end}</w:p>')
        self.body.append("".join(paras))
        self.body.append(PAGE_BREAK)

    # ---------- package ----------
    def save(self, path, footer_title):
        sect = (
            '<w:sectPr><w:headerReference w:type="default" r:id="rIdH1"/>'
            '<w:headerReference w:type="first" r:id="rIdH2"/>'
            '<w:footerReference w:type="default" r:id="rIdF1"/>'
            '<w:footerReference w:type="first" r:id="rIdF2"/>'
            '<w:pgSz w:w="11906" w:h="16838"/>'
            '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" '
            'w:header="708" w:footer="708" w:gutter="0"/><w:titlePg/></w:sectPr>'
        )
        document = (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document {W_NS}><w:body>'
            + "".join(self.body)
            + sect
            + "</w:body></w:document>"
        )
        tabs = (
            f'<w:tabs><w:tab w:val="center" w:pos="{TEXT_WIDTH // 2}"/>'
            f'<w:tab w:val="right" w:pos="{TEXT_WIDTH}"/></w:tabs>'
        )
        hdr_rpr = rpr(font=BODY_FONT, size=22)

        def t(text, rpr=hdr_rpr):
            return f'<w:r><w:rPr>{rpr}</w:rPr><w:t xml:space="preserve">{escape(text)}</w:t></w:r>'

        def tab():
            return f"<w:r><w:rPr>{hdr_rpr}</w:rPr><w:tab/></w:r>"

        header = (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr {W_NS}><w:p><w:pPr>'
            '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr>'
            f'{tabs}<w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>'
            f'{t("MPDRECG - CSE")}{tab()}{tab()}{t("M001-Project Synopsis")}</w:p></w:hdr>'
        )

        def field(code, bold):
            r = rpr(font=BODY_FONT, bold=bold, size=22)
            return (
                f'<w:r><w:rPr>{r}</w:rPr><w:fldChar w:fldCharType="begin"/></w:r>'
                f'<w:r><w:rPr>{r}</w:rPr><w:instrText xml:space="preserve"> {code} </w:instrText></w:r>'
                f'<w:r><w:rPr>{r}</w:rPr><w:fldChar w:fldCharType="separate"/></w:r>'
                f"<w:r><w:rPr>{r}</w:rPr><w:t>1</w:t></w:r>"
                f'<w:r><w:rPr>{r}</w:rPr><w:fldChar w:fldCharType="end"/></w:r>'
            )

        green = rpr(font=BODY_FONT, color=GREEN, size=22)
        footer = (
            f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr {W_NS}><w:p><w:pPr>'
            '<w:pBdr><w:top w:val="single" w:sz="6" w:space="1" w:color="000000"/></w:pBdr>'
            f'<w:tabs><w:tab w:val="right" w:pos="{TEXT_WIDTH}"/></w:tabs>'
            '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>'
            f"{t(footer_title, green)}{tab()}{t('Page ')}{field('PAGE', True)}{t(' of ')}{field('NUMPAGES', True)}"
            "</w:p></w:ftr>"
        )
        empty_hdr = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr {W_NS}><w:p/></w:hdr>'
        empty_ftr = f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr {W_NS}><w:p/></w:ftr>'

        with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
            z.writestr("[Content_Types].xml", CONTENT_TYPES)
            z.writestr("_rels/.rels", ROOT_RELS)
            z.writestr("docProps/core.xml", CORE)
            rels = "".join(
                f'<Relationship Id="rIdImg{i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/{nm}"/>'
                for i, nm in enumerate(self.image_names, 1))
            z.writestr("word/_rels/document.xml.rels", DOC_RELS.replace("</Relationships>", rels + "</Relationships>"))
            for nm, (_, data) in zip(self.image_names, self.images):
                z.writestr("word/media/" + nm, data)
            z.writestr("word/document.xml", document)
            z.writestr("word/styles.xml", STYLES)
            z.writestr("word/settings.xml", SETTINGS)
            z.writestr("word/numbering.xml", self._numbering())
            z.writestr("word/header1.xml", header)
            z.writestr("word/header2.xml", empty_hdr)
            z.writestr("word/footer1.xml", footer)
            z.writestr("word/footer2.xml", empty_ftr)

    def _numbering(self):
        abstract = (
            '<w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>'
            '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="\u2022"/>'
            '<w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr>'
            '<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/></w:rPr></w:lvl></w:abstractNum>'
            '<w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>'
            '<w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/>'
            '<w:lvlJc w:val="left"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum>'
        )
        nums = "".join(
            f'<w:num w:numId="{n}"><w:abstractNumId w:val="{a}"/>'
            f'<w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>'
            for n, a in self.num_instances
        )
        return f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering {W_NS}>{abstract}{nums}</w:numbering>'


CONTENT_TYPES = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Default Extension="png" ContentType="image/png"/>
<Default Extension="jpeg" ContentType="image/jpeg"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
<Override PartName="/word/header2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
<Override PartName="/word/footer2.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>"""

ROOT_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>"""

DOC_RELS = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
<Relationship Id="rIdSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
<Relationship Id="rIdN" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>
<Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
<Relationship Id="rIdH2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header2.xml"/>
<Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
<Relationship Id="rIdF2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer2.xml"/>
</Relationships>"""

CORE = """<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:title>Gaon Ghar Project Report</dc:title><dc:creator>Gaon Ghar Team</dc:creator>
</cp:coreProperties>"""

SETTINGS = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings {W_NS}><w:defaultTabStop w:val="720"/>
<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat>
</w:settings>"""


def _head_style(sid, name, size, level, before, after, bold=False):
    return (
        f'<w:style w:type="paragraph" w:styleId="{sid}"><w:name w:val="{name}"/>'
        '<w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>'
        f'<w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="{before}" w:after="{after}" '
        f'w:line="240" w:lineRule="auto"/><w:jc w:val="left"/><w:outlineLvl w:val="{level}"/></w:pPr>'
        f'<w:rPr><w:rFonts w:ascii="{HEAD_FONT}" w:hAnsi="{HEAD_FONT}" w:cs="{HEAD_FONT}"/>'
        f'{"<w:b/>" if bold else ""}<w:color w:val="000000"/><w:sz w:val="{size}"/><w:szCs w:val="{size}"/></w:rPr></w:style>'
    )


STYLES = f"""<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles {W_NS}>
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="{BODY_FONT}" w:hAnsi="{BODY_FONT}" w:eastAsia="{BODY_FONT}" w:cs="{BODY_FONT}"/>
<w:color w:val="000000"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="en-IN"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:jc w:val="both"/></w:pPr></w:style>
{_head_style("Heading1", "heading 1", 32, 0, 360, 160)}
{_head_style("Heading2", "heading 2", 26, 1, 240, 120, bold=True)}
{_head_style("Heading3", "heading 3", 24, 2, 200, 80, bold=True)}
<w:style w:type="paragraph" w:styleId="ListPara"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/>
<w:pPr><w:spacing w:after="60"/><w:ind w:left="720"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:qFormat/>
<w:pPr><w:keepNext/><w:spacing w:before="120" w:after="200" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:rPr><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Equation"><w:name w:val="Equation"/><w:basedOn w:val="Normal"/>
<w:pPr><w:spacing w:before="60" w:after="120"/><w:jc w:val="center"/></w:pPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/><w:i/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/>
<w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/><w:ind w:left="284"/><w:jc w:val="left"/></w:pPr>
<w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:basedOn w:val="Normal"/>
<w:pPr><w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr><w:rPr><w:sz w:val="21"/><w:szCs w:val="21"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TableHead"><w:name w:val="Table Head"/><w:basedOn w:val="TableText"/>
<w:pPr><w:jc w:val="center"/></w:pPr><w:rPr><w:rFonts w:ascii="{HEAD_FONT}" w:hAnsi="{HEAD_FONT}"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC1"><w:name w:val="toc 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/>
<w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="{TEXT_WIDTH}"/></w:tabs><w:spacing w:after="100" w:line="276" w:lineRule="auto"/><w:jc w:val="left"/></w:pPr>
<w:rPr><w:rFonts w:ascii="{HEAD_FONT}" w:hAnsi="{HEAD_FONT}"/><w:sz w:val="22"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="TOC2"><w:name w:val="toc 2"/><w:basedOn w:val="TOC1"/><w:next w:val="Normal"/>
<w:pPr><w:ind w:left="240"/></w:pPr></w:style>
<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="000000"/></w:rPr></w:style>
</w:styles>"""
