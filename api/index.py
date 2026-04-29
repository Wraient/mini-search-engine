from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from mangum import Mangum
import pickle
import os
import math
import re
import networkx as nx
import json

import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# Vercel's filesystem is read-only except /tmp
nltk.data.path.append('/tmp')

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    import ssl
    try:
        _create_unverified_https_context = ssl._create_unverified_context
    except AttributeError:
        pass
    else:
        ssl._create_default_https_context = _create_unverified_https_context
    nltk.download('stopwords', download_dir='/tmp')

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
INDEX_PATH = os.path.join(DATA_DIR, "index.pickle")
LINKS_PATH = os.path.join(DATA_DIR, "links.json")
BOOSTS_PATH = os.path.join(DATA_DIR, "manual_boosts.json")

app = FastAPI(title="Mini Search Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Index Data
print("Loading index data into memory...")
try:
    with open(INDEX_PATH, 'rb') as f:
        data = pickle.load(f)
        documents = data.get('documents', {})
        inverted_index = data.get('inverted_index', {})
        pagerank = data.get('pagerank', {})
except Exception as e:
    print(f"Error loading index: {e}")
    documents, inverted_index, pagerank = {}, {}, {}

FACULTY_PATH = os.path.join(DATA_DIR, "faculty.json")

try:
    if os.path.exists(BOOSTS_PATH):
        with open(BOOSTS_PATH, 'r') as f:
            manual_boosts = json.load(f)
    else:
        manual_boosts = {}
except Exception as e:
    print(f"Error loading manual boosts: {e}")
    manual_boosts = {}

try:
    if os.path.exists(FACULTY_PATH):
        with open(FACULTY_PATH, 'r') as f:
            faculty_data = json.load(f)
    else:
        faculty_data = []
except Exception as e:
    print(f"Error loading faculty data: {e}")
    faculty_data = []

# Precompute graph data for /graph
graph_data = {"nodes": [], "links": []}
try:
    if pagerank:
        # Get top N nodes
        TOP_N = 500
        top_urls = sorted(pagerank.keys(), key=lambda k: pagerank[k], reverse=True)[:TOP_N]
        top_urls_set = set(top_urls)
        
        for url in top_urls:
            doc = documents.get(url, {})
            graph_data["nodes"].append({
                "id": url,
                "name": doc.get('title', url),
                "val": pagerank[url] * 1000 # Scale for visualizer
            })
            
        if os.path.exists(LINKS_PATH):
            with open(LINKS_PATH, 'r') as f:
                links = json.load(f)
                for source, target in links:
                    if source in top_urls_set and target in top_urls_set:
                        graph_data["links"].append({
                            "source": source,
                            "target": target
                        })
except Exception as e:
    print(f"Error building graph data: {e}")

stop_words = set(stopwords.words('english'))
stemmer = PorterStemmer()

def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-z0-9\s]', '', text)
    tokens = text.split()
    cleaned = [stemmer.stem(w) for w in tokens if w not in stop_words]
    return cleaned

@app.get("/api/search")
def search(q: str = ""):
    if not q:
        return {"results": []}
        
    query_terms = clean_text(q)
    if not query_terms:
        return {"results": []}
        
    scores = {}
    for term in query_terms:
        if term in inverted_index:
            for url, tfidf in inverted_index[term].items():
                scores[url] = scores.get(url, 0) + tfidf
                
    results = []
    for url, tfidf_score in scores.items():
        pr_score = pagerank.get(url, 0)
        # Combine scores: A simple linear combination (adjust weights as needed)
        # TF-IDF can be small, PR is small.
        base_score = (tfidf_score * 0.7) + (pr_score * 100 * 0.3)
        boost = manual_boosts.get(url, 0.0)
        final_score = base_score + boost
        
        doc = documents.get(url, {})
        results.append({
            "url": url,
            "title": doc.get("title", url),
            "images": doc.get("images", []),
            "score": final_score,
            "tfidf": tfidf_score,
            "pagerank": pr_score
        })
        
    results = sorted(results, key=lambda x: x["score"], reverse=True)
    
    faculty_overview = None
    if q.lower().strip():
        search_query = q.lower().strip()
        search_terms = search_query.split()
        
        best_match = None
        for faculty in faculty_data:
            name_lower = faculty['name'].lower()
            
            # Match if all terms are in the name, or if name is a substring of the search query
            match = all(term in name_lower for term in search_terms) or name_lower in search_query
            
            if match:
                # Basic scoring: prefer the shorter name (closer to an exact match)
                if best_match is None or len(faculty['name']) < len(best_match['name']):
                    best_match = faculty
        
        if best_match:
            faculty_overview = best_match

    return {"results": results[:50], "faculty_overview": faculty_overview}

@app.get("/api/graph")
def get_graph():
    return graph_data

handler = Mangum(app, lifespan="off")
