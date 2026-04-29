import sqlite3
import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "documents.sqlite")
BOOSTS_PATH = os.path.join(DATA_DIR, "manual_boosts.json")

updates = {
    "https://adypsoe.in/": "ADYPSOE - Official Home Page",
    "https://adypsoe.in/computer-engineering": "Computer Engineering Department - ADYPSOE",
    "https://adypsoe.in/artificial-intelligence-and-data-science": "AI & Data Science Department - ADYPSOE",
    "https://adypsoe.in/electronics-and-telecommunication": "Electronics & Telecommunication Department",
    "https://adypsoe.in/mechanical-engineering": "Mechanical Engineering Department",
    "https://adypsoe.in/civil-engineering": "Civil Engineering Department",
    "https://adypsoe.in/first-year-engineering": "First Year Engineering (FE) - ADYPSOE",
    "https://adypsoe.in/placement-cell": "Training and Placement Cell - Placements at ADYPSOE",
    "https://adypsoe.in/fee-structure": "Official Fee Structure - ADYPSOE",
    "https://adypsoe.in/admission-notification": "Admission Notifications & Updates",
    "https://adypsoe.in/principal": "Principal's Desk - Message from the Principal",
    "https://adypsoe.in/about-overview": "About ADYPSOE - Overview & History",
    "https://adypsoe.in/adypsoe-iqac": "Internal Quality Assurance Cell (IQAC)",
    "https://adypsoe.in/alumni": "ADYPSOE Alumni Network & Connect",
    "https://adypsoe.in/contact-us": "Contact ADYPSOE - Address & Helpline",
    "https://adypsoe.in/assets/pdf/ADYPSOE-Institute-Development-Plan-Final.pdf": "Institute Development Plan (Official PDF)",
    "https://adypsoe.in/assets/pdf/IQAC-ANNUAL-REPORT-2024-25.pdf": "IQAC Annual Report 2024-25 (PDF)",
    "https://adypsoe.in/assets/pdf/Fee-Refund-Policy-2025-26.pdf": "Fee Refund Policy 2025-26 (PDF)"
}

print("Updating titles in the database...")
conn = sqlite3.connect(DB_PATH)
c = conn.cursor()

for url, new_title in updates.items():
    c.execute("UPDATE documents SET title = ? WHERE url = ?", (new_title, url))

conn.commit()
conn.close()

# We'll save these boosts to a file so server.py can pick them up and boost their scores significantly.
boosts = {url: 50.0 for url in updates.keys()}

with open(BOOSTS_PATH, 'w') as f:
    json.dump(boosts, f, indent=4)

print(f"Updated titles for {len(updates)} pages and saved manual boosts.")
