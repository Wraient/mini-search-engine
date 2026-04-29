import sqlite3
import json
import math
import os
import networkx as nx
import pickle
import re

import nltk
from nltk.corpus import stopwords
from nltk.stem import PorterStemmer

# Download NLTK data if not present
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
    nltk.download('stopwords')

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "documents.sqlite")
LINKS_PATH = os.path.join(DATA_DIR, "links.json")
INDEX_PATH = os.path.join(DATA_DIR, "index.pickle")

class Indexer:
    def __init__(self):
        self.stop_words = set(stopwords.words('english'))
        self.stemmer = PorterStemmer()
        
        self.documents = {} # doc_url -> {id, title, url}
        self.inverted_index = {} # term -> {doc_url: tfidf_score}
        self.pagerank = {} # doc_url -> score
        
    def clean_text(self, text):
        text = text.lower()
        text = re.sub(r'[^a-z0-9\s]', '', text)
        tokens = text.split()
        cleaned = [self.stemmer.stem(w) for w in tokens if w not in self.stop_words]
        return cleaned

    def build_index(self):
        print("Loading documents from database...")
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        try:
            c.execute('SELECT id, url, title, content, images FROM documents')
            rows = c.fetchall()
        except sqlite3.OperationalError:
            c.execute('SELECT id, url, title, content FROM documents')
            rows = [list(r) + ["[]"] for r in c.fetchall()]
        conn.close()
        
        N = len(rows)
        if N == 0:
            print("No documents found. Run crawler first.")
            return

        term_doc_freq = {} 
        doc_term_counts = {} 
        
        print("Tokenizing and counting terms...")
        for row in rows:
            doc_id, url, title, content, images_json = row
            try:
                images = json.loads(images_json) if images_json else []
            except:
                images = []
            self.documents[url] = {'id': doc_id, 'url': url, 'title': title, 'images': images}
            
            full_text = f"{title} {title} {content}"
            tokens = self.clean_text(full_text)
            
            term_counts = {}
            for token in tokens:
                term_counts[token] = term_counts.get(token, 0) + 1
                
            doc_term_counts[url] = term_counts
            
            for term in term_counts:
                term_doc_freq[term] = term_doc_freq.get(term, 0) + 1
                
        print("Calculating TF-IDF...")
        for url, term_counts in doc_term_counts.items():
            total_terms = sum(term_counts.values())
            for term, count in term_counts.items():
                tf = count / total_terms
                idf = math.log(N / (1 + term_doc_freq[term]))
                tfidf = tf * idf
                
                if term not in self.inverted_index:
                    self.inverted_index[term] = {}
                self.inverted_index[term][url] = tfidf

    def compute_pagerank(self):
        print("Calculating PageRank...")
        if not os.path.exists(LINKS_PATH):
            print("No links.json found.")
            return
            
        with open(LINKS_PATH, 'r') as f:
            links = json.load(f)
            
        G = nx.DiGraph()
        for url in self.documents:
            G.add_node(url)
            
        for source, target in links:
            if source in self.documents and target in self.documents:
                G.add_edge(source, target)
                
        self.pagerank = nx.pagerank(G, alpha=0.85)
        
    def save(self):
        print("Saving index to disk...")
        data = {
            'documents': self.documents,
            'inverted_index': self.inverted_index,
            'pagerank': self.pagerank
        }
        with open(INDEX_PATH, 'wb') as f:
            pickle.dump(data, f)
        print("Indexing complete.")

if __name__ == "__main__":
    indexer = Indexer()
    indexer.build_index()
    indexer.compute_pagerank()
    indexer.save()