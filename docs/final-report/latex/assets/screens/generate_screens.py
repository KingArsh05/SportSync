#!/usr/bin/env python3
"""
generate_screens.py
Renders 12 high-fidelity UI mockups for the SportSync Midterm Report.
Saves PNGs to docs/midterm-report/latex/assets/screens/
"""

import os
from PIL import Image, ImageDraw, ImageFont

OUTPUT_DIR = os.path.dirname(os.path.abspath(__file__))

# Color Palette matching SportSync Tailwind v4 theme
BG_DARK = (10, 11, 20)          # #0A0B14
CARD_BG = (19, 22, 43)          # #13162B
CARD_BORDER = (37, 40, 64)      # #252840
PRIMARY = (99, 102, 241)        # #6366F1
PRIMARY_HOVER = (79, 70, 229)   # #4F46E5
CYAN = (6, 182, 212)            # #06B6D4
SUCCESS = (34, 197, 94)         # #22C55E
WARNING = (245, 158, 11)        # #F59E0B
DANGER = (239, 68, 68)          # #EF4444
TEXT_MAIN = (243, 244, 246)     # #F3F4F6
TEXT_MUTED = (156, 163, 175)    # #9CA3AF
INPUT_BG = (15, 17, 32)         # #0F1120
HEADER_BG = (15, 17, 30)        # #0F111E

# Fonts
FONT_REGULAR = "/System/Library/Fonts/Supplemental/Arial.ttf"
FONT_BOLD = "/Library/Fonts/Arial Bold.ttf"
if not os.path.exists(FONT_BOLD):
    FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
if not os.path.exists(FONT_BOLD):
    FONT_BOLD = FONT_REGULAR

def get_font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REGULAR
    try:
        return ImageFont.truetype(path, size)
    except:
        return ImageFont.load_default()

def draw_browser_chrome(draw, width, url_path):
    # Top bar
    draw.rectangle([(0, 0), (width, 42)], fill=HEADER_BG)
    draw.line([(0, 42), (width, 42)], fill=CARD_BORDER, width=1)
    
    # macOS window controls
    draw.ellipse([(14, 15), (26, 27)], fill=(239, 68, 68))
    draw.ellipse([(34, 15), (46, 27)], fill=(245, 158, 11))
    draw.ellipse([(54, 15), (66, 27)], fill=(34, 197, 94))
    
    # URL address bar
    bar_w = min(560, width - 200)
    bar_x = (width - bar_w) // 2
    draw.rounded_rectangle([(bar_x, 8), (bar_x + bar_w, 34)], radius=6, fill=BG_DARK, outline=CARD_BORDER)
    
    f_url = get_font(13)
    full_url = f"https://sportsync.gndec.ac.in{url_path}"
    draw.text((bar_x + 16, 12), full_url, fill=TEXT_MUTED, font=f_url)

def draw_sidebar(draw, height, active_tab="Dashboard"):
    side_w = 240
    draw.rectangle([(0, 43), (side_w, height)], fill=CARD_BG)
    draw.line([(side_w, 43), (side_w, height)], fill=CARD_BORDER, width=1)
    
    # Logo
    f_logo = get_font(18, bold=True)
    draw.text((24, 68), "SportSync", fill=TEXT_MAIN, font=f_logo)
    draw.text((116, 68), "GNDEC", fill=CYAN, font=f_logo)
    
    f_sub = get_font(11)
    draw.text((24, 92), "Sports Department Portal", fill=TEXT_MUTED, font=f_sub)
    draw.line([(24, 115), (side_w - 24, 115)], fill=CARD_BORDER, width=1)
    
    items = [
        ("Dashboard", 135),
        ("Tournament Explorer", 180),
        ("My Registrations", 225),
        ("Certificate Vault", 270),
        ("Government Profile", 315),
        ("Administrative Desk", 360),
    ]
    
    f_item = get_font(14)
    for name, y in items:
        if name == active_tab:
            draw.rounded_rectangle([(16, y - 6), (side_w - 16, y + 26)], radius=6, fill=PRIMARY)
            draw.text((32, y), name, fill=(255, 255, 255), font=f_item)
        else:
            draw.text((32, y), name, fill=TEXT_MUTED, font=f_item)
            
    # User Profile Pill at bottom
    draw.line([(24, height - 70), (side_w - 24, height - 70)], fill=CARD_BORDER, width=1)
    f_u = get_font(13, bold=True)
    f_r = get_font(11)
    draw.text((24, height - 55), "Balkrishan Singh", fill=TEXT_MAIN, font=f_u)
    draw.text((24, height - 38), "URN: 2302492 (B.Tech CSE)", fill=TEXT_MUTED, font=f_r)

# 1. screen_01_login.png
def make_login():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/login")
    
    # Center login card
    cw, ch = 480, 520
    cx, cy = (1440 - cw) // 2, (900 - ch) // 2 + 10
    d.rounded_rectangle([(cx, cy), (cx + cw, cy + ch)], radius=12, fill=CARD_BG, outline=CARD_BORDER, width=1)
    
    # Brand
    d.text((cx + 140, cy + 35), "SportSync", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((cx + 270, cy + 35), "Portal", fill=CYAN, font=get_font(26, bold=True))
    d.text((cx + 90, cy + 72), "Guru Nanak Dev Engineering College", fill=TEXT_MUTED, font=get_font(14))
    
    # Form fields
    d.text((cx + 40, cy + 120), "Institutional / Registered Email", fill=TEXT_MAIN, font=get_font(13, bold=True))
    d.rounded_rectangle([(cx + 40, cy + 145), (cx + cw - 40, cy + 188)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
    d.text((cx + 55, cy + 158), "balkrishan.2315036@gndec.ac.in", fill=TEXT_MAIN, font=get_font(14))
    
    d.text((cx + 40, cy + 210), "Password", fill=TEXT_MAIN, font=get_font(13, bold=True))
    d.rounded_rectangle([(cx + 40, cy + 235), (cx + cw - 40, cy + 278)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
    d.text((cx + 55, cy + 250), "••••••••••••••••", fill=TEXT_MUTED, font=get_font(16))
    
    # Remember & Forgot password
    d.rectangle([(cx + 40, cy + 300), (cx + 54, cy + 314)], outline=CARD_BORDER, fill=PRIMARY)
    d.text((cx + 62, cy + 300), "Remember this device for 30 days", fill=TEXT_MUTED, font=get_font(12))
    d.text((cx + cw - 145, cy + 300), "Forgot password?", fill=CYAN, font=get_font(12))
    
    # Sign In Button
    d.rounded_rectangle([(cx + 40, cy + 345), (cx + cw - 40, cy + 395)], radius=6, fill=PRIMARY)
    d.text((cx + 195, cy + 360), "Sign In to Portal", fill=(255, 255, 255), font=get_font(15, bold=True))
    
    # OTP helper line
    d.line([(cx + 40, cy + 425), (cx + cw - 40, cy + 425)], fill=CARD_BORDER, width=1)
    d.text((cx + 90, cy + 445), "Don't have an account? Register with OTP", fill=CYAN, font=get_font(13))
    d.text((cx + 115, cy + 472), "First-year provisional sign-in enabled", fill=TEXT_MUTED, font=get_font(12))
    
    img.save(os.path.join(OUTPUT_DIR, "screen_01_login.png"))

# 2. screen_02_register_otp.png
def make_register_otp():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/register/verify-otp")
    
    cw, ch = 520, 560
    cx, cy = (1440 - cw) // 2, (900 - ch) // 2 + 10
    d.rounded_rectangle([(cx, cy), (cx + cw, cy + ch)], radius=12, fill=CARD_BG, outline=CARD_BORDER, width=1)
    
    # Stepper indicator
    step_y = cy + 35
    d.ellipse([(cx + 100, step_y), (cx + 128, step_y + 28)], fill=SUCCESS)
    d.text((cx + 110, step_y + 6), "1", fill=(255,255,255), font=get_font(13, bold=True))
    d.line([(cx + 135, step_y + 14), (cx + 245, step_y + 14)], fill=PRIMARY, width=2)
    
    d.ellipse([(cx + 250, step_y), (cx + 278, step_y + 28)], fill=PRIMARY)
    d.text((cx + 260, step_y + 6), "2", fill=(255,255,255), font=get_font(13, bold=True))
    d.line([(cx + 285, step_y + 14), (cx + 395, step_y + 14)], fill=CARD_BORDER, width=2)
    
    d.ellipse([(cx + 400, step_y), (cx + 428, step_y + 28)], fill=CARD_BORDER)
    d.text((cx + 410, step_y + 6), "3", fill=TEXT_MUTED, font=get_font(13, bold=True))
    
    # Heading
    d.text((cx + 150, cy + 90), "Verify Your Email", fill=TEXT_MAIN, font=get_font(22, bold=True))
    d.text((cx + 80, cy + 125), "A 6-digit numeric OTP was sent via Gmail SMTP to:", fill=TEXT_MUTED, font=get_font(13))
    d.text((cx + 130, cy + 148), "nishtha.2315172@gndec.ac.in", fill=CYAN, font=get_font(14, bold=True))
    
    # 6 digit OTP boxes
    box_w, box_h = 52, 60
    start_x = cx + 70
    otp_chars = ["4", "8", "1", "9", "2", "7"]
    for i in range(6):
        bx = start_x + i * 65
        d.rounded_rectangle([(bx, cy + 200), (bx + box_w, cy + 200 + box_h)], radius=8, fill=INPUT_BG, outline=PRIMARY if i == 5 else CARD_BORDER, width=2 if i == 5 else 1)
        d.text((bx + 18, cy + 215), otp_chars[i], fill=TEXT_MAIN, font=get_font(24, bold=True))
        
    # TTL Countdown pill
    d.rounded_rectangle([(cx + 175, cy + 290), (cx + 345, cy + 322)], radius=16, fill=(245, 158, 11, 40), outline=WARNING)
    d.text((cx + 195, cy + 298), "Expires in 04:38 min", fill=WARNING, font=get_font(13, bold=True))
    
    # Action button
    d.rounded_rectangle([(cx + 50, cy + 360), (cx + cw - 50, cy + 410)], radius=6, fill=PRIMARY)
    d.text((cx + 180, cy + 375), "Confirm & Activate Account", fill=(255, 255, 255), font=get_font(15, bold=True))
    
    d.text((cx + 120, cy + 440), "Didn't receive email? Check spam or", fill=TEXT_MUTED, font=get_font(13))
    d.text((cx + 345, cy + 440), "Resend Code", fill=CYAN, font=get_font(13, bold=True))
    d.text((cx + 110, cy + 485), "Maximum 3 attempts permitted before lockout.", fill=DANGER, font=get_font(12))
    
    img.save(os.path.join(OUTPUT_DIR, "screen_02_register_otp.png"))

# 3. screen_03_student_dashboard.png
def make_student_dashboard():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/dashboard")
    draw_sidebar(d, 900, "Dashboard")
    
    content_x = 280
    d.text((content_x, 70), "Student Athletic Overview", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Consolidated participation history across intra- and inter-college sporting events", fill=TEXT_MUTED, font=get_font(14))
    
    # 4 Stat Cards
    stats = [
        ("Total Tournaments", "7", "Intra + Inter College", PRIMARY),
        ("Intra-College Events", "5", "Departmental Leagues", CYAN),
        ("Inter-College (PTU)", "2", "University Team Rep", SUCCESS),
        ("Sports Merit Marks", "142", "Calculated GNDEC Credits", WARNING),
    ]
    card_w = 260
    for i, (title, val, sub, col) in enumerate(stats):
        x = content_x + i * 280
        d.rounded_rectangle([(x, 140), (x + card_w, 245)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
        d.rectangle([(x + 20, 160), (x + 24, 195)], fill=col)
        d.text((x + 35, 155), title, fill=TEXT_MUTED, font=get_font(13))
        d.text((x + 35, 175), val, fill=TEXT_MAIN, font=get_font(28, bold=True))
        d.text((x + 35, 215), sub, fill=col, font=get_font(11))
        
    # Two Columns Below: Recent Participations & Upcoming Schedule
    # Left: Recent Table
    d.rounded_rectangle([(content_x, 275), (content_x + 680, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 24, 300), "Verified Athletic Participation Ledger", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((content_x + 24, 326), "Authenticated attendance recorded via on-field time-window QR scans", fill=TEXT_MUTED, font=get_font(12))
    
    # Table header
    d.rectangle([(content_x + 20, 355), (content_x + 660, 385)], fill=INPUT_BG)
    d.text((content_x + 30, 362), "Event Title", fill=TEXT_MUTED, font=get_font(12, bold=True))
    d.text((content_x + 260, 362), "Level", fill=TEXT_MUTED, font=get_font(12, bold=True))
    d.text((content_x + 390, 362), "Attendance", fill=TEXT_MUTED, font=get_font(12, bold=True))
    d.text((content_x + 510, 362), "Result / Marks", fill=TEXT_MUTED, font=get_font(12, bold=True))
    
    rows = [
        ("Annual Athletics Meet: 100m Sprint", "Institute", "Present (QR)", "1st Place (45 M)"),
        ("PTU Inter-College Basketball", "State/PTU", "Present (QR)", "2nd Place (48 M)"),
        ("Inter-Branch Football League", "Institute", "Present (QR)", "Participation (15 M)"),
        ("North-Zone AIU Trials: Cross Country", "National", "Present (QR)", "3rd Place (51 M)"),
        ("Departmental Badminton Doubles", "Institute", "Present (QR)", "Quarter-Finalist"),
        ("GNDEC Inter-Year Volleyball Meet", "Institute", "Present (QR)", "Runner-up (43 M)"),
    ]
    for idx, (title, lvl, att, res) in enumerate(rows):
        ry = 395 + idx * 68
        d.line([(content_x + 20, ry), (content_x + 660, ry)], fill=CARD_BORDER, width=1)
        d.text((content_x + 30, ry + 12), title, fill=TEXT_MAIN, font=get_font(13, bold=True))
        d.text((content_x + 30, ry + 32), "Ground: Sports Complex Oval", fill=TEXT_MUTED, font=get_font(11))
        d.text((content_x + 260, ry + 20), lvl, fill=CYAN, font=get_font(12))
        
        # Pill for present
        d.rounded_rectangle([(content_x + 385, ry + 16), (content_x + 480, ry + 40)], radius=12, fill=(34, 197, 94, 30), outline=SUCCESS)
        d.text((content_x + 395, ry + 21), "Present", fill=SUCCESS, font=get_font(11, bold=True))
        
        d.text((content_x + 510, ry + 20), res, fill=WARNING if "M)" in res else TEXT_MUTED, font=get_font(12, bold=True))
        
    # Right: Upcoming Tournaments Box
    rx = content_x + 710
    d.rounded_rectangle([(rx, 275), (rx + 410, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 24, 300), "Active & Upcoming Meets", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((rx + 24, 326), "Physical QR registration active at venue", fill=TEXT_MUTED, font=get_font(12))
    
    events = [
        ("GNDEC Athletics Meet 2026", "200m Sprint Heats", "Active Window", SUCCESS),
        ("Inter-Department Cricket Cup", "Quarter Final: CSE vs ME", "Tomorrow 09:00", CYAN),
        ("PTU University Trials 2026", "Weightlifting & Powerlifting", "20 Oct 2026", WARNING),
        ("Table Tennis Singles Championship", "Indoor Gymnasium Court 2", "24 Oct 2026", TEXT_MUTED),
    ]
    for idx, (title, sub, time_str, col) in enumerate(events):
        ey = 360 + idx * 115
        d.rounded_rectangle([(rx + 20, ey), (rx + 390, ey + 95)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((rx + 35, ey + 15), title, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((rx + 35, ey + 38), sub, fill=TEXT_MUTED, font=get_font(12))
        d.text((rx + 35, ey + 62), time_str, fill=col, font=get_font(12, bold=True))
        
        # QR button
        d.rounded_rectangle([(rx + 270, ey + 52), (rx + 375, ey + 82)], radius=6, fill=PRIMARY)
        d.text((rx + 288, ey + 60), "Check In", fill=(255, 255, 255), font=get_font(11, bold=True))
        
    img.save(os.path.join(OUTPUT_DIR, "screen_03_student_dashboard.png"))

# 4. screen_04_event_explorer.png
def make_event_explorer():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/events")
    draw_sidebar(d, 900, "Tournament Explorer")
    
    content_x = 280
    d.text((content_x, 70), "Tournament Catalogue & Schedule", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Browse, filter, and register for collegiate sports events at Guru Nanak Dev Engineering College", fill=TEXT_MUTED, font=get_font(14))
    
    # Filter Bar
    d.rounded_rectangle([(content_x, 135), (content_x + 1120, 195)], radius=8, fill=CARD_BG, outline=CARD_BORDER)
    filters = [
        ("Level: All Categories", content_x + 20),
        ("Discipline: All Sports", content_x + 230),
        ("Type: Solo & Squads", content_x + 440),
        ("Gender: Male / Female", content_x + 650),
    ]
    for lbl, fx in filters:
        d.rounded_rectangle([(fx, 147), (fx + 190, 183)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((fx + 15, 157), lbl, fill=TEXT_MUTED, font=get_font(12))
        
    d.rounded_rectangle([(content_x + 970, 147), (content_x + 1100, 183)], radius=6, fill=PRIMARY)
    d.text((content_x + 1000, 157), "Filter Meets", fill=(255, 255, 255), font=get_font(13, bold=True))
    
    # 6 Event Cards in 3x2 grid
    cards = [
        ("Annual Athletics Meet: 100m Heats", "Track & Field", "Institute Level", "Active QR Window", "Sports Oval Track", SUCCESS),
        ("Inter-Branch Basketball League", "Basketball (5v5)", "Institute Level", "Registration Open", "Outdoor Court 1", CYAN),
        ("PTU Inter-College Football Trials", "Football (11v11)", "State / University", "Trials Tomorrow", "Football Ground", WARNING),
        ("GNDEC Inter-Department Cricket", "Cricket (T20)", "Institute Level", "Captain Assigned", "Main Pavilion", CYAN),
        ("North-Zone Badminton Championship", "Badminton Doubles", "National Level", "Verification Reqd", "Indoor Hall", WARNING),
        ("All-India University Cross-Country", "Racing (10km)", "National Level", "Opening Next Week", "Campus Perimeter", TEXT_MUTED),
    ]
    
    for i, (title, sport, lvl, status, venue, col) in enumerate(cards):
        col_idx = i % 3
        row_idx = i // 3
        x = content_x + col_idx * 380
        y = 220 + row_idx * 300
        
        d.rounded_rectangle([(x, y), (x + 360, y + 270)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
        
        # Pill status
        d.rounded_rectangle([(x + 20, y + 20), (x + 150, y + 44)], radius=12, fill=INPUT_BG, outline=col)
        d.text((x + 30, y + 25), status, fill=col, font=get_font(11, bold=True))
        
        d.text((x + 20, y + 60), title, fill=TEXT_MAIN, font=get_font(16, bold=True))
        d.text((x + 20, y + 90), f"Sport: {sport}", fill=TEXT_MUTED, font=get_font(13))
        d.text((x + 20, y + 115), f"Classification: {lvl}", fill=CYAN, font=get_font(13))
        d.text((x + 20, y + 140), f"Venue: {venue}", fill=TEXT_MUTED, font=get_font(13))
        
        d.line([(x + 20, y + 175), (x + 340, y + 175)], fill=CARD_BORDER, width=1)
        
        d.text((x + 20, y + 195), "Registration Window:", fill=TEXT_MUTED, font=get_font(11))
        d.text((x + 20, y + 215), "08:30 AM — 09:30 AM (IST)", fill=TEXT_MAIN, font=get_font(12, bold=True))
        
        # Action button
        d.rounded_rectangle([(x + 220, y + 195), (x + 340, y + 240)], radius=6, fill=PRIMARY)
        d.text((x + 245, y + 210), "View Details", fill=(255, 255, 255), font=get_font(12, bold=True))
        
    img.save(os.path.join(OUTPUT_DIR, "screen_04_event_explorer.png"))

# 5. screen_05_event_detail.png
def make_event_detail():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/events/event-2026-100m-heats")
    draw_sidebar(d, 900, "Tournament Explorer")
    
    content_x = 280
    d.text((content_x, 70), "Tournament Overview & Check-In Window", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Event #EVT-2026-089 — Guru Nanak Dev Engineering College Athletics Meet", fill=TEXT_MUTED, font=get_font(14))
    
    # Left Column: Event details card
    d.rounded_rectangle([(content_x, 140), (content_x + 720, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    
    d.text((content_x + 30, 170), "Annual Athletics Meet: 100m Sprint Heats", fill=TEXT_MAIN, font=get_font(22, bold=True))
    
    # Tags
    d.rounded_rectangle([(content_x + 30, 210), (content_x + 140, 235)], radius=12, fill=INPUT_BG, outline=PRIMARY)
    d.text((content_x + 42, 215), "Institute Level", fill=PRIMARY, font=get_font(11, bold=True))
    
    d.rounded_rectangle([(content_x + 150, 210), (content_x + 260, 235)], radius=12, fill=INPUT_BG, outline=CYAN)
    d.text((content_x + 165, 215), "Individual / Solo", fill=CYAN, font=get_font(11, bold=True))
    
    d.rounded_rectangle([(content_x + 270, 210), (content_x + 380, 235)], radius=12, fill=INPUT_BG, outline=SUCCESS)
    d.text((content_x + 285, 215), "Both Men & Women", fill=SUCCESS, font=get_font(11, bold=True))
    
    # Description
    desc = (
        "Official 100-meter dash heats organized by the Department of Physical Education and Sports.\n"
        "Registered student athletes must physically check in at the trackside desk by scanning the venue\n"
        "QR code during the designated registration window. Late check-ins will not be entered into the\n"
        "electronic timing heats. Winners progress to the university trials round."
    )
    d.text((content_x + 30, 265), desc, fill=TEXT_MUTED, font=get_font(13))
    d.line([(content_x + 30, 350), (content_x + 690, 350)], fill=CARD_BORDER, width=1)
    
    # Metadata Grid
    meta = [
        ("Competition Date", "14 October 2026"),
        ("Scheduled Start Time", "09:00 AM IST"),
        ("Designated Venue", "GNDEC Athletic Oval Track"),
        ("Faculty In-Charge", "Ms. Gunjan (Sports In-Charge)"),
        ("Associated Marks", "1st: 45 M | 2nd: 43 M | 3rd: 41 M | Part: 15 M"),
        ("Attendance Verification", "Dynamic Time-Window QR (Strictly Enforced)"),
    ]
    for idx, (label, val) in enumerate(meta):
        my = 370 + idx * 45
        d.text((content_x + 30, my), label, fill=TEXT_MUTED, font=get_font(13))
        d.text((content_x + 280, my), val, fill=TEXT_MAIN, font=get_font(13, bold=True))
        
    d.line([(content_x + 30, 650), (content_x + 690, 650)], fill=CARD_BORDER, width=1)
    d.text((content_x + 30, 675), "Your Registration Status:", fill=TEXT_MUTED, font=get_font(13))
    d.text((content_x + 220, 675), "ENROLLED (Pending Physical QR Scan)", fill=WARNING, font=get_font(13, bold=True))
    
    # Right Column: Live QR Window Countdown Card
    rx = content_x + 750
    d.rounded_rectangle([(rx, 140), (rx + 370, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 25, 170), "On-Field QR Check-In", fill=TEXT_MAIN, font=get_font(20, bold=True))
    d.text((rx + 25, 198), "Presence verification window countdown", fill=TEXT_MUTED, font=get_font(12))
    
    # Live Clock Box
    d.rounded_rectangle([(rx + 25, 235), (rx + 345, 345)], radius=10, fill=INPUT_BG, outline=SUCCESS, width=2)
    d.text((rx + 75, 255), "WINDOW ACTIVE", fill=SUCCESS, font=get_font(14, bold=True))
    d.text((rx + 80, 280), "00:41:22", fill=TEXT_MAIN, font=get_font(36, bold=True))
    d.text((rx + 65, 322), "Remaining before window closes", fill=TEXT_MUTED, font=get_font(11))
    
    # Instructions
    d.text((rx + 25, 375), "How to Register on Ground:", fill=TEXT_MAIN, font=get_font(14, bold=True))
    instr = [
        "1. Open SportSync on your smartphone.",
        "2. Tap the Scan QR button below.",
        "3. Point camera at the ground projector screen.",
        "4. Receive instant attendance verification badge.",
        "5. Referees verify status on heat scoreboards.",
    ]
    for idx, line in enumerate(instr):
        d.text((rx + 25, 410 + idx * 30), line, fill=TEXT_MUTED, font=get_font(12))
        
    # Big Scan CTA
    d.rounded_rectangle([(rx + 25, 600), (rx + 345, 660)], radius=8, fill=PRIMARY)
    d.text((rx + 95, 622), "Launch Mobile Scanner", fill=(255, 255, 255), font=get_font(15, bold=True))
    
    d.text((rx + 45, 690), "Proxy scans prevented via dynamic token hash.", fill=TEXT_MUTED, font=get_font(11))
    img.save(os.path.join(OUTPUT_DIR, "screen_05_event_detail.png"))

# 6. screen_06_qr_scanner_mobile.png (Mobile 390x844)
def make_qr_scanner_mobile():
    img = Image.new('RGB', (390, 844), BG_DARK)
    d = ImageDraw.Draw(img)
    
    # Status bar
    d.text((24, 14), "09:14", fill=TEXT_MAIN, font=get_font(14, bold=True))
    d.text((320, 14), "5G  100%", fill=TEXT_MAIN, font=get_font(12))
    
    # Navigation bar
    d.rectangle([(0, 44), (390, 95)], fill=CARD_BG)
    d.text((20, 60), "< Back", fill=CYAN, font=get_font(14))
    d.text((120, 60), "On-Field Scanner", fill=TEXT_MAIN, font=get_font(16, bold=True))
    
    # Time-window alert pill
    d.rounded_rectangle([(30, 115), (360, 155)], radius=20, fill=(34, 197, 94, 30), outline=SUCCESS)
    d.text((70, 126), "ACTIVE WINDOW: 09:00 — 09:30 AM", fill=SUCCESS, font=get_font(12, bold=True))
    
    # Camera viewfinder mockup
    vf_x, vf_y, vf_w, vf_h = 45, 185, 300, 300
    d.rounded_rectangle([(vf_x, vf_y), (vf_x + vf_w, vf_y + vf_h)], radius=16, fill=(15, 23, 42), outline=PRIMARY, width=2)
    
    # Target reticle corners
    d.line([(vf_x + 10, vf_y + 30), (vf_x + 10, vf_y + 10), (vf_x + 30, vf_y + 10)], fill=CYAN, width=4)
    d.line([(vf_x + vf_w - 30, vf_y + 10), (vf_x + vf_w - 10, vf_y + 10), (vf_x + vf_w - 10, vf_y + 30)], fill=CYAN, width=4)
    d.line([(vf_x + 10, vf_y + vf_h - 30), (vf_x + 10, vf_y + vf_h - 10), (vf_x + 30, vf_y + vf_h - 10)], fill=CYAN, width=4)
    d.line([(vf_x + vf_w - 30, vf_y + vf_h - 10), (vf_x + vf_w - 10, vf_y + vf_h - 10), (vf_x + vf_w - 10, vf_y + vf_h - 30)], fill=CYAN, width=4)
    
    # Scanning laser line
    d.line([(vf_x + 20, vf_y + 150), (vf_x + vf_w - 20, vf_y + 150)], fill=DANGER, width=2)
    d.text((vf_x + 50, vf_y + 160), "Align with projector QR code", fill=TEXT_MUTED, font=get_font(12))
    
    # Verified Attendance Popup
    pop_y = 515
    d.rounded_rectangle([(24, pop_y), (366, pop_y + 240)], radius=14, fill=CARD_BG, outline=SUCCESS, width=2)
    d.ellipse([(170, pop_y + 20), (220, pop_y + 70)], fill=SUCCESS)
    d.text((188, pop_y + 32), "✓", fill=(255, 255, 255), font=get_font(26, bold=True))
    
    d.text((85, pop_y + 85), "Attendance Verified!", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((55, pop_y + 115), "100m Sprint Heats — Present Logged", fill=SUCCESS, font=get_font(13))
    
    d.text((45, pop_y + 145), "Participant: Balkrishan Singh (URN: 2302492)", fill=TEXT_MUTED, font=get_font(12))
    d.text((45, pop_y + 165), "Check-in Timestamp: 14-Oct-2026 09:14:23 IST", fill=TEXT_MUTED, font=get_font(11))
    
    d.rounded_rectangle([(45, pop_y + 190), (345, pop_y + 225)], radius=6, fill=PRIMARY)
    d.text((120, pop_y + 200), "Return to Dashboard", fill=(255, 255, 255), font=get_font(13, bold=True))
    
    img.save(os.path.join(OUTPUT_DIR, "screen_06_qr_scanner_mobile.png"))

# 7. screen_07_team_builder.png
def make_team_builder():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/events/basketball-squad-builder")
    draw_sidebar(d, 900, "Tournament Explorer")
    
    content_x = 280
    d.text((content_x, 70), "Team Captain Roster Selection Console", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Nominate registered student athletes to finalize the GNDEC Inter-Department Basketball squad", fill=TEXT_MUTED, font=get_font(14))
    
    # Team Capacity Card
    d.rounded_rectangle([(content_x, 140), (content_x + 1120, 215)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 25, 160), "Squad Status: CSE Department Lions", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((content_x + 25, 185), "Designated Team Captain: Arshdeep Anand (URN: 2302481)", fill=CYAN, font=get_font(13))
    
    # Capacity bar
    d.text((content_x + 720, 160), "Roster Capacity: 4 of 5 Members Selected", fill=TEXT_MAIN, font=get_font(13, bold=True))
    d.rounded_rectangle([(content_x + 720, 182), (content_x + 1090, 198)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
    d.rounded_rectangle([(content_x + 720, 182), (content_x + 1016, 198)], radius=8, fill=SUCCESS)
    
    # Left: Nominated squad members table
    d.rounded_rectangle([(content_x, 240), (content_x + 540, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 25, 265), "Current Confirmed Squad (4/5)", fill=TEXT_MAIN, font=get_font(18, bold=True))
    
    members = [
        ("Arshdeep Anand (Captain)", "URN: 2302481", "B.Tech CSE - 4th Year", "Captain"),
        ("Balkrishan Singh", "URN: 2302492", "B.Tech CSE - 4th Year", "Guard"),
        ("Harmanpreet Singh", "URN: 2302510", "B.Tech CSE - 3rd Year", "Forward"),
        ("Gurjit Singh", "URN: 2302455", "B.Tech CSE - 4th Year", "Center"),
    ]
    for idx, (name, urn, branch, pos) in enumerate(members):
        my = 310 + idx * 80
        d.rounded_rectangle([(content_x + 20, my), (content_x + 520, my + 68)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((content_x + 35, my + 14), name, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((content_x + 35, my + 38), f"{urn} | {branch}", fill=TEXT_MUTED, font=get_font(11))
        d.text((content_x + 420, my + 25), pos, fill=CYAN if "Captain" not in pos else WARNING, font=get_font(12, bold=True))
        
    # Right: Available unassigned pool
    rx = content_x + 570
    d.rounded_rectangle([(rx, 240), (rx + 550, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 25, 265), "Available Eligible Participant Pool", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((rx + 25, 292), "Select 1 remaining player to lock roster", fill=TEXT_MUTED, font=get_font(12))
    
    pool = [
        ("Jaspreet Singh", "URN: 2302522", "B.Tech CSE - 2nd Year"),
        ("Simranjit Singh", "URN: 2302634", "B.Tech CSE - 3rd Year"),
        ("Karanveer Sharma", "URN: 2302580", "B.Tech CSE - 4th Year"),
        ("Manpreet Singh", "URN: 2302599", "B.Tech CSE - 1st Year (Provisional)"),
    ]
    for idx, (pname, purn, pbr) in enumerate(pool):
        py = 330 + idx * 85
        d.rounded_rectangle([(rx + 20, py), (rx + 530, py + 72)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((rx + 35, py + 14), pname, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((rx + 35, py + 38), f"{purn} | {pbr}", fill=TEXT_MUTED, font=get_font(11))
        
        # Add button
        d.rounded_rectangle([(rx + 420, py + 18), (rx + 510, py + 54)], radius=6, fill=PRIMARY)
        d.text((rx + 440, py + 28), "+ Add", fill=(255, 255, 255), font=get_font(12, bold=True))
        
    # Bottom Submit
    d.rounded_rectangle([(rx + 120, 750), (rx + 430, 810)], radius=8, fill=SUCCESS)
    d.text((rx + 155, 772), "Lock Final Team Roster", fill=(255, 255, 255), font=get_font(15, bold=True))
    img.save(os.path.join(OUTPUT_DIR, "screen_07_team_builder.png"))

# 8. screen_08_certificate_vault.png
def make_certificate_vault():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/certificates")
    draw_sidebar(d, 900, "Certificate Vault")
    
    content_x = 280
    d.text((content_x, 70), "Student Digital Certificate Repository", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Verifiable digital credentials awarded for athletic participation and placements at GNDEC", fill=TEXT_MUTED, font=get_font(14))
    
    # 3 Certificate Cards
    certs = [
        ("CERT-GNDEC-2026-0189", "1st Position (Gold)", "Annual Athletics Meet: 100m Sprint", "Institute Level", "45 Sports Marks Awarded", "14-Oct-2026", WARNING),
        ("CERT-GNDEC-2026-0042", "2nd Position (Silver)", "PTU Inter-College Basketball Championship", "State / University Level", "48 Sports Marks Awarded", "28-Sep-2026", CYAN),
        ("CERT-GNDEC-2026-0015", "Participation Merit", "Inter-Branch Football Tournament", "Institute Level", "15 Sports Marks Awarded", "12-Sep-2026", SUCCESS),
    ]
    for idx, (cid, pos, event, lvl, marks, dt, col) in enumerate(certs):
        cx = content_x + idx * 375
        cy = 150
        d.rounded_rectangle([(cx, cy), (cx + 355, cy + 480)], radius=12, fill=CARD_BG, outline=CARD_BORDER)
        
        # Header certificate design preview
        d.rounded_rectangle([(cx + 15, cy + 15), (cx + 340, cy + 190)], radius=8, fill=(15, 23, 42), outline=col, width=2)
        d.text((cx + 65, cy + 35), "GURU NANAK DEV ENGG COLLEGE", fill=TEXT_MAIN, font=get_font(11, bold=True))
        d.text((cx + 90, cy + 55), "CERTIFICATE OF MERIT", fill=col, font=get_font(13, bold=True))
        d.text((cx + 110, cy + 85), "Awarded to:", fill=TEXT_MUTED, font=get_font(10))
        d.text((cx + 80, cy + 105), "BALKRISHAN SINGH", fill=TEXT_MAIN, font=get_font(13, bold=True))
        d.text((cx + 100, cy + 130), f"Position: {pos}", fill=col, font=get_font(11, bold=True))
        d.text((cx + 95, cy + 160), f"Verified ID: {cid}", fill=TEXT_MUTED, font=get_font(9))
        
        # Details
        d.text((cx + 20, cy + 215), event, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((cx + 20, cy + 245), f"Category: {lvl}", fill=CYAN, font=get_font(12))
        d.text((cx + 20, cy + 270), f"Issued Date: {dt}", fill=TEXT_MUTED, font=get_font(12))
        d.text((cx + 20, cy + 295), marks, fill=WARNING, font=get_font(13, bold=True))
        
        d.line([(cx + 20, cy + 335), (cx + 335, cy + 335)], fill=CARD_BORDER, width=1)
        
        d.text((cx + 20, cy + 355), "Verification Status:", fill=TEXT_MUTED, font=get_font(12))
        d.text((cx + 150, cy + 355), "Digitally Signed ✓", fill=SUCCESS, font=get_font(12, bold=True))
        
        # Buttons
        d.rounded_rectangle([(cx + 20, cy + 395), (cx + 170, cy + 440)], radius=6, fill=PRIMARY)
        d.text((cx + 42, cy + 408), "Download PDF", fill=(255, 255, 255), font=get_font(12, bold=True))
        
        d.rounded_rectangle([(cx + 185, cy + 395), (cx + 335, cy + 440)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((cx + 215, cy + 408), "Verify Hash", fill=TEXT_MUTED, font=get_font(12))
        
    img.save(os.path.join(OUTPUT_DIR, "screen_08_certificate_vault.png"))

# 9. screen_09_venue_qr_display.png (Full Screen Projector)
def make_venue_qr_display():
    img = Image.new('RGB', (1440, 900), (5, 6, 12))
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/venue-projector/live-qr")
    
    # High-contrast projector layout
    d.text((120, 80), "GURU NANAK DEV ENGINEERING COLLEGE, LUDHIANA", fill=CYAN, font=get_font(20, bold=True))
    d.text((120, 115), "ON-FIELD ATTENDANCE CHECK-IN CONSOLE", fill=TEXT_MAIN, font=get_font(36, bold=True))
    d.text((120, 165), "Event: Annual Athletics Meet (100m Heats) — Venue: Athletic Oval Track", fill=TEXT_MUTED, font=get_font(18))
    
    # Giant QR Code Box (Center Left)
    qr_x, qr_y, qr_s = 120, 220, 480
    d.rounded_rectangle([(qr_x, qr_y), (qr_x + qr_s, qr_y + qr_s)], radius=16, fill=(255, 255, 255))
    
    # Fake QR pattern
    grid_n = 24
    sq = qr_s // grid_n
    import random
    random.seed(42)
    for r in range(grid_n):
        for c in range(grid_n):
            # Corners markers
            if (r < 7 and c < 7) or (r < 7 and c >= grid_n - 7) or (r >= grid_n - 7 and c < 7):
                if (r in (0, 6) and c < 7) or (c in (0, 6) and r < 7) or (1 < r < 5 and 1 < c < 5):
                    d.rectangle([(qr_x + c * sq, qr_y + r * sq), (qr_x + (c + 1) * sq, qr_y + (r + 1) * sq)], fill=(0, 0, 0))
                elif (r in (0, 6) and c >= grid_n - 7) or (c in (grid_n - 7, grid_n - 1) and r < 7) or (1 < r < 5 and grid_n - 6 < c < grid_n - 2):
                    d.rectangle([(qr_x + c * sq, qr_y + r * sq), (qr_x + (c + 1) * sq, qr_y + (r + 1) * sq)], fill=(0, 0, 0))
                elif (r in (grid_n - 7, grid_n - 1) and c < 7) or (c in (0, 6) and r >= grid_n - 7) or (grid_n - 6 < r < grid_n - 2 and 1 < c < 5):
                    d.rectangle([(qr_x + c * sq, qr_y + r * sq), (qr_x + (c + 1) * sq, qr_y + (r + 1) * sq)], fill=(0, 0, 0))
            elif random.random() > 0.5:
                d.rectangle([(qr_x + c * sq, qr_y + r * sq), (qr_x + (c + 1) * sq, qr_y + (r + 1) * sq)], fill=(0, 0, 0))
                
    # Right Column: Big Countdown & Live Scan Feed
    rx = 660
    d.rounded_rectangle([(rx, 220), (rx + 660, 400)], radius=16, fill=CARD_BG, outline=SUCCESS, width=3)
    d.text((rx + 40, 250), "ACTIVE REGISTRATION TIME WINDOW", fill=SUCCESS, font=get_font(18, bold=True))
    d.text((rx + 40, 290), "00:28:44", fill=TEXT_MAIN, font=get_font(64, bold=True))
    d.text((rx + 40, 365), "Window Closes Promptly at 09:30 AM — Scans after expiration will be rejected", fill=WARNING, font=get_font(14))
    
    # Live check-in ticker below
    d.rounded_rectangle([(rx, 430), (rx + 660, 700)], radius=16, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 30, 455), "Live On-Field Attendance Stream (38 Athletes Verified)", fill=TEXT_MAIN, font=get_font(18, bold=True))
    
    live_scans = [
        ("Balkrishan Singh", "URN: 2302492 (CSE)", "09:14:23 AM", "Verified ✓"),
        ("Nishtha Jain", "URN: 2302627 (CSE)", "09:14:18 AM", "Verified ✓"),
        ("Arshdeep Anand", "URN: 2302481 (CSE)", "09:14:02 AM", "Verified ✓"),
        ("Jaspreet Singh", "URN: 2302522 (ME)", "09:13:45 AM", "Verified ✓"),
    ]
    for idx, (sname, surn, stime, sstat) in enumerate(live_scans):
        sy = 495 + idx * 48
        d.line([(rx + 30, sy), (rx + 630, sy)], fill=CARD_BORDER, width=1)
        d.text((rx + 35, sy + 12), sname, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((rx + 220, sy + 14), surn, fill=TEXT_MUTED, font=get_font(12))
        d.text((rx + 420, sy + 14), stime, fill=CYAN, font=get_font(12))
        d.text((rx + 540, sy + 14), sstat, fill=SUCCESS, font=get_font(12, bold=True))
        
    d.text((120, 730), "Dynamic token hash refreshes automatically. Physical presence on ground mandatory.", fill=TEXT_MUTED, font=get_font(14))
    img.save(os.path.join(OUTPUT_DIR, "screen_09_venue_qr_display.png"))

# 10. screen_10_admin_marks_table.png
def make_admin_marks_table():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/admin/marks-consolidation")
    draw_sidebar(d, 900, "Administrative Desk")
    
    content_x = 280
    d.text((content_x, 70), "Sports In-Charge: Master Marks Consolidation", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Annual participation records compiled with automated merit marks calculation for academic credits", fill=TEXT_MUTED, font=get_font(14))
    
    # Export CTA bar
    d.rounded_rectangle([(content_x, 135), (content_x + 1120, 195)], radius=8, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 25, 155), "Filter By Academic Branch: Computer Science & Engineering", fill=TEXT_MAIN, font=get_font(13, bold=True))
    d.text((content_x + 25, 175), "Showing 48 Verified Student Athletes — Academic Year 2026-27", fill=TEXT_MUTED, font=get_font(12))
    
    # Export Button (ExcelJS)
    d.rounded_rectangle([(content_x + 880, 145), (content_x + 1100, 185)], radius=6, fill=SUCCESS)
    d.text((content_x + 900, 157), "Export .XLSX Workbook", fill=(255, 255, 255), font=get_font(13, bold=True))
    
    # Master Table
    d.rounded_rectangle([(content_x, 215), (content_x + 1120, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    
    # Table Header
    d.rectangle([(content_x + 15, 230), (content_x + 1105, 265)], fill=INPUT_BG)
    cols = [
        ("Student Name", 30),
        ("URN / CRN", 220),
        ("Branch", 360),
        ("Intra Events", 470),
        ("Inter Events", 590),
        ("Highest Placement", 710),
        ("Merit Marks", 910),
        ("Action", 1020),
    ]
    for ctitle, cx in cols:
        d.text((content_x + cx, 240), ctitle, fill=TEXT_MUTED, font=get_font(12, bold=True))
        
    records = [
        ("Balkrishan Singh", "2302492 / 2315036", "B.Tech CSE", "5 Events", "2 Events", "1st (100m Sprint)", "142 Marks", "Review"),
        ("Nishtha Jain", "2302627 / 2315172", "B.Tech CSE", "4 Events", "1 Event", "2nd (Badminton)", "106 Marks", "Review"),
        ("Arshdeep Anand", "2302481 / 2315025", "B.Tech CSE", "6 Events", "3 Events", "1st (Basketball)", "165 Marks", "Review"),
        ("Manpreet Singh (1st Yr)", "Provisional #892", "B.Tech CSE", "2 Events", "0 Events", "Participation", "30 Marks", "Review"),
        ("Harmanpreet Singh", "2302510 / 2315054", "B.Tech CSE", "3 Events", "1 Event", "3rd (Weightlifting)", "92 Marks", "Review"),
        ("Simranjit Kaur", "2302638 / 2315183", "B.Tech CSE", "4 Events", "2 Events", "2nd (Cross Country)", "118 Marks", "Review"),
        ("Gurjit Singh", "2302455 / 2315011", "B.Tech CSE", "5 Events", "0 Events", "1st (Football)", "75 Marks", "Review"),
    ]
    for idx, (name, roll, br, intra, inter, high, marks, act) in enumerate(records):
        ry = 275 + idx * 75
        d.line([(content_x + 15, ry), (content_x + 1105, ry)], fill=CARD_BORDER, width=1)
        d.text((content_x + 30, ry + 15), name, fill=TEXT_MAIN, font=get_font(13, bold=True))
        d.text((content_x + 30, ry + 35), "Status: Verified Attendee", fill=SUCCESS, font=get_font(11))
        
        d.text((content_x + 220, ry + 25), roll, fill=TEXT_MUTED, font=get_font(12))
        d.text((content_x + 360, ry + 25), br, fill=CYAN, font=get_font(12))
        d.text((content_x + 470, ry + 25), intra, fill=TEXT_MAIN, font=get_font(12))
        d.text((content_x + 590, ry + 25), inter, fill=TEXT_MAIN, font=get_font(12))
        d.text((content_x + 710, ry + 25), high, fill=WARNING, font=get_font(12, bold=True))
        d.text((content_x + 910, ry + 25), marks, fill=SUCCESS, font=get_font(13, bold=True))
        
        d.rounded_rectangle([(content_x + 1010, ry + 15), (content_x + 1085, ry + 50)], radius=6, fill=PRIMARY)
        d.text((content_x + 1025, ry + 24), act, fill=(255, 255, 255), font=get_font(11, bold=True))
        
    img.save(os.path.join(OUTPUT_DIR, "screen_10_admin_marks_table.png"))

# 11. screen_11_provisional_desk.png
def make_provisional_desk():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/admin/provisional-desk")
    draw_sidebar(d, 900, "Administrative Desk")
    
    content_x = 280
    d.text((content_x, 70), "First-Year Provisional Account Administration", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Issue temporary access credentials for newly admitted students participating in orientation trials", fill=TEXT_MUTED, font=get_font(14))
    
    # Left Modal Card: Issue Provisional Student
    d.rounded_rectangle([(content_x, 145), (content_x + 520, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 25, 175), "Provision New 1st-Year Account", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((content_x + 25, 202), "Permits trial signups before permanent URN/CRN generation", fill=TEXT_MUTED, font=get_font(12))
    
    fields = [
        ("Student Full Legal Name", "Manpreet Singh"),
        ("Father's Name", "Balwant Singh"),
        ("Admitted Academic Course", "B.Tech (Computer Science & Engineering)"),
        ("Temporary Institutional Email", "manpreet.temp26@gndec.ac.in"),
        ("Contact Mobile Number", "9876543210"),
        ("Provisional Expiration Boundary", "31-Dec-2026 (Semester 1 End)"),
    ]
    for idx, (flabel, fval) in enumerate(fields):
        fy = 230 + idx * 75
        d.text((content_x + 25, fy), flabel, fill=TEXT_MUTED, font=get_font(12, bold=True))
        d.rounded_rectangle([(content_x + 25, fy + 22), (content_x + 495, fy + 60)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((content_x + 40, fy + 33), fval, fill=TEXT_MAIN, font=get_font(13))
        
    d.rounded_rectangle([(content_x + 25, 740), (content_x + 495, 795)], radius=6, fill=PRIMARY)
    d.text((content_x + 130, 757), "Authorize Provisional Account", fill=(255, 255, 255), font=get_font(14, bold=True))
    
    # Right: Active Provisional Registry Table
    rx = content_x + 550
    d.rounded_rectangle([(rx, 145), (rx + 570, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 25, 175), "Active Provisional Freshman Registry", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((rx + 25, 202), "Students operating under temporary authorization flags", fill=TEXT_MUTED, font=get_font(12))
    
    prov_list = [
        ("Manpreet Singh", "manpreet.temp26@gndec.ac.in", "B.Tech CSE", "Active (Expires Dec 26)"),
        ("Gurkirat Singh", "gurkirat.temp26@gndec.ac.in", "B.Tech ME", "Active (Expires Dec 26)"),
        ("Tanveer Kaur", "tanveer.temp26@gndec.ac.in", "B.Tech ECE", "Active (Expires Dec 26)"),
        ("Amanat Sharma", "amanat.temp26@gndec.ac.in", "B.Tech IT", "Permanent Roll Linked ✓"),
    ]
    for idx, (pname, pmail, pcrs, pexp) in enumerate(prov_list):
        py = 240 + idx * 105
        d.rounded_rectangle([(rx + 20, py), (rx + 550, py + 88)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((rx + 35, py + 14), pname, fill=TEXT_MAIN, font=get_font(14, bold=True))
        d.text((rx + 35, py + 38), pmail, fill=CYAN, font=get_font(12))
        d.text((rx + 35, py + 60), f"Program: {pcrs}", fill=TEXT_MUTED, font=get_font(11))
        d.text((rx + 360, py + 38), pexp, fill=SUCCESS if "✓" in pexp else WARNING, font=get_font(11, bold=True))
        
    img.save(os.path.join(OUTPUT_DIR, "screen_11_provisional_desk.png"))

# 12. screen_12_govt_profile.png
def make_govt_profile():
    img = Image.new('RGB', (1440, 900), BG_DARK)
    d = ImageDraw.Draw(img)
    draw_browser_chrome(d, 1440, "/profile/government-verification")
    draw_sidebar(d, 900, "Government Profile")
    
    content_x = 280
    d.text((content_x, 70), "Inter-College Government Verification Profile", fill=TEXT_MAIN, font=get_font(26, bold=True))
    d.text((content_x, 102), "Statutory identification proofs and educational marksheets required for PTU and AIU representation", fill=TEXT_MUTED, font=get_font(14))
    
    # Left: Identity details
    d.rounded_rectangle([(content_x, 145), (content_x + 520, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((content_x + 25, 175), "Statutory Identity Verification", fill=TEXT_MAIN, font=get_font(18, bold=True))
    
    id_fields = [
        ("12-Digit Indian Aadhaar Card Number", "XXXX-XXXX-8921 (Verified ✓)"),
        ("Date of Birth (Per Matriculation)", "15 August 2004 (Age: 22)"),
        ("Father's Name (As per 10th Certificate)", "Sardar Gurdeep Singh"),
        ("Permanent Residential Address", "Gill Road, Ludhiana, Punjab — 141006"),
        ("Emergency Contact Contact", "+91 98140-XXXXX"),
    ]
    for idx, (lbl, val) in enumerate(id_fields):
        iy = 215 + idx * 80
        d.text((content_x + 25, iy), lbl, fill=TEXT_MUTED, font=get_font(12, bold=True))
        d.rounded_rectangle([(content_x + 25, iy + 22), (content_x + 495, iy + 62)], radius=6, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((content_x + 40, iy + 35), val, fill=TEXT_MAIN, font=get_font(13))
        
    d.rounded_rectangle([(content_x + 25, 680), (content_x + 495, 740)], radius=8, fill=(34, 197, 94, 30), outline=SUCCESS)
    d.text((content_x + 85, 700), "Inter-College Eligibility Verified by Sports Dept", fill=SUCCESS, font=get_font(13, bold=True))
    
    # Right: Document Dropzones
    rx = content_x + 550
    d.rounded_rectangle([(rx, 145), (rx + 570, 840)], radius=10, fill=CARD_BG, outline=CARD_BORDER)
    d.text((rx + 25, 175), "Uploaded Educational Marksheets & Assets", fill=TEXT_MAIN, font=get_font(18, bold=True))
    d.text((rx + 25, 202), "Cloud-backed documents verified by Sports In-Charge Ms. Gunjan", fill=TEXT_MUTED, font=get_font(12))
    
    docs = [
        ("Tenth Standard Marksheet (Matriculation)", "10th_marksheet_verified.pdf (Uploaded)", SUCCESS),
        ("Twelfth Standard Marksheet / Diploma", "12th_cbse_marksheet.pdf (Uploaded)", SUCCESS),
        ("Last Available University DMC", "sem_6_ptu_dmc.pdf (Uploaded)", SUCCESS),
        ("Passport-Sized Photograph", "recent_passport_photo.png (Verified)", SUCCESS),
        ("Specimen Digital Signature", "specimen_signature.png (Verified)", SUCCESS),
    ]
    for idx, (dname, dfile, dcol) in enumerate(docs):
        dy = 240 + idx * 95
        d.rounded_rectangle([(rx + 20, dy), (rx + 550, dy + 80)], radius=8, fill=INPUT_BG, outline=CARD_BORDER)
        d.text((rx + 35, dy + 15), dname, fill=TEXT_MAIN, font=get_font(13, bold=True))
        d.text((rx + 35, dy + 40), dfile, fill=CYAN, font=get_font(12))
        
        # Pill status
        d.rounded_rectangle([(rx + 410, dy + 22), (rx + 530, dy + 55)], radius=6, fill=(34, 197, 94, 30), outline=dcol)
        d.text((rx + 430, dy + 32), "Verified ✓", fill=dcol, font=get_font(12, bold=True))
        
    d.rounded_rectangle([(rx + 150, 760), (rx + 420, 810)], radius=6, fill=PRIMARY)
    d.text((rx + 185, 775), "Update Uploaded Credentials", fill=(255, 255, 255), font=get_font(13, bold=True))
    img.save(os.path.join(OUTPUT_DIR, "screen_12_govt_profile.png"))

def main():
    print("Generating 12 UI screen mockups...")
    make_login()
    make_register_otp()
    make_student_dashboard()
    make_event_explorer()
    make_event_detail()
    make_qr_scanner_mobile()
    make_team_builder()
    make_certificate_vault()
    make_venue_qr_display()
    make_admin_marks_table()
    make_provisional_desk()
    make_govt_profile()
    print("All 12 screens generated successfully in", OUTPUT_DIR)

if __name__ == "__main__":
    main()
