# Product Requirements Document (PRD): Mini Search Engine ("Nexus")

## 1. Project Overview
**Name:** Nexus (Mini Search Engine)
**Purpose:** A visually stunning, mathematically sound, domain-specific search engine designed for a college project presentation. It demonstrates core search engine concepts (crawling, indexing, ranking) alongside a highly interactive "wow factor" dashboard to impress evaluators.

## 2. Target Audience
*   **Primary:** College Professors/Evaluators.
*   **Key Insight:** Evaluators appreciate complex visual representations of abstract concepts. The UI and visualizer are as important as the backend algorithms.

## 3. Scope & Constraints
*   **Domain-Specific:** The engine will crawl a bounded set of pages (e.g., 5,000-10,000 Wikipedia pages or a university domain) rather than the open web.
*   **Hardware Limits:** Must run smoothly on an AMD Ryzen 5 5500U with 16GB RAM.
*   **Performance:** 
    *   Search queries must return in < 100ms.
    *   The 3D Web Graph must render at 60 FPS (capped at ~1,000 to 2,000 highest-ranked nodes).
*   **In-Memory Architecture:** To maximize speed, the inverted index and graph data will be loaded directly into RAM upon server startup.

## 4. Core Features

### 4.1 Backend / Engine
*   **Web Crawler:** A multi-threaded script that starts at a seed URL, traverses links up to a specific depth, and extracts text/hyperlinks.
*   **Inverted Indexer:** Processes text (tokenization, stop-word removal, stemming) and builds a dictionary mapping words to document IDs and frequencies.
*   **Ranking Algorithm:** 
    *   *TF-IDF* for text relevance.
    *   *PageRank* for page authority (calculated via link graph).
*   **Search API:** A fast REST API to query the index and serve graph data to the frontend.

### 4.2 Frontend / Visualization
*   **Google-like Search UI:** A clean, minimalist landing page that transitions into a fast results page.
*   **The "Engine Room" Dashboard:**
    *   **3D Web Graph:** An interactive, physics-based 3D map where nodes are webpages (size = PageRank) and edges are hyperlinks.
    *   **Live Crawler Logs:** A terminal-like view simulating crawler activity (can be mocked for live presentations if the crawling is done offline).
    *   **Query Path Visualizer:** Visualizes how a search query is parsed and mapped to the highest-ranking nodes.

## 5. Technology Stack
*   **Backend:** Python 3.x, FastAPI, BeautifulSoup4 (crawling), NetworkX (PageRank math), NLTK/re (text processing).
*   **Database:** SQLite (document storage) + JSON/Pickle (in-memory index).
*   **Frontend:** React (Next.js or Vite), Tailwind CSS (styling), `react-force-graph-3d` (visualizer), Framer Motion (animations).