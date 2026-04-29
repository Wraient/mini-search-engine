import requests
from bs4 import BeautifulSoup
import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
FACULTY_PATH = os.path.join(DATA_DIR, "faculty.json")

departments = [
    {"url": "https://adypsoe.in/computer-engineering", "tab": "csfs", "name": "Computer Engineering"},
    {"url": "https://adypsoe.in/artificial-intelligence-and-data-science", "tab": "aidsfs", "name": "AI & Data Science"},
    {"url": "https://adypsoe.in/electronics-and-telecommunication", "tab": "entcfs", "name": "Electronics & Telecommunication"},
    {"url": "https://adypsoe.in/mechanical-engineering", "tab": "mefs", "name": "Mechanical Engineering"},
    {"url": "https://adypsoe.in/civil-engineering", "tab": "civfs", "name": "Civil Engineering"},
    {"url": "https://adypsoe.in/first-year-engineering", "tab": "fefs", "name": "First Year Engineering (FE)"}
]

faculty_list = []

print("Scraping high-fidelity faculty data with details...")

for dept in departments:
    print(f"Scraping {dept['name']}...")
    try:
        r = requests.post(dept["url"], data={"page": dept["tab"]}, headers={'User-Agent': 'Mozilla/5.0'})
        soup = BeautifulSoup(r.text, 'html.parser')
        
        modals = soup.find_all('div', class_='modal-content')
        faculty_blocks = modals if modals else soup.find_all('div', class_='faculty-info')
        
        if not faculty_blocks:
            print(f"  Warning: No faculty blocks found for {dept['name']}")
            
        for block in faculty_blocks:
            name_tag = block.find('h4')
            title_tag = block.find('p', class_='faculty-title')
            
            if not name_tag:
                continue
                
            name = name_tag.text.strip()
            title = title_tag.text.strip() if title_tag else "Faculty Member"
            
            qualification = ""
            experience = ""
            email = ""
            specialization = ""
            
            for strong in block.find_all('strong'):
                text = strong.text.strip()
                col_sm_4 = strong.find_parent('div', class_='col-sm-4')
                if col_sm_4:
                    col_sm_8 = col_sm_4.find_next_sibling('div', class_='col-sm-8')
                    if col_sm_8:
                        val = " ".join(col_sm_8.stripped_strings)
                        if 'Qualification' in text:
                            qualification = val
                        elif 'Experience' in text:
                            experience = val
                        elif 'Email' in text:
                            email = val
                        elif 'Specialization' in text:
                            specialization = val
            
            # Find image
            img_tag = block.find('img') # Works if it's a modal-content
            if not img_tag:
                parent = block.parent
                if parent:
                    img_tag = parent.find('img')
                
                if not img_tag:
                    prev_div = block.find_previous_sibling('div')
                    if prev_div:
                        img_tag = prev_div.find('img')
            
            img_url = None
            if img_tag and img_tag.has_attr('src'):
                img_url = img_tag['src']
                if not img_url.startswith('http'):
                    img_url = "https://adypsoe.in" + img_url
            
            is_dup = False
            for existing in faculty_list:
                if existing['name'] == name and existing['department'] == dept['name']:
                    # If we found better info, update it
                    if email and not existing['email']:
                        existing['qualification'] = qualification
                        existing['experience'] = experience
                        existing['email'] = email
                        existing['specialization'] = specialization
                        if img_url:
                            existing['image'] = img_url
                    is_dup = True
                    break
                    
            if not is_dup:
                faculty_list.append({
                    "name": name,
                    "department": dept["name"],
                    "snippet": title,
                    "image": img_url,
                    "url": dept["url"],
                    "qualification": qualification,
                    "experience": experience,
                    "email": email,
                    "specialization": specialization
                })
                
    except Exception as e:
        print(f"Error scraping {dept['name']}: {e}")

print(f"Extracted {len(faculty_list)} detailed faculty profiles.")

with open(FACULTY_PATH, 'w') as f:
    json.dump(faculty_list, f, indent=4)

print("Saved to data/faculty.json")