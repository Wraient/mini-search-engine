# Project Tasks

This file tracks the development progress of the Mini Search Engine.

## Phase 1: Foundation & Setup
 - [x] Initialize Python virtual environment and `requirements.txt`.
 - [x] Initialize React frontend project (Vite + React + TS/JS).
 - [x] Set up Tailwind CSS in the frontend.
 - [x] Create basic project directory structure (e.g., `backend/`, `frontend/`, `data/`).

## Phase 2: The Crawler (Offline Data Acquisition)
 - [x] Write `crawler.py` using `requests` and `BeautifulSoup`.
 - [x] Implement multi-threading to speed up page fetching.
 - [x] Parse text content and hyperlinks from crawled HTML.
 - [x] Save crawled data locally (e.g., `documents.sqlite` or JSON format).
 - [x] Export an edge list (`links.json`) mapping Source URL -> Destination URL.

## Phase 3: The Engine (Indexing & Ranking)
 - [x] Write `indexer.py` to clean text (stopwords, stemming) and build an Inverted Index.
 - [x] Calculate TF-IDF scores for documents.
 - [x] Use `NetworkX` to load `links.json` and calculate the PageRank for every crawled URL.
 - [x] Combine TF-IDF and PageRank into a final scoring function.
 - [x] Serialize the Inverted Index and PageRank data for fast loading (e.g., Pickle or JSON).

## Phase 4: Backend API (FastAPI)
 - [x] Create `server.py` using FastAPI.
 - [x] Implement `GET /search?q={query}` endpoint returning ranked results.
 - [x] Implement `GET /graph` endpoint returning top N nodes/edges for the 3D visualizer (filter by top PageRank to ensure performance).
 - [x] Add CORS middleware to allow the React frontend to communicate with the API.

## Phase 5: Frontend UI & Visualization
 - [x] Build the Main Search Interface (Home page with search bar, Results page).
 - [x] Build the "Dashboard" view.
 - [x] Integrate `react-force-graph-3d` to consume the `/graph` API and render the 3D map.
 - [x] Bind node sizes in the 3D graph to their PageRank values.
 - [x] Create a terminal-like UI component to display crawler logs or index stats.

## Phase 6: Polish & Presentation Prep
 - [x] Add Framer Motion animations for smooth page transitions.
 - [x] Ensure dark mode is consistent and visually striking.
 - [x] Perform a final test crawl on the target domain (Wikipedia subset or college site).
 - [x] Prepare "wow factor" presentation script (how to demo the graph and search).