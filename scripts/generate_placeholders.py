#!/usr/bin/env python3
"""
scripts/generate_placeholders.py
Generates 10 dimension-accurate procedural placeholder images for the SportSync Final Report.
Saves PNGs to docs/final-report/latex/assets/placeholders/
"""

import os
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "docs", "final-report", "latex", "assets", "placeholders")
)

# Visual Tokens & Palette
BG_DARK = (11, 13, 23)           # #0B0D17
CARD_BG = (19, 23, 42)           # #13172A
CARD_BORDER = (45, 55, 85)       # #2D3755
ACCENT_INDIGO = (99, 102, 241)   # #6366F1
ACCENT_AMBER = (245, 158, 11)    # #F59E0B
ACCENT_CYAN = (6, 182, 212)      # #06B6D4
TEXT_WHITE = (248, 250, 252)     # #F8FAFC
TEXT_MUTED = (148, 163, 184)     # #94A3B8
TEXT_DIM = (100, 116, 139)       # #64748B
GRID_LINE = (20, 26, 46)         # #141A2E

FONT_REGULAR = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

def get_font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REGULAR
    if os.path.exists(path):
        try:
            return ImageFont.truetype(path, size)
        except Exception:
            pass
    return ImageFont.load_default()

def draw_dashed_rectangle(draw, bbox, color, dash_len=8, space_len=6, width=2):
    x0, y0, x1, y1 = bbox
    # Top
    x = x0
    while x < x1:
        draw.line([(x, y0), (min(x + dash_len, x1), y0)], fill=color, width=width)
        x += dash_len + space_len
    # Bottom
    x = x0
    while x < x1:
        draw.line([(x, y1), (min(x + dash_len, x1), y1)], fill=color, width=width)
        x += dash_len + space_len
    # Left
    y = y0
    while y < y1:
        draw.line([(x0, y), (x0, min(y + dash_len, y1))], fill=color, width=width)
        y += dash_len + space_len
    # Right
    y = y0
    while y < y1:
        draw.line([(x1, y), (x1, min(y + dash_len, y1))], fill=color, width=width)
        y += dash_len + space_len

def draw_grid(draw, width, height, step=40):
    for x in range(0, width, step):
        draw.line([(x, 0), (x, height)], fill=GRID_LINE, width=1)
    for y in range(0, height, step):
        draw.line([(0, y), (width, y)], fill=GRID_LINE, width=1)

def draw_corner_crosshairs(draw, x0, y0, x1, y1, arm=16, color=ACCENT_INDIGO):
    # Top-left
    draw.line([(x0, y0), (x0 + arm, y0)], fill=color, width=2)
    draw.line([(x0, y0), (x0, y0 + arm)], fill=color, width=2)
    # Top-right
    draw.line([(x1 - arm, y0), (x1, y0)], fill=color, width=2)
    draw.line([(x1, y0), (x1, y0 + arm)], fill=color, width=2)
    # Bottom-left
    draw.line([(x0, y1 - arm), (x0, y1)], fill=color, width=2)
    draw.line([(x0, y1), (x0 + arm, y1)], fill=color, width=2)
    # Bottom-right
    draw.line([(x1 - arm, y1), (x1, y1)], fill=color, width=2)
    draw.line([(x1, y1 - arm), (x1, y1)], fill=color, width=2)

def generate_desktop_placeholder(filename, title, subsystem, fields, dimensions="1440 × 900", aspect="16:10"):
    width, height = 1440, 900
    img = Image.new("RGB", (width, height), BG_DARK)
    draw = ImageDraw.Draw(img)

    draw_grid(draw, width, height, step=45)

    # Browser chrome / Top header bar
    draw.rectangle([(0, 0), (width, 48)], fill=(16, 20, 36))
    draw.line([(0, 48), (width, 48)], fill=CARD_BORDER, width=1)
    # Window controls
    draw.ellipse([(20, 18), (32, 30)], fill=(239, 68, 68))
    draw.ellipse([(40, 18), (52, 30)], fill=(245, 158, 11))
    draw.ellipse([(60, 18), (72, 30)], fill=(34, 197, 94))

    # Top url bar
    draw.rounded_rectangle([(100, 10), (width - 240, 38)], radius=6, fill=(24, 30, 52), outline=CARD_BORDER)
    url_font = get_font(13)
    draw.text((120, 16), f"https://sportsync.gndec.ac.in/portal/{subsystem.lower().replace(' ', '-')}", fill=TEXT_MUTED, font=url_font)

    # Resolution stamp in header
    res_font = get_font(12, bold=True)
    draw.rounded_rectangle([(width - 220, 10), (width - 30, 38)], radius=6, fill=(30, 38, 66), outline=ACCENT_INDIGO)
    draw.text((width - 205, 16), f"RESOLUTION: {dimensions}", fill=TEXT_WHITE, font=res_font)

    # Outer canvas framing dashed line
    draw_dashed_rectangle(draw, (30, 78, width - 30, height - 30), CARD_BORDER, dash_len=10, space_len=8, width=2)
    draw_corner_crosshairs(draw, 30, 78, width - 30, height - 30, arm=24, color=ACCENT_INDIGO)

    # Watermark Header: PLACEHOLDER ALERT BANNER
    banner_w, banner_h = 760, 44
    bx0 = (width - banner_w) // 2
    by0 = 100
    draw.rounded_rectangle([(bx0, by0), (bx0 + banner_w, by0 + banner_h)], radius=8, fill=(35, 25, 15), outline=ACCENT_AMBER, width=2)
    alert_font = get_font(15, bold=True)
    alert_text = "[ PLACEHOLDER: Pending Production Screenshot ]"
    draw.text((bx0 + 170, by0 + 12), alert_text, fill=ACCENT_AMBER, font=alert_font)

    # Center Technical Architecture Card
    card_w, card_h = 1060, 600
    cx0 = (width - card_w) // 2
    cy0 = 175
    draw.rounded_rectangle([(cx0, cy0), (cx0 + card_w, cy0 + card_h)], radius=16, fill=CARD_BG, outline=CARD_BORDER, width=2)

    # Subsystem Badge
    sub_font = get_font(14, bold=True)
    draw.rounded_rectangle([(cx0 + 40, cy0 + 35), (cx0 + 420, cy0 + 72)], radius=6, fill=(30, 38, 70), outline=ACCENT_INDIGO)
    draw.text((cx0 + 55, cy0 + 44), f"SUBSYSTEM: {subsystem.upper()}", fill=ACCENT_CYAN, font=sub_font)

    # Aspect Ratio Badge
    draw.rounded_rectangle([(cx0 + card_w - 240, cy0 + 35), (cx0 + card_w - 40, cy0 + 72)], radius=6, fill=(24, 30, 52), outline=CARD_BORDER)
    draw.text((cx0 + card_w - 220, cy0 + 44), f"ASPECT: {aspect} ({dimensions})", fill=TEXT_MUTED, font=sub_font)

    # Screen Title
    title_font = get_font(28, bold=True)
    draw.text((cx0 + 40, cy0 + 95), title, fill=TEXT_WHITE, font=title_font)
    draw.line([(cx0 + 40, cy0 + 145), (cx0 + card_w - 40, cy0 + 145)], fill=CARD_BORDER, width=1)

    # Expected Data & UI Structure
    sec_font = get_font(16, bold=True)
    draw.text((cx0 + 40, cy0 + 165), "EXPECTED INTERFACE SPECIFICATION & DATA WIREFRAME:", fill=ACCENT_INDIGO, font=sec_font)

    field_font = get_font(15)
    bullet_font = get_font(15, bold=True)
    y_pos = cy0 + 205
    for i, item in enumerate(fields, start=1):
        draw.ellipse([(cx0 + 45, y_pos + 6), (cx0 + 53, y_pos + 14)], fill=ACCENT_CYAN)
        draw.text((cx0 + 65, y_pos), item, fill=TEXT_MUTED, font=field_font)
        y_pos += 42

    # Bottom Technical Metadata Ledger
    meta_box_y = cy0 + card_h - 130
    draw.rounded_rectangle([(cx0 + 40, meta_box_y), (cx0 + card_w - 40, cy0 + card_h - 30)], radius=8, fill=(15, 18, 32), outline=CARD_BORDER)
    meta_title_font = get_font(13, bold=True)
    meta_val_font = get_font(13)

    draw.text((cx0 + 60, meta_box_y + 16), "GNDEC COMPLIANCE:", fill=TEXT_WHITE, font=meta_title_font)
    draw.text((cx0 + 200, meta_box_y + 16), "Physical Education & Sports Dept Policy | B.Tech Minor Project 2026", fill=TEXT_MUTED, font=meta_val_font)

    draw.text((cx0 + 60, meta_box_y + 44), "VERIFICATION STATE:", fill=TEXT_WHITE, font=meta_title_font)
    draw.text((cx0 + 200, meta_box_y + 44), "Layout & Viewport Dimensions Pre-allocated. Swap ready for Production UI Build.", fill=ACCENT_CYAN, font=meta_val_font)

    draw.text((cx0 + 60, meta_box_y + 72), "CONTAINER RULE:", fill=TEXT_WHITE, font=meta_title_font)
    draw.text((cx0 + 200, meta_box_y + 72), "\\includegraphics[width=0.92\\textwidth,keepaspectratio]{...} guarantees zero page-overflow.", fill=TEXT_DIM, font=meta_val_font)

    output_path = os.path.join(OUTPUT_DIR, filename)
    img.save(output_path, "PNG")
    print(f"Generated: {output_path} ({width}x{height})")

def generate_mobile_placeholder(filename, title, subsystem, fields, dimensions="390 × 844", aspect="9:19.5"):
    width, height = 390, 844
    img = Image.new("RGB", (width, height), BG_DARK)
    draw = ImageDraw.Draw(img)

    draw_grid(draw, width, height, step=30)

    # Mobile frame outer border
    draw.rounded_rectangle([(8, 8), (width - 8, height - 8)], radius=36, outline=CARD_BORDER, width=3)
    # Notch / Dynamic Island
    draw.rounded_rectangle([(width // 2 - 60, 16), (width // 2 + 60, 42)], radius=13, fill=(20, 24, 40))

    # Top Status bar text
    status_font = get_font(12, bold=True)
    draw.text((32, 22), "09:41", fill=TEXT_WHITE, font=status_font)
    draw.text((width - 65, 22), "5G  100%", fill=TEXT_MUTED, font=status_font)

    # Banner Watermark
    by0 = 60
    draw.rounded_rectangle([(16, by0), (width - 16, by0 + 38)], radius=6, fill=(35, 25, 15), outline=ACCENT_AMBER)
    alert_font = get_font(10, bold=True)
    draw.text((22, by0 + 12), "[ PLACEHOLDER: Pending Production Screenshot ]", fill=ACCENT_AMBER, font=alert_font)

    # Header Card
    cy0 = 112
    draw.rounded_rectangle([(24, cy0), (width - 24, cy0 + 90)], radius=12, fill=CARD_BG, outline=CARD_BORDER)
    sub_font = get_font(10, bold=True)
    draw.text((38, cy0 + 14), f"SUBSYSTEM: {subsystem.upper()}", fill=ACCENT_CYAN, font=sub_font)
    title_font = get_font(16, bold=True)
    draw.text((38, cy0 + 34), title, fill=TEXT_WHITE, font=title_font)
    dim_font = get_font(11)
    draw.text((38, cy0 + 64), f"Viewport: {dimensions} ({aspect})", fill=TEXT_MUTED, font=dim_font)

    # Central Viewfinder / Reticle Frame
    vy0 = 220
    vw = width - 48
    vh = 280
    draw.rectangle([(24, vy0), (24 + vw, vy0 + vh)], fill=(15, 18, 30), outline=CARD_BORDER)
    draw_dashed_rectangle(draw, (36, vy0 + 12, 24 + vw - 12, vy0 + vh - 12), ACCENT_INDIGO, dash_len=8, space_len=6, width=2)
    draw_corner_crosshairs(draw, 36, vy0 + 12, 24 + vw - 12, vy0 + vh - 12, arm=20, color=ACCENT_CYAN)

    # Reticle Center Graphic
    cx = width // 2
    cy = vy0 + vh // 2
    draw.ellipse([(cx - 30, cy - 30), (cx + 30, cy + 30)], outline=ACCENT_CYAN, width=2)
    draw.line([(cx - 45, cy), (cx + 45, cy)], fill=ACCENT_CYAN, width=1)
    draw.line([(cx, cy - 45), (cx, cy + 45)], fill=ACCENT_CYAN, width=1)

    scan_font = get_font(12, bold=True)
    draw.text((cx - 85, cy + 50), "ALIGN EVENT QR CODE HERE", fill=TEXT_WHITE, font=scan_font)

    # Expected Specification
    fy0 = 520
    draw.rounded_rectangle([(24, fy0), (width - 24, fy0 + 250)], radius=12, fill=CARD_BG, outline=CARD_BORDER)
    draw.text((36, fy0 + 16), "MOBILE CHECK-IN INVARIANTS:", fill=ACCENT_INDIGO, font=get_font(12, bold=True))

    field_font = get_font(11)
    y_pos = fy0 + 44
    for item in fields:
        draw.ellipse([(36, y_pos + 4), (42, y_pos + 10)], fill=ACCENT_CYAN)
        draw.text((50, y_pos), item, fill=TEXT_MUTED, font=field_font)
        y_pos += 34

    # Bottom Home indicator
    draw.rounded_rectangle([(width // 2 - 60, height - 20), (width // 2 + 60, height - 15)], radius=3, fill=(100, 116, 139))

    output_path = os.path.join(OUTPUT_DIR, filename)
    img.save(output_path, "PNG")
    print(f"Generated: {output_path} ({width}x{height})")

def generate_certificate_placeholder(filename, title, subsystem, fields, dimensions="1200 × 850", aspect="Landscape"):
    width, height = 1200, 850
    img = Image.new("RGB", (width, height), (15, 17, 28))
    draw = ImageDraw.Draw(img)

    # Formal Certificate Outer & Inner Ornate Borders
    draw.rectangle([(20, 20), (width - 20, height - 20)], outline=(180, 140, 50), width=4)
    draw.rectangle([(32, 32), (width - 32, height - 32)], outline=(70, 55, 25), width=2)
    draw_dashed_rectangle(draw, (44, 44, width - 44, height - 44), (120, 95, 40), dash_len=8, space_len=6, width=1)
    draw_corner_crosshairs(draw, 44, 44, width - 44, height - 44, arm=30, color=(245, 158, 11))

    # Top Alert Badge
    draw.rounded_rectangle([(width // 2 - 320, 60), (width // 2 + 320, 100)], radius=6, fill=(35, 25, 15), outline=ACCENT_AMBER)
    draw.text((width // 2 - 250, 71), "[ PLACEHOLDER: Pending Production Screenshot ]", fill=ACCENT_AMBER, font=get_font(14, bold=True))

    # Institution Name & Heading
    inst_font = get_font(22, bold=True)
    draw.text((width // 2 - 340, 125), "GURU NANAK DEV ENGINEERING COLLEGE", fill=(245, 200, 100), font=inst_font)
    sub_inst_font = get_font(15)
    draw.text((width // 2 - 220, 160), "Department of Physical Education & Sports — Ludhiana", fill=TEXT_MUTED, font=sub_inst_font)

    # Certificate Title
    cert_title_font = get_font(32, bold=True)
    draw.text((width // 2 - 260, 205), "CERTIFICATE OF MERIT", fill=TEXT_WHITE, font=cert_title_font)
    draw.line([(width // 2 - 280, 255), (width // 2 + 280, 255)], fill=(180, 140, 50), width=2)

    # Center Information Card
    card_w, card_h = 920, 390
    cx0 = (width - card_w) // 2
    cy0 = 280
    draw.rounded_rectangle([(cx0, cy0), (cx0 + card_w, cy0 + card_h)], radius=12, fill=CARD_BG, outline=CARD_BORDER)

    draw.text((cx0 + 40, cy0 + 25), f"SUBSYSTEM: {subsystem.upper()} | ASPECT: {aspect} ({dimensions})", fill=ACCENT_CYAN, font=get_font(13, bold=True))
    draw.text((cx0 + 40, cy0 + 55), "DYNAMIC CERTIFICATE RENDERING ENGINE FIELDS:", fill=ACCENT_INDIGO, font=get_font(15, bold=True))

    field_font = get_font(15)
    y_pos = cy0 + 95
    for item in fields:
        draw.ellipse([(cx0 + 45, y_pos + 6), (cx0 + 53, y_pos + 14)], fill=(245, 158, 11))
        draw.text((cx0 + 65, y_pos), item, fill=TEXT_MUTED, font=field_font)
        y_pos += 42

    # Seal Placeholder (Left)
    sx0 = 100
    sy0 = height - 150
    draw.ellipse([(sx0, sy0), (sx0 + 90, sy0 + 90)], outline=(180, 140, 50), width=2)
    draw.text((sx0 + 16, sy0 + 38), "GNDEC SEAL", fill=(180, 140, 50), font=get_font(10, bold=True))

    # Signature Block (Right)
    sig_x0 = width - 340
    draw.line([(sig_x0, sy0 + 50), (sig_x0 + 240, sy0 + 50)], fill=CARD_BORDER, width=2)
    draw.text((sig_x0 + 40, sy0 + 58), "MS. GUNJAN (Sports In-Charge)", fill=TEXT_WHITE, font=get_font(12, bold=True))
    draw.text((sig_x0 + 30, sy0 + 78), "Authorized Institutional Signatory", fill=TEXT_MUTED, font=get_font(11))

    output_path = os.path.join(OUTPUT_DIR, filename)
    img.save(output_path, "PNG")
    print(f"Generated: {output_path} ({width}x{height})")

def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print(f"Target Output Directory: {OUTPUT_DIR}")

    # 1. Student Dashboard Placeholder (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_01_student_dashboard.png",
        title="Student Athletic Dashboard & Participation History",
        subsystem="Athlete Portal / Multi-Year Athletic Summary",
        fields=[
            "Header metric cards: Total Tournaments, Active Registrations, Verified Certificates, Total Merit Points.",
            "Historical participation ledger filtered by Academic Session (1st Year to 4th Year) and Event Classification.",
            "Live status badges: Registered (Pending On-Field QR), Present (Verified), Absent (Proxy Rejected).",
            "Direct action buttons: 'Launch Camera Check-In Scanner', 'View Merit Certificates', and 'Download Athletic Bio'."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 2. Event Explorer Placeholder (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_02_event_explorer.png",
        title="Event Discovery & Registration Portal",
        subsystem="Tournament Explorer / Category Filter",
        fields=[
            "Hierarchical multi-tier tabs: Intra-College Leagues, PTU Inter-College Trials, State/National University Meets.",
            "Interactive filter matrix: Sport Category (Cricket, Football, Basketball, Athletics), Gender Classification.",
            "Event detail modal with registration deadline countdown, venue location, equipment regulations, and point weightage.",
            "Individual student entry trigger vs Team Captain registration mode with capacity limit indicators."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 3. Team Roster Builder Placeholder (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_03_team_roster_builder.png",
        title="Team Captain Recruitment & Roster Drafting Console",
        subsystem="Team Registration / Squad Builder",
        fields=[
            "Team metadata editor: Official Squad Name, Branch Affiliation, Designated Vice-Captain, and Contact Handle.",
            "Real-time athlete recruitment search via URN / CRN with automatic eligibility and academic year validation.",
            "Dynamic roster matrix showing statutory verification status (Aadhaar, DMC) for each drafted member.",
            "Captain declaration checkbox and cryptographic submission trigger generating parent-child registration relations."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 4. Venue Projector QR Display (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_04_venue_projector_qr.png",
        title="High-Contrast Real-Time Venue QR Display",
        subsystem="On-Field Projection Display / Venue Check-In",
        fields=[
            "Full-screen high-contrast dynamic QR token display refreshed on an automated 15 to 30 second cryptographic cycle.",
            "Current active session epoch, event title, host ground coordinates, and active attendance window countdown ring.",
            "Anti-proxy security notice: 'Warning: Screenshot sharing prohibited. Scans after expiration are rejected by server.'",
            "Live attendance tally ticker showing verified student check-ins processed in real time."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 5. Mobile QR Scanner (390x844)
    generate_mobile_placeholder(
        filename="placeholder_screen_05_mobile_qr_scanner.png",
        title="Athlete Mobile Camera Optical Check-In",
        subsystem="Athlete Mobile PWA / Optical Check-In",
        fields=[
            "Real-time camera feed viewfinder with hardware-accelerated target reticle and flashlight toggle.",
            "On-device payload decoder extracting encrypted event ID, session epoch, and signature token.",
            "Instant attendance verification response toast (< 120ms server round-trip latency).",
            "Geo-fencing proximity status indicator and network connectivity resilient offline buffer."
        ],
        dimensions="390 × 844",
        aspect="9:19.5"
    )

    # 6. Official PDF Certificate (1200x850)
    generate_certificate_placeholder(
        filename="placeholder_screen_06_official_pdf_certificate.png",
        title="Verifiable Official Participation & Merit Certificate",
        subsystem="Automated Certificate Issuance / PDF Generation",
        fields=[
            "High-resolution institutional border with GNDEC emblem watermark and formal academic citation.",
            "Dynamic athlete variables: Full Name, University Roll Number (URN), Department, Branch, Academic Year.",
            "Event metadata: Tournament Level (International, National, State, Institute), Position Achieved, Awarded Merit Points.",
            "Cryptographic verification QR code embedding document SHA-256 hash and Sports In-Charge digital signature."
        ],
        dimensions="1200 × 850",
        aspect="Landscape"
    )

    # 7. Admin Master Marks Table (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_07_admin_master_marks_table.png",
        title="Sports In-Charge Master Marks Allocation Table",
        subsystem="Administrative Console / Merit Marks Audit",
        fields=[
            "Master student ledger with real-time multi-dimensional search (URN, CRN, Branch, Sport, Tournament Level).",
            "Official GNDEC merit points calculation engine: 1st (60/55/50/45), 2nd (58/53/48/43), 3rd (56/51/46/41), Participation.",
            "Administrative mark override workflow with mandatory audit trail log and reason capture.",
            "One-click 'Export Official PTU / Institutional Excel Ledger' dispatching streaming ExcelJS pipeline."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 8. Excel Export Workbook (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_08_excel_export_workbook.png",
        title="Generated Master Sports Participation Excel Workbook",
        subsystem="ExcelJS Export Pipeline / Spreadsheet Report",
        fields=[
            "Multi-tab workbook architecture: 'Executive Summary', 'Department Rosters (CSE, IT, ME, CE)', 'Merit Point Matrix'.",
            "GNDEC institutional header styling, bold column taxonomy, cell borders, and freeze-pane layout for audit review.",
            "Automated Excel formula fields: Cumulative Attendance, Total Sports Grade Points, Accreditation Eligibility Flag.",
            "Compliant with GNDEC Sports Department annual reporting guidelines and PTU university submission standards."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 9. Statutory AIU Vault (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_09_statutory_aiu_vault.png",
        title="Statutory AIU Document Verification Vault",
        subsystem="Eligibility Compliance / Document Repository",
        fields=[
            "Athletic compliance document reviewer: 10th & 12th Marksheets, Last Available DMC, Government Aadhaar Card.",
            "Split-screen modal viewer: Athlete high-resolution document preview alongside official AIU eligibility rules.",
            "Tri-state verification selector: 'Verified', 'Pending Clarification', 'Rejected' with structured reason picker.",
            "Cryptographic audit history recording timestamp, verifying faculty ID, and previous approval status transitions."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    # 10. Freshman Provisional Desk (1440x900)
    generate_desktop_placeholder(
        filename="placeholder_screen_10_freshman_provisional_desk.png",
        title="Faculty Freshman Provisional Credential Manager",
        subsystem="Department Administrator / Student Provisioning",
        fields=[
            "Fast-track freshman registration console for newly admitted students lacking official URN, CRN, or college email.",
            "Automated synthetic email handle (`gndec.ac.in`) and high-entropy password generator preview.",
            "Provisional countdown monitor enforcing the 3-month statutory expiration window (`provisional_expires_at`).",
            "Transition wizard to bind permanent University Roll Numbers and college credentials upon official PTU release."
        ],
        dimensions="1440 × 900",
        aspect="16:10"
    )

    print("All 10 placeholder assets successfully generated.")

if __name__ == "__main__":
    main()
