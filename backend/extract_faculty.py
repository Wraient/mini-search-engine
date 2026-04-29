import sqlite3
import re
import json
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "documents.sqlite")

conn = sqlite3.connect(DB_PATH)
c = conn.cursor()

c.execute('SELECT url, title, content, images FROM documents')
rows = c.fetchall()

faculty_members = []

# Basic regex for names starting with Prof. or Dr.
name_pattern = re.compile(r'(?:Prof\.|Dr\.)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2}')

for url, title, content, images_json in rows:
    try:
        images = json.loads(images_json) if images_json else []
    except:
        images = []
        
    matches = name_pattern.findall(content)
    for match in set(matches):
        # Clean up the name slightly
        name = match.strip()
        
        # Try to find a role or department around the name in the content
        # Just grab a snippet of text around the name
        idx = content.find(name)
        snippet = content[max(0, idx-50):min(len(content), idx+150)].strip()
        
        # Associated image: If there's an image with alt text matching the name or just grab a profile-like image
        profile_img = None
        for img in images:
            if name.lower() in img.get('alt', '').lower() or 'faculty' in img.get('url', '').lower() or 'profile' in img.get('url', '').lower():
                profile_img = img['url']
                break
        
        # If no specific image, maybe the first image on the page if it's a specific faculty page
        if not profile_img and 'principal' in url.lower() and images:
            profile_img = images[0]['url']
            
        faculty_members.append({
            "name": name,
            "url": url,
            "department": title.replace(' - Ajeenkya D Y Patil school of engineering college - ADYPSOE', ''),
            "snippet": snippet,
            "image": profile_img
        })

conn.close()

# Deduplicate by name
unique_faculty = {}
for f in faculty_members:
    if f["name"] not in unique_faculty:
        unique_faculty[f["name"]] = f
    elif f["image"] and not unique_faculty[f["name"]]["image"]:
        unique_faculty[f["name"]]["image"] = f["image"]

output_path = os.path.join(DATA_DIR, "faculty.json")
with open(output_path, 'w') as f:
    json.dump(list(unique_faculty.values()), f, indent=4)

print(f"Extracted {len(unique_faculty)} potential faculty members.")
