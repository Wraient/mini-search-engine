import threading
import requests
from bs4 import BeautifulSoup
import sqlite3
import json
import os
from urllib.parse import urljoin, urlparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import io
from pypdf import PdfReader

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "documents.sqlite")
LINKS_PATH = os.path.join(DATA_DIR, "links.json")

class Crawler:
    def __init__(self, seed_url, max_pages=100000, max_workers=10):
        self.seed_url = seed_url
        self.max_pages = max_pages
        self.max_workers = max_workers
        self.visited = set()
        self.to_visit = [seed_url]
        self.documents = []
        self.links = [] # list of (source, target) tuples
        self.lock = threading.Lock()
        
        # Ensure data directory exists
        os.makedirs(DATA_DIR, exist_ok=True)
        self.init_db()

    def init_db(self):
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute('''
            CREATE TABLE IF NOT EXISTS documents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                url TEXT UNIQUE,
                title TEXT,
                content TEXT,
                images TEXT
            )
        ''')
        conn.commit()
        try:
            c.execute("ALTER TABLE documents ADD COLUMN images TEXT")
            conn.commit()
        except sqlite3.OperationalError:
            pass # Column already exists
        # Clean previous run data
        c.execute('DELETE FROM documents')
        conn.commit()
        conn.close()

    def is_valid_url(self, url):
        parsed = urlparse(url)
        # Limit to the same domain (adypsoe.in)
        return bool(parsed.netloc) and bool(parsed.scheme) and parsed.scheme in ["http", "https"] and "adypsoe.in" in parsed.netloc

    def fetch_page(self, url):
        try:
            headers = {'User-Agent': 'NexusSearchEngineBot/1.0 (comp_engg_3rd_year@adypsoe.in)'}
            response = requests.get(url, headers=headers, timeout=10)
            if response.status_code == 200:
                content_type = response.headers.get('Content-Type', '').lower()
                if 'text/html' in content_type:
                    return ('html', response.text)
                elif 'application/pdf' in content_type or url.lower().endswith('.pdf'):
                    return ('pdf', response.content)
            else:
                # print(f"Failed to fetch {url}, status code: {response.status_code}")
                pass
        except Exception as e:
            # print(f"Error fetching {url}: {e}")
            pass
        return (None, None)

    def parse_pdf(self, url, pdf_bytes):
        text = ""
        title = "PDF Document"
        try:
            reader = PdfReader(io.BytesIO(pdf_bytes))
            if reader.metadata and reader.metadata.title:
                title = reader.metadata.title
            else:
                title = url.split('/')[-1]
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + " "
        except Exception as e:
            print(f"Error parsing PDF {url}: {e}")
        return title, text, [], []

    def parse_html(self, url, html):
        soup = BeautifulSoup(html, 'html.parser')
        
        title = soup.title.string.strip() if soup.title and soup.title.string else url.split('/')[-1]
        
        images = []
        for img in soup.find_all('img'):
            src = img.get('src')
            if src:
                img_url = urljoin(url, src)
                alt = img.get('alt', '').strip()
                if not img_url.startswith('data:'):
                    images.append({"url": img_url, "alt": alt})

        for script in soup(["script", "style"]):
            script.extract()
        text = soup.get_text(separator=' ', strip=True)
        
        for img in images:
            if img['alt']:
                text += " " + img['alt']
        
        out_links = []
        for a_tag in soup.find_all('a', href=True):
            href = a_tag['href']
            full_url = urljoin(url, href)
            full_url = full_url.split('#')[0]
            if self.is_valid_url(full_url):
                out_links.append(full_url)
                
        return title, text, out_links, images

    def process_url(self, url):
        doc_type, content = self.fetch_page(url)
        if content:
            if doc_type == 'html':
                title, text, out_links, images = self.parse_html(url, content)
            elif doc_type == 'pdf':
                title, text, out_links, images = self.parse_pdf(url, content)
            else:
                return
            
            with self.lock:
                self.documents.append((url, title, text, json.dumps(images)))
                
                for link in out_links:
                    self.links.append((url, link))
                    if link not in self.visited and link not in self.to_visit:
                        self.to_visit.append(link)

                print(f"Crawled: {url} ({len(self.visited)}/{self.max_pages})")
                
                if len(self.documents) >= 10:
                    self.save_batch()

    def save_batch(self):
        if not self.documents:
            return
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        try:
            c.executemany('''
                INSERT OR IGNORE INTO documents (url, title, content, images)
                VALUES (?, ?, ?, ?)
            ''', self.documents)
            conn.commit()
        except sqlite3.Error as e:
            print(f"Database error: {e}")
        finally:
            conn.close()
        self.documents = []

    def crawl(self):
        print(f"Starting crawl from {self.seed_url}")
        
        with ThreadPoolExecutor(max_workers=self.max_workers) as executor:
            while self.to_visit and len(self.visited) < self.max_pages:
                
                batch_size = min(self.max_workers, self.max_pages - len(self.visited))
                urls_to_process = []
                with self.lock:
                    while self.to_visit and len(urls_to_process) < batch_size:
                        url = self.to_visit.pop(0)
                        if url not in self.visited:
                            urls_to_process.append(url)
                            self.visited.add(url)
                
                if not urls_to_process:
                    break
                    
                futures = [executor.submit(self.process_url, url) for url in urls_to_process]
                for future in as_completed(futures):
                    future.result()
                    
        self.save_batch()
        
        with open(LINKS_PATH, 'w') as f:
            json.dump(self.links, f)
            
        print(f"Crawl finished. Crawled {len(self.visited)} pages. Saved to {DB_PATH} and {LINKS_PATH}")

if __name__ == "__main__":
    SEED = "https://adypsoe.in/"
    MAX_PAGES = 100000
    crawler = Crawler(seed_url=SEED, max_pages=MAX_PAGES, max_workers=20)
    crawler.crawl()
