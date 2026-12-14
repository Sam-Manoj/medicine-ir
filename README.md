# 💊 MedIR — Medicine Information Retrieval System

<p align="center">
  <img src="https://img.shields.io/badge/Domain-Healthcare%20%7C%20Information%20Retrieval-087E6B?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/React.js-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Django%20REST-Backend-092E20?style=for-the-badge&logo=django&logoColor=white" />
</p>

<p align="center">
  <strong>Making medicine information more accessible through intelligent information retrieval.</strong>
  <br />
  A hybrid search engine that retrieves, evaluates, and ranks medicine information using classical Information Retrieval techniques.
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-installation--setup">Setup</a> •
  <a href="#-technology-stack">Tech Stack</a>
</p>

---

## 🩺 Overview

**MedIR (Medicine Information Retrieval System)** is a domain-specific search engine developed to retrieve relevant medicine information from a large structured medical dataset.

Unlike basic keyword-based search, MedIR implements a hybrid retrieval approach combining:

- Inverted Indexing
- Boolean Information Retrieval
- Medical Query Expansion
- TF-IDF Vectorization
- Cosine Similarity
- Manual Weighted Relevance Ranking

The system processes user queries, identifies relevant medicine records, evaluates their relevance, and displays ranked results through a web-based interface.

The objective is to bridge the gap between everyday medical terminology and the terminology used in structured medicine datasets.

## ✨ Features

| Feature | Description |
|---|---|
| 🔎 Medicine Search | Search medicines using medicine names and symptoms. |
| ⚡ Inverted Index | Efficient retrieval using term-to-document mappings. |
| 🔗 Boolean Search | Supports `AND`, `OR`, and `NOT` operators. |
| 🧬 Query Expansion | Expands medical terms using a custom medical thesaurus. |
| 📊 TF-IDF Retrieval | Measures the importance of query terms in medicine records. |
| 🎯 Cosine Similarity | Calculates query-to-document similarity. |
| 🧠 Weighted Ranking | Combines textual relevance with domain-specific matching. |
| 🏷️ Category Filtering | Filters medicines using therapeutic categories. |
| 📈 Score Normalization | Normalizes relevance scores between 0 and 1. |
| 📋 Top-K Results | Returns the highest-ranked medicine records. |

## 🏗️ Architecture

MedIR follows a hybrid Information Retrieval pipeline.

```mermaid
flowchart TD
    A["User Search Query"] --> B["Query Preprocessing"]
    B --> C["Medical Query Expansion"]
    C --> D["Boolean Retrieval"]
    D --> E["Inverted Index & Category Index"]
    E --> F["Candidate Medicine Documents"]
    F --> G["TF-IDF Vectorization"]
    G --> H["Cosine Similarity"]
    H --> I["Manual Weighted Ranking"]
    I --> J["Score Normalization"]
    J --> K["Ranked Medicine Results"]
```

### Retrieval Workflow

1. **Query Preprocessing:** Converts the input into a normalized representation using lowercasing, tokenization, stop-word removal, and stemming.
2. **Query Expansion:** Identifies medical terms and expands them using related synonyms from a custom thesaurus.
3. **Boolean Retrieval:** Uses inverted and category indexes to retrieve candidate medicine documents.
4. **TF-IDF Vectorization:** Converts the query and candidate documents into weighted vectors.
5. **Cosine Similarity:** Calculates similarity between the query and medicine records.
6. **Weighted Ranking:** Combines textual similarity with medicine-specific relevance factors.
7. **Score Normalization:** Normalizes scores and returns the top-ranked results.

If Boolean filtering produces no matching documents, the system falls back to full-corpus TF-IDF retrieval.

## 🧮 Ranking Algorithm

MedIR uses a weighted relevance model to combine general textual similarity with medicine-specific matching.

The final score is calculated using:

\[
S(q,d) =
0.60S_{TFIDF}
+0.20S_{Exact}
+0.10S_{Multi}
+0.06S_{Name}
+0.04S_{Category}
\]

| Ranking Factor | Weight | Purpose |
|---|---:|---|
| TF-IDF Similarity | 60% | Textual similarity between query and medicine record |
| Exact Symptom Match | 20% | Exact symptom matching |
| Multi-Symptom Coverage | 10% | Coverage of multiple symptoms |
| Medicine Name Match | 6% | Medicine-name matching |
| Category Match | 4% | Therapeutic-category matching |

The final relevance score is normalized using min-max normalization:

\[
S_{norm} = \frac{S-S_{min}}{S_{max}-S_{min}}
\]

The resulting scores are used to sort medicine records in descending order of relevance.

## 📂 Dataset

MedIR uses the **All India Drug Bank Database**, sourced from Kaggle.

| Attribute | Details |
|---|---|
| Dataset | All India Drug Bank Database |
| Source | Kaggle |
| Records | 222,797 |
| Features | 11 |
| Format | CSV |

### Dataset Attributes

- ID
- Medicine Name
- Uses
- Side Effects
- Substitutes
- Chemical Class
- Habit Forming
- Therapeutic Class
- Action Class
- Search Text
- Dosage Information

The dataset is preprocessed before being used for indexing, retrieval, and ranking.

---

## 🚀 Installation & Setup

Follow these instructions to run MedIR locally.

### Prerequisites

Make sure the following tools are installed:

| Requirement | Version |
|---|---|
| Python | 3.11 |
| Node.js | Compatible with your frontend dependencies |
| npm | Installed with Node.js |
| Git | Latest stable version |

### 1. Clone the Repository

```bash
git clone https://github.com/Sam-Manoj/medicine-ir.git
cd medicine-ir
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

**Windows (PowerShell)**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
python3 -m venv venv
source venv/bin/activate
```

Install the required Python dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend will run at the default Django development address:

```text
http://127.0.0.1:8000/
```

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory.

```bash
cd medicine-ir
cd frontend
```

If your frontend is located in the repository root instead, run the following commands from the root directory.

Install dependencies:

```bash
npm install
```

Start the development server using the script configured in `package.json`:

```bash
npm run dev
```

If your project uses a different script, check the available scripts in `package.json` and use the appropriate command.

The frontend will be available at the development URL printed in your terminal.

### 4. Backend and Frontend Integration

Ensure that the frontend API configuration points to the backend server.

For example, if your application uses an environment variable for the API base URL, configure it with the actual backend endpoint:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Use the variable name expected by your frontend framework and API configuration. This example is not a confirmed project setting.

Keep environment files and credentials out of version control.

---

## 🛠️ Technology Stack

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Django%20REST-092E20?style=flat-square&logo=django&logoColor=white" />
  <img src="https://img.shields.io/badge/Pandas-150458?style=flat-square&logo=pandas&logoColor=white" />
  <img src="https://img.shields.io/badge/Scikit--learn-F7931E?style=flat-square&logo=scikitlearn&logoColor=white" />
  <img src="https://img.shields.io/badge/NLTK-85BDA6?style=flat-square" />
</p>

| Component | Technology | Purpose |
|---|---|---|
| Programming Language | Python 3.11 | Core retrieval and processing logic |
| Frontend | React.js | User interface and search interaction |
| Backend | Django REST Framework | Backend APIs |
| Data Processing | Pandas | Dataset loading and cleaning |
| NLP | NLTK, Python Regex | Tokenization, stop-word removal, stemming |
| Vectorization | Scikit-learn | TF-IDF and cosine similarity |
| Storage | CSV | Medicine information corpus |
| Query Expansion | Custom Medical Thesaurus | Medical terminology expansion |

---

## 🖥️ Application Preview

The application includes the following major interface sections.

| Section | Description |
|---|---|
| Home | Overview of the medicine retrieval system and its capabilities |
| Services | Core retrieval services and search functionalities |
| About | Information about the system and its methodology |
| Corpus | Medicine dataset statistics and corpus metrics |
| Search Console | Medicine search interface and ranked retrieval results |

<!-- Add screenshots to a screenshots/ directory and update these paths. -->

### Home Page

![MedIR Home Page](screenshots/home.png)

### Medicine Corpus

![Medicine Corpus](screenshots/corpus.png)

### Retrieval Services

![Retrieval Services](screenshots/services.png)

### Search Console

![Search Console](screenshots/search-console.png)

---

## 📁 Project Structure

The following is a conceptual overview. Update it to reflect the actual repository layout.

```text
medicine-ir/
│
├── backend/
│   ├── ir_engine/
│   ├── nlp_advanced/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── screenshots/
│
├── .gitignore
└── README.md
```

## 👥 Team Members

| Name | Github |
|---|---:|
| Nysa Joy | NEV949 |
| Aaron Ronald | Ronald372 |
| Sam Manoj | Sam-Manoj |
| Sharon Sam | Sharon-Sam14 |

---

## 🔮 Future Improvements

- Integrating transformer-based embeddings for semantic retrieval.
- Combining lexical and semantic search with hybrid re-ranking.
- Implementing Retrieval-Augmented Generation (RAG) using trusted medical sources.
- Adding iterative query refinement using user feedback.
- Evaluating performance using Precision@K, Recall@K, MAP, and NDCG.

---

## ⚠️ Disclaimer

MedIR is an academic Information Retrieval project developed for educational and research purposes. Retrieved medicine information is not medical advice and should not replace consultation with a qualified healthcare professional.

---

<p align="center">
  <strong>💊 MedIR — Bridging Medical Information and Intelligent Search.</strong>
  <br />
  <sub>Built as an Information Retrieval Mini Project at St. Francis Institute of Technology.</sub>
</p>
