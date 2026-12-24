"""SVG diagrams and charts for the progress report.

Every chart uses only numbers that came from the Colab run (summary.json) or the
synopsis design. Figures that need real images from results.zip are not drawn
here; the report shows a labelled box for them instead.
"""

from xml.sax.saxutils import escape

FONT = "Carlito, Calibri, sans-serif"
INK = "#000000"
BLUE = "#dbe7f3"
GREEN = "#e3f1d9"
ORANGE = "#fbe3cf"
GREY = "#f2f2f2"
DARK_BLUE = "#2f5597"


class Svg:
    def __init__(self, w, h):
        self.w, self.h, self.items = w, h, []

    def add(self, s):
        self.items.append(s)

    def text(self, x, y, s, size=12, anchor="middle", bold=False, italic=False, color=INK):
        lines = s.split("\n")
        y0 = y - (len(lines) - 1) * size * 0.6
        extra = (' font-weight="bold"' if bold else "") + (' font-style="italic"' if italic else "")
        for i, line in enumerate(lines):
            self.add(
                f'<text x="{x}" y="{y0 + i * size * 1.2:.1f}" font-size="{size}" text-anchor="{anchor}" '
                f'dominant-baseline="middle" font-family="{FONT}" fill="{color}"{extra}>'
                f"{escape(line)}</text>"
            )

    def box(self, x, y, w, h, label="", fill=BLUE, r=6, size=12, bold=False, dash=False, stroke=INK):
        da = ' stroke-dasharray="6,4"' if dash else ""
        self.add(
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="1.2"{da}/>'
        )
        if label:
            self.text(x + w / 2, y + h / 2, label, size, bold=bold)

    def ellipse(self, cx, cy, rx, ry, label="", fill=BLUE, size=12, bold=False):
        self.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{INK}" stroke-width="1.2"/>')
        if label:
            self.text(cx, cy, label, size, bold=bold)

    def diamond(self, cx, cy, w, h, label, fill="#fff2cc", size=11):
        pts = f"{cx},{cy - h / 2} {cx + w / 2},{cy} {cx},{cy + h / 2} {cx - w / 2},{cy}"
        self.add(f'<polygon points="{pts}" fill="{fill}" stroke="{INK}" stroke-width="1.2"/>')
        self.text(cx, cy, label, size)

    def para(self, x, y, w, h, label, fill=BLUE, size=11):
        k = 18
        pts = f"{x + k},{y} {x + w},{y} {x + w - k},{y + h} {x},{y + h}"
        self.add(f'<polygon points="{pts}" fill="{fill}" stroke="{INK}" stroke-width="1.2"/>')
        self.text(x + w / 2, y + h / 2, label, size)

    def line(self, pts, arrow=True, dash=False, label=None, lx=None, ly=None, size=10, color=INK):
        d = " ".join(f"{x},{y}" for x, y in pts)
        da = ' stroke-dasharray="5,4"' if dash else ""
        mk = ' marker-end="url(#arr)"' if arrow else ""
        self.add(f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="1.2"{da}{mk}/>')
        if label:
            if lx is None:
                (x1, y1), (x2, y2) = pts[0], pts[-1]
                lx, ly = (x1 + x2) / 2, (y1 + y2) / 2 - 9
            self.text(lx, ly, label, size, italic=False)

    def actor(self, x, y, label):
        self.add(
            f'<g stroke="{INK}" stroke-width="1.3" fill="none"><circle cx="{x}" cy="{y}" r="9"/>'
            f'<line x1="{x}" y1="{y + 9}" x2="{x}" y2="{y + 36}"/><line x1="{x - 16}" y1="{y + 18}" x2="{x + 16}" y2="{y + 18}"/>'
            f'<line x1="{x}" y1="{y + 36}" x2="{x - 13}" y2="{y + 56}"/><line x1="{x}" y1="{y + 36}" x2="{x + 13}" y2="{y + 56}"/></g>'
        )
        self.text(x, y + 72, label, 11)

    def render(self):
        defs = (
            '<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" '
            f'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="{INK}"/></marker></defs>'
        )
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" '
            f'width="100%" style="max-height:{self.h * 1.05:.0f}px">{defs}{"".join(self.items)}</svg>'
        )


# ------------------------------------------------------------------ diagrams
def context_diagram():
    s = Svg(640, 170)
    s.ellipse(80, 85, 72, 34, "Visually\nImpaired User", ORANGE)
    s.box(250, 40, 150, 90, "VISION-ASSIST\nSystem\n(Android App + Glasses)", BLUE, r=12)
    s.box(500, 60, 130, 50, "Smart Glasses\n(ESP32-S3 + Camera)", GREEN, r=2)
    s.line([(152, 75), (250, 75)], label="Button press / wake word", ly=62)
    s.line([(250, 100), (152, 100)], label="Spoken denomination", ly=113)
    s.line([(400, 75), (500, 75)], label="Capture request", ly=62)
    s.line([(500, 98), (400, 98)], label="JPEG frame", ly=111)
    return s.render()


def architecture():
    s = Svg(640, 370)
    # glasses
    s.box(10, 30, 180, 250, "", GREEN, r=10)
    s.text(100, 48, "Smart Glasses (ESP32-S3)", 12, bold=True)
    for i, t in enumerate(["OV2640 camera", "Temple push button", "Wi-Fi access point\n/capture endpoint", "MAX98357 amplifier\n+ speaker", "LiPo + TP4056 charger"]):
        s.box(25, 65 + i * 42, 150, 34, t, "#ffffff", size=10.5)
    # phone
    s.box(270, 30, 360, 250, "", BLUE, r=10)
    s.text(450, 48, "Android Phone (offline)", 12, bold=True)
    s.box(285, 65, 160, 34, "Wake word (Porcupine)", "#ffffff", size=10.5)
    s.box(455, 65, 160, 34, "Accessible UI (TalkBack)", "#ffffff", size=10.5)
    s.box(285, 115, 330, 34, "Controller (Kotlin coroutines, OkHttp Wi-Fi client)", "#ffffff", size=10.5)
    s.box(285, 165, 100, 44, "Pre-process\n224\u00d7224 RGB", "#ffffff", size=10.5)
    s.box(400, 165, 100, 44, "TFLite INT8\nMobileNetV2", "#ffffff", size=10.5)
    s.box(515, 165, 100, 44, "Decision logic\n(threshold)", "#ffffff", size=10.5)
    s.box(285, 225, 150, 40, "Text-to-Speech (Eng/Hindi)\n\u2192 WAV sent to glasses", "#ffffff", size=10.5)
    s.box(465, 225, 150, 40, "Settings: language,\nspeech rate, volume", "#ffffff", size=10.5)
    s.line([(385, 187), (400, 187)])
    s.line([(500, 187), (515, 187)])
    s.line([(190, 150), (270, 150)], label="JPEG / button", ly=138, size=9.5)
    s.line([(270, 245), (190, 245)], label="speech audio", ly=233, size=9.5)
    s.line([(190, 110), (270, 110)], arrow=False)
    s.text(230, 98, "Wi-Fi", 9.5, italic=True)
    # training
    s.box(270, 305, 360, 50, "", ORANGE, r=10)
    s.text(450, 330, "Training on Google Colab (T4 GPU): dataset \u2192 MobileNetV2 \u2192 INT8 .tflite", 11)
    s.line([(450, 305), (450, 209)], dash=True)
    s.text(500, 292, "model file (2.74 MB)", 9.5, italic=True)
    return s.render()


def dfd_level1():
    s = Svg(640, 300)
    s.ellipse(40, 40, 30, 20, "User", ORANGE, size=11)
    s.ellipse(40, 150, 38, 24, "Glasses\n(ESP32-S3)", ORANGE, size=10)
    procs = [("1.0\nCapture\nFrame", 150), ("2.0\nPre-process\nImage", 270), ("3.0\nRun TFLite\nInference", 390), ("4.0\nConfidence\nCheck", 510)]
    for label, x in procs:
        s.ellipse(x, 150, 46, 46, label, BLUE, size=10.5)
    s.ellipse(605, 75, 32, 40, "5.0\nSpeak\nResult\n(TTS)", BLUE, size=10)
    s.line([(78, 150), (104, 150)], label="JPEG", lx=91, ly=176, size=9)
    s.line([(196, 150), (224, 150)], label="raw image", lx=210, ly=88, size=9)
    s.line([(316, 150), (344, 150)], label="224\u00d7224\ntensor", lx=330, ly=84, size=9)
    s.line([(436, 150), (464, 150)], label="class +\nconfidence", lx=450, ly=84, size=9)
    for x in (210, 330, 450):
        s.line([(x, 96 if x == 210 else 98), (x, 146)], arrow=False, dash=True, color="#7f7f7f")
    s.line([(550, 125), (582, 105)], label="result /\nfallback", lx=585, ly=140, size=9)
    s.line([(65, 52), (120, 115)], label="trigger", lx=105, ly=72, size=9)
    s.line([(590, 38), (300, 18), (70, 34)], label="audio output", lx=320, ly=10, size=9)
    s.box(345, 245, 90, 40, "D1: TFLite\nModel Store", GREEN, r=0, size=10)
    s.line([(390, 245), (390, 196)], label="model weights", lx=440, ly=222, size=9)
    return s.render()


def use_case():
    s = Svg(640, 340)
    s.box(95, 15, 470, 315, "", "#ffffff", r=12)
    s.text(330, 33, "Vision-Assist System", 12, bold=True)
    s.actor(40, 140, "Visually\nImpaired User")
    s.actor(605, 30, "Smart\nGlasses")
    s.ellipse(195, 85, 78, 26, "Configure Settings\n(language, volume)", BLUE, size=10)
    s.ellipse(195, 185, 78, 26, "Trigger Recognition\n(button / wake word)", BLUE, size=10)
    s.ellipse(195, 285, 78, 26, "Announce Result\n(TTS, Eng/Hindi)", BLUE, size=10)
    s.ellipse(350, 185, 60, 26, "Capture\nCurrency Image", BLUE, size=10)
    s.ellipse(350, 85, 62, 26, "Serve Frame &\nButton Event", GREEN, size=10)
    s.ellipse(490, 185, 58, 26, "Classify\nDenomination", BLUE, size=10)
    s.ellipse(490, 285, 66, 26, "Handle Low\nConfidence Fallback", BLUE, size=10)
    s.line([(58, 160), (122, 98)], arrow=False)
    s.line([(58, 172), (117, 185)], arrow=False)
    s.line([(58, 185), (125, 272)], arrow=False)
    s.line([(590, 65), (410, 80)], arrow=False)
    s.line([(273, 185), (290, 185)], dash=True, label="\u00abinclude\u00bb", lx=282, ly=168, size=9)
    s.line([(350, 159), (350, 111)], dash=True, label="\u00abinclude\u00bb", lx=390, ly=135, size=9)
    s.line([(410, 185), (432, 185)], dash=True, label="\u00abinclude\u00bb", lx=421, ly=168, size=9)
    s.line([(450, 204), (268, 274)], dash=True, label="\u00abinclude\u00bb", lx=330, ly=262, size=9)
    s.line([(490, 259), (490, 211)], dash=True, label="\u00abextend\u00bb", lx=530, ly=235, size=9)
    return s.render()


def flowchart():
    s = Svg(640, 760)
    cx = 300
    s.ellipse(cx, 25, 45, 18, "Start", ORANGE, size=11)
    s.para(cx - 140, 60, 280, 44, "User presses button OR says\n\u201cVision, how many rupees?\u201d", size=10.5)
    s.diamond(cx, 150, 190, 64, "Wake word /\nbutton detected?", size=10.5)
    s.box(cx - 110, 210, 220, 38, "Phone sends capture request\nto glasses over Wi-Fi", size=10.5, r=2)
    s.diamond(cx, 300, 160, 60, "Connection\nlost?", size=10.5)
    s.box(cx + 140, 280, 150, 40, "Auto-reconnect &\nnotify user", "#f4cccc", size=10.5, r=2)
    s.box(cx - 100, 355, 200, 36, "Glasses return single\nJPEG frame", size=10.5, r=2)
    s.box(cx - 100, 415, 200, 34, "Pre-process frame to\n224\u00d7224 RGB", size=10.5, r=2)
    s.box(cx - 100, 472, 200, 34, "Run TFLite MobileNetV2\ninference (on-device)", size=10.5, r=2)
    s.diamond(cx, 565, 200, 64, "Confidence \u2265\nthreshold (0.90)?", size=10.5)
    s.box(cx - 250, 620, 190, 44, "TTS speaks denomination\n(e.g. \u201cone hundred rupees\u201d)", GREEN, size=10, r=2)
    s.box(cx + 60, 620, 190, 44, "TTS speaks fallback: \u201cCould not\nsee clearly, hold note closer\u201d", "#f4cccc", size=10, r=2)
    s.box(cx - 90, 685, 180, 30, "Audio played on glasses speaker", size=10.5, r=2)
    s.ellipse(cx, 740, 80, 16, "End (loop under 3 s)", ORANGE, size=10.5)
    s.line([(cx, 43), (cx, 60)])
    s.line([(cx, 104), (cx, 118)])
    s.line([(cx - 95, 150), (cx - 175, 150), (cx - 175, 82), (cx - 135, 82)])
    s.text(cx - 160, 140, "No", 10)
    s.line([(cx, 182), (cx, 210)])
    s.text(cx + 14, 196, "Yes", 10)
    s.line([(cx, 248), (cx, 270)])
    s.line([(cx + 80, 300), (cx + 140, 300)])
    s.text(cx + 108, 290, "Yes", 10)
    s.line([(cx + 215, 280), (cx + 215, 229), (cx + 110, 229)])
    s.line([(cx, 330), (cx, 355)])
    s.text(cx + 14, 342, "No", 10)
    s.line([(cx, 391), (cx, 415)])
    s.line([(cx, 449), (cx, 472)])
    s.line([(cx, 506), (cx, 533)])
    s.line([(cx - 100, 565), (cx - 155, 565), (cx - 155, 620)])
    s.text(cx - 125, 555, "Yes", 10)
    s.line([(cx + 100, 565), (cx + 155, 565), (cx + 155, 620)])
    s.text(cx + 125, 555, "No", 10)
    s.line([(cx - 155, 664), (cx - 155, 700), (cx - 90, 700)])
    s.line([(cx + 155, 664), (cx + 155, 700), (cx + 90, 700)])
    s.line([(cx, 715), (cx, 724)])
    return s.render()


def timeline():
    s = Svg(640, 230)
    rows = [
        ("Requirement analysis & protocol", 0, 1, "done"),
        ("Baseline model (public data)", 0.5, 1, "done"),
        ("Own dataset collection", 1, 2, "next"),
        ("Model refinement & final TFLite", 1.5, 3, "plan"),
        ("Laptop prototype", 2.5, 3, "plan"),
        ("Android app + firmware", 3, 4, "plan"),
        ("Voice layer & integration", 4, 5, "plan"),
        ("Testing, UAT, documentation", 5, 6, "plan"),
    ]
    x0, w = 210, 70
    for m in range(6):
        s.box(x0 + m * w, 10, w, 22, f"Month {m + 1}", GREY, r=0, size=10.5)
    colors = {"done": "#70ad47", "next": "#ffc000", "plan": "#9dc3e6"}
    for i, (name, a, b, st) in enumerate(rows):
        y = 42 + i * 22
        s.text(x0 - 8, y + 8, name, 10.5, anchor="end")
        s.add(f'<rect x="{x0 + a * w}" y="{y}" width="{(b - a) * w}" height="16" fill="{colors[st]}" stroke="{INK}" stroke-width="0.6"/>')
    for i, (lab, st) in enumerate([("Completed", "done"), ("Next period", "next"), ("Planned", "plan")]):
        s.add(f'<rect x="{x0 + i * 130}" y="{222 - 16}" width="14" height="12" fill="{colors[st]}" stroke="{INK}" stroke-width="0.6"/>')
        s.text(x0 + i * 130 + 20, 222 - 10, lab, 10.5, anchor="start")
    return s.render()


def pipeline():
    s = Svg(640, 150)
    steps = ["Kaggle\ndatasets", "Label\nmapping", "Remove\nduplicates", "Stratified\nsplit 70/15/15", "Augment\n(train only)",
             "Stage 1:\nfrozen base", "Stage 2:\nfine-tune", "Evaluate\non test set", "Choose\nthreshold", "TFLite\nINT8"]
    w, gap = 56, 8
    for i, t in enumerate(steps):
        row, col = divmod(i, 5)
        x = 20 + col * (w + gap + 66)
        y = 15 + row * 75
        fill = ORANGE if i < 5 else (BLUE if i < 8 else GREEN)
        s.box(x, y, w + 52, 50, t, fill, size=10)
        if col < 4:
            s.line([(x + w + 52, y + 25), (x + w + 52 + gap + 14, y + 25)])
    s.line([(20 + 4 * 130 + 54, 65), (20 + 4 * 130 + 54, 72), (74, 72), (74, 90)])
    return s.render()


def augmentation():
    s = Svg(640, 150)
    names = ["Original", "Rotation (\u00b1180\u00b0)", "Zoom (\u00b120%)", "Shift (\u00b110%)", "Brightness (\u00b130%)", "Contrast (\u00b130%)"]
    for i, n in enumerate(names):
        cx = 55 + i * 106
        t = ""
        fill, stroke_op = "#c9b3e6", 1
        if i == 1:
            t = f' transform="rotate(35 {cx} 65)"'
        if i == 2:
            t = f' transform="translate({cx} 65) scale(1.2) translate({-cx} -65)"'
        if i == 3:
            t = ' transform="translate(14 10)"'
        if i == 4:
            fill = "#e9defa"
        if i == 5:
            fill = "#9c7cc9"
        s.box(cx - 50, 15, 100, 100, "", GREY, r=0)
        s.add(f'<g{t}><rect x="{cx - 38}" y="{45}" width="76" height="40" rx="3" fill="{fill}" stroke="#555" opacity="{stroke_op}"/>'
              f'<circle cx="{cx + 14}" cy="65" r="9" fill="none" stroke="#555"/>'
              f'<text x="{cx - 22}" y="70" font-size="13" font-family="{FONT}" fill="#333">\u20b9</text></g>')
        s.text(cx, 130, n, 10.5)
    return s.render()


def model_arch():
    s = Svg(640, 120)
    blocks = [("Input\n224\u00d7224\u00d73", GREY), ("Rescaling\n\u00f7127.5 \u2212 1", GREY), ("MobileNetV2 base\n(ImageNet, 17 blocks)\n7\u00d77\u00d71280", BLUE),
              ("Global Avg\nPooling\n1280", GREEN), ("Dropout\n0.3", GREEN), ("Dense\nsoftmax\n7 classes", ORANGE)]
    widths = [80, 85, 135, 80, 65, 85]
    x = 8
    for i, ((t, f), w) in enumerate(zip(blocks, widths)):
        s.box(x, 25, w, 70, t, f, size=10.5)
        if i < len(blocks) - 1:
            s.line([(x + w, 60), (x + w + 12, 60)])
        x += w + 12
    s.text(320, 112, "Frozen in stage 1; last 30 layers fine-tuned in stage 2", 10, italic=True)
    return s.render()


def inverted_residual():
    s = Svg(640, 130)
    blocks = [("Input\n(few channels)", GREY), ("1\u00d71 conv\nexpand \u00d76\n+ ReLU6", BLUE), ("3\u00d73 depthwise\nconv\n+ ReLU6", BLUE),
              ("1\u00d71 conv\nprojection\n(linear)", GREEN), ("Add", ORANGE), ("Output", GREY)]
    x = 15
    xs = []
    for t, f in blocks:
        w = 60 if t in ("Add", "Output") else 90
        s.box(x, 45, w, 56, t, f, size=10.5)
        xs.append((x, w))
        x += w + 18
    for (a, wa), (b, _) in zip(xs, xs[1:]):
        s.line([(a + wa, 73), (b, 73)])
    (ix, iw), (ax, aw) = xs[0], xs[4]
    s.line([(ix + iw / 2, 45), (ix + iw / 2, 20), (ax + aw / 2, 20), (ax + aw / 2, 45)], dash=True,
           label="shortcut (when stride = 1 and sizes match)", lx=(ix + ax) / 2 + 40, ly=12, size=10)
    return s.render()


def quantisation():
    s = Svg(640, 150)
    s.line([(60, 45), (580, 45)], arrow=False)
    s.line([(60, 110), (580, 110)], arrow=False)
    s.text(30, 45, "float", 11, anchor="middle")
    s.text(30, 110, "int8", 11, anchor="middle")
    for v, x in [("r min", 60), ("0.0", 200), ("r max", 580)]:
        s.add(f'<line x1="{x}" y1="40" x2="{x}" y2="50" stroke="{INK}"/>')
        s.text(x, 28, v, 10.5)
    for v, x in [("0", 60), ("Z (zero point)", 200), ("255", 580)]:
        s.add(f'<line x1="{x}" y1="105" x2="{x}" y2="115" stroke="{INK}"/>')
        s.text(x, 128, v, 10.5)
    for x in (60, 200, 580, 330, 460):
        s.line([(x, 50), (x, 104)], dash=True)
    s.text(320, 78, "q = round(r / S) + Z          r = S \u00b7 (q \u2212 Z)", 12, bold=True)
    s.text(320, 145, "S (scale) and Z are chosen per layer from 320 calibration images", 10, italic=True)
    return s.render()


def hardware_block():
    s = Svg(640, 220)
    s.box(240, 70, 160, 80, "ESP32-S3\nmicrocontroller\n(Wi-Fi AP, firmware)", BLUE, size=11, bold=False)
    s.box(20, 20, 150, 40, "OV2640 2 MP camera", GREEN, size=10.5)
    s.box(20, 90, 150, 40, "Temple push button", GREEN, size=10.5)
    s.box(20, 160, 150, 40, "3.7 V 1000 mAh LiPo\n+ TP4056 USB-C charger", ORANGE, size=10)
    s.box(470, 20, 150, 40, "MAX98357 I2S amplifier", GREEN, size=10.5)
    s.box(470, 90, 150, 40, "Mini speaker", GREEN, size=10.5)
    s.box(470, 160, 150, 40, "Android phone\n(compute hub)", BLUE, size=10.5)
    s.line([(170, 40), (240, 85)], label="camera bus", lx=200, ly=50, size=9)
    s.line([(170, 110), (240, 110)], label="GPIO", lx=205, ly=100, size=9)
    s.line([(170, 180), (240, 140)], label="power", lx=200, ly=172, size=9)
    s.line([(400, 85), (470, 40)], label="I2S audio", lx=440, ly=50, size=9)
    s.line([(545, 60), (545, 90)])
    s.line([(400, 135), (470, 175)], label="Wi-Fi", lx=432, ly=168, size=9)
    s.line([(470, 185), (400, 145)], arrow=True)
    return s.render()


# ------------------------------------------------------------------ charts
CLASSES = ["background", "\u20b910", "\u20b920", "\u20b950", "\u20b9100", "\u20b9200", "\u20b9500"]
SPLITS = {
    "train": [1383, 1299, 1099, 1001, 3083, 722, 836],
    "val": [297, 279, 236, 215, 661, 155, 179],
    "test": [297, 279, 236, 215, 661, 155, 179],
}
RECALL = [93.27, 80.29, 86.86, 67.91, 85.33, 92.90, 86.03]


def _axes(s, x0, y0, x1, y1, ymax, step, fmt):
    s.add(f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="{y1}" stroke="{INK}"/>')
    s.add(f'<line x1="{x0}" y1="{y0}" x2="{x1}" y2="{y0}" stroke="{INK}"/>')
    v = 0
    while v <= ymax:
        y = y0 - (y0 - y1) * v / ymax
        s.add(f'<line x1="{x0 - 4}" y1="{y}" x2="{x1}" y2="{y}" stroke="#d9d9d9" stroke-width="0.6"/>')
        s.text(x0 - 8, y, fmt(v), 10, anchor="end")
        v += step


def class_counts():
    s = Svg(640, 260)
    x0, y0, x1, y1, ymax = 60, 220, 620, 20, 4500
    _axes(s, x0, y0, x1, y1, ymax, 500, lambda v: f"{v:,}")
    bw = (x1 - x0) / len(CLASSES)
    colors = {"train": "#2f5597", "val": "#70ad47", "test": "#ffc000"}
    for i, c in enumerate(CLASSES):
        base = y0
        total = 0
        for k in ("train", "val", "test"):
            v = SPLITS[k][i]
            h = (y0 - y1) * v / ymax
            s.add(f'<rect x="{x0 + i * bw + 14}" y="{base - h:.1f}" width="{bw - 28:.1f}" height="{h:.1f}" fill="{colors[k]}"/>')
            base -= h
            total += v
        s.text(x0 + i * bw + bw / 2, base - 9, f"{total:,}", 10, bold=True)
        s.text(x0 + i * bw + bw / 2, y0 + 14, c, 10.5)
    for i, k in enumerate(("train", "val", "test")):
        s.add(f'<rect x="{x0 + 330 + i * 95}" y="245" width="12" height="10" fill="{colors[k]}"/>')
        s.text(x0 + 347 + i * 95, 250, {"train": "Training", "val": "Validation", "test": "Test"}[k], 10.5, anchor="start")
    s.text(12, 120, "Images", 10.5)
    return s.render()


def recall_chart():
    s = Svg(640, 250)
    x0, y0, x1, y1, ymax = 55, 210, 620, 20, 100
    _axes(s, x0, y0, x1, y1, ymax, 20, lambda v: f"{v}%")
    bw = (x1 - x0) / len(CLASSES)
    for i, (c, r) in enumerate(zip(CLASSES, RECALL)):
        h = (y0 - y1) * r / ymax
        fill = "#70ad47" if r >= 90 else ("#c00000" if r < 75 else "#2f5597")
        s.add(f'<rect x="{x0 + i * bw + 16}" y="{y0 - h:.1f}" width="{bw - 32:.1f}" height="{h:.1f}" fill="{fill}"/>')
        s.text(x0 + i * bw + bw / 2, y0 - h + 22, f"{r:.1f}%", 10, bold=True, color="#ffffff")
        s.text(x0 + i * bw + bw / 2, y0 + 14, c, 10.5)
    yt = y0 - (y0 - y1) * 90 / ymax
    s.add(f'<line x1="{x0}" y1="{yt}" x2="{x1}" y2="{yt}" stroke="#c00000" stroke-width="1.4" stroke-dasharray="6,4"/>')
    s.text(x0 + 4, y1 - 6, "- - - target 90% recall", 10, anchor="start", color="#c00000")
    s.text(320, 240, "Green: meets target   Blue: below target   Red: below 75%", 10, italic=True)
    return s.render()


FIGURES = {
    "context": context_diagram,
    "architecture": architecture,
    "dfd": dfd_level1,
    "usecase": use_case,
    "flowchart": flowchart,
    "timeline": timeline,
    "pipeline": pipeline,
    "class_counts": class_counts,
    "augmentation": augmentation,
    "model": model_arch,
    "inverted_residual": inverted_residual,
    "recall": recall_chart,
    "quantisation": quantisation,
    "hardware": hardware_block,
}
