import sys; sys.path.insert(0, "/projects/sandbox/.rep/gg")
import content
from html_builder import HtmlDoc
from docx_builder import Doc
out = "/projects/sandbox/.rep/out/"
import os; os.makedirs(out, exist_ok=True)
h = HtmlDoc("/projects/sandbox/.rep/build/fonts"); content.build(h); h.save(out + "report.html")
d = Doc(); d.logo = "/projects/sandbox/.rep/build/logo.jpg"; content.build(d); d.save(out + "Gaon_Ghar_Progress_Report.docx", content.SHORT_TITLE)
print(h.table_no, h.figure_no, d.table_no, d.figure_no)
