# 🔍 Future SEO & Search Visibility Strategy Roadmap

*Document Created: 2026-08-11*  
*Repository: [Sanidhyavijay24/Portfolio](https://github.com/Sanidhyavijay24/Portfolio)*  
*Live Site: [https://sanidhyavijay24.github.io/Portfolio/](https://sanidhyavijay24.github.io/Portfolio/)*  

---

## 📊 Current SEO Baseline Status

* **Canonical URL**: `<link rel="canonical" href="https://sanidhyavijay24.github.io/Portfolio/">`
* **Google Search Indexing**: Property ownership verified & main URL indexed (`URL is on Google` ✅ / `Page is indexed` ✅).
* **Search Console Infrastructure**: `robots.txt` (`/frontend/public/robots.txt`) and `sitemap.xml` (`/frontend/public/sitemap.xml`, W3C ISO DateTime format) active.
* **Basic Metadata**: `<title>`, `<meta name="description">`, `<meta name="keywords">`, `<meta name="author">`, Open Graph base tags (`og:title`, `og:description`, `og:type`, `og:url`).
* **Basic Schema**: JSON-LD `Person` schema in `index.html`.

---

## 🚀 SEO Enhancement Action Items

### 1. 📸 Open Graph Social Preview Image & Twitter Cards (`og:image`)
* **Objective**: Ensure link previews on LinkedIn, Twitter/X, Discord, and WhatsApp display a high-resolution dark preview card rather than plain text links.
* **Implementation Plan**:
  1. Generate a dark `#08080A` high-resolution social share image (`og-image.png`, 1200x630px) featuring the signature 6-pointed needle star glyph, name, and core title (*ML Engineer • AI Specialist*).
  2. Save to `frontend/public/og-image.png`.
  3. Add the following Open Graph & Twitter card metadata tags to `frontend/index.html`:
     ```html
     <meta property="og:image" content="https://sanidhyavijay24.github.io/Portfolio/og-image.png">
     <meta property="og:image:width" content="1200">
     <meta property="og:image:height" content="630">
     <meta name="twitter:card" content="summary_large_image">
     <meta name="twitter:title" content="Sanidhya Vijay - ML Engineer • AI Engineer • Data Scientist">
     <meta name="twitter:description" content="Engineering intelligence across physics, perception, language & time.">
     <meta name="twitter:image" content="https://sanidhyavijay24.github.io/Portfolio/og-image.png">
     ```

---

### 2. 🧠 Rich Snippet Schemas (`SoftwareSourceCode` & `ScholarlyArticle`)
* **Objective**: Enable Google Knowledge Graph & software rich snippets directly in search results.
* **Implementation Plan**:
  Expand the JSON-LD script block in `frontend/index.html` to include nested schemas:
  * **`SoftwareSourceCode`** schemas for:
    * **UrbanPINN**: Physics-informed neural network simulating 3D wind flow across 1.2km² Midtown Manhattan (PyTorch, PINNs, SIREN, Navier-Stokes).
    * **AeroML**: Airfoil surrogate model + inverse aerodynamic design (TensorFlow, PCA, Gradient Search).
    * **PGTime**: Automatic C-trigger temporal history tracking for PostgreSQL tables.
    * **Traceback AI**: Execution tracer for LLM agents using cascade-weighted blame algorithms.
  * **`ScholarlyArticle`** schema for:
    * **IEEE WcCST 2026 Publication**: Lead author publication (*IEEE Xplore Document 11496296*).

---

### 3. 🏷️ Semantic Heading Hierarchy (`<h2>` / `<h3>`)
* **Objective**: Boost keyword indexing density for high-intent search terms (*"Physics-Informed Neural Networks"*, *"PostgreSQL temporal extension"*, *"LLM agent tracer"*).
* **Implementation Plan**:
  * Ensure every main section container has semantic `<h2 class="sr-only">` tags for crawlers:
    * Section 01: `<h2 class="sr-only">About Sanidhya Vijay - AI Engineer & Researcher</h2>`
    * Section 02: `<h2 class="sr-only">Machine Learning & Systems Engineering Experience</h2>`
    * Section 03: `<h2 class="sr-only">Machine Learning Projects & Open Source Repositories</h2>`
    * Section 04: `<h2 class="sr-only">Currently Exploring - AI Research & Side Projects</h2>`
    * Section 05: `<h2 class="sr-only">IEEE Publications & Kaggle Notebooks Expert Scoreboard</h2>`
    * Section 06: `<h2 class="sr-only">Contact Sanidhya Vijay</h2>`

---

### 4. ⚡ Web Vitals & Resource Preconnects (Technical Performance)
* **Objective**: Ensure 100/100 scores on Google PageSpeed Insights & Core Web Vitals.
* **Implementation Plan**:
  1. Add Google Fonts preconnect tags in `frontend/index.html`:
     ```html
     <link rel="preconnect" href="https://fonts.googleapis.com">
     <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
     ```
  2. Ensure all Google Font stylesheet imports explicitly declare `&display=swap`.
  3. Ensure all SVG and PNG images have explicit `width` and `height` attributes to prevent Cumulative Layout Shift (CLS).

---

### 5. 🔗 Authority Signal Backlinks (Off-Page SEO)
* **Objective**: Build domain authority for `sanidhyavijay24.github.io/Portfolio/` via cross-platform link networks.
* **Execution Checklist**:
  - [ ] GitHub Profile Overview: Set Website field to `https://sanidhyavijay24.github.io/Portfolio/`
  - [ ] GitHub Repo Settings (`Sanidhyavijay24/Portfolio`): Set Website field
  - [ ] LinkedIn Profile: Add link under Header Contact Info & Featured section
  - [ ] Kaggle Profile: Add link under Kaggle Bio
  - [ ] IEEE Xplore / ORCID Author Profile: Add personal website link
