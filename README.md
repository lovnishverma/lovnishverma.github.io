# Lovnish Verma — Portfolio Website

Source code for my personal portfolio and living developer resume: **[www.lovnishverma.in](https://www.lovnishverma.in/)** (hosted via GitHub Pages).

Built with semantic **HTML5**, modern **CSS3** (dark/light theming), and **Vanilla JavaScript**, showcasing my work as a **System Engineer @ IIT Ropar** and **AI/ML & Full-Stack Engineer (Ex-Project Engineer, National Institute of Electronics and Information Technology, Ropar)**.

[![Live Site](https://img.shields.io/badge/Live-lovnishverma.in-00ff88?style=for-the-badge)](https://www.lovnishverma.in/)
[![GitHub](https://img.shields.io/badge/GitHub-200%2B%20Repos-181717?style=for-the-badge&logo=github)](https://github.com/lovnishverma)
[![Google Scholar](https://img.shields.io/badge/Research-6%20Papers-4285F4?style=for-the-badge&logo=google-scholar)](https://scholar.google.com/citations?user=shVaSG4AAAAJ&hl=en)
[![License: MIT](https://img.shields.io/badge/License-MIT-00ccff?style=for-the-badge)](LICENSE)

![Portfolio Preview](og-image.jpg)

---

## Highlights & Features

- **Dark / Light Theme + System Integration:** Persistent theme toggle synced with CSS variables, `color-scheme`, dynamic GitHub metric SVGs, mobile browser `theme-color`, and a theme-matched custom `404.html`.
- **40 Curated Projects with Search & Case Studies:** Ranked by engineering weight with category filters (`All`, `AI/ML`, `Web Dev`, `Data Science`), live keyword search, a collapsible 8-card initial view, and interactive **Case Study** modals (*Problem → Architecture → Impact*).
- **Core Stack & Credentials:** Categorized **Technical Skills Matrix**, **Professional Experience** timeline, **Research & Publications** (with 1-click BibTeX citation copy), and all **42 LinkedIn Licenses & Certifications** with category filters, live search, `Show All Certificates (42)` toggle, and verification links.
- **Live Integrations:** Dynamic Medium blog feed, live GitHub statistics, Formspree contact form, 1-click **Copy Email**, and a Firebase Realtime Database visitor counter.
- **Performance & Mobile Optimization:**
  - Resized **WebP** images and SVG project banners with `loading="lazy"` and `<link rel="preload">` for the hero avatar.
  - GPU-friendly hero orbit (`will-change: transform`), `content-visibility: auto` for below-the-fold sections, and `prefers-reduced-motion` support.
  - Deferred third-party scripts (Font Awesome with iOS `setTimeout` fallback, `IntersectionObserver` for Medium/YouTube, idle-loaded Firebase).
- **Desktop & Mobile Polish:** Theme-matched cursor halo (`any-hover: hover` & `any-pointer: fine`), responsive Alan Turing & Enigma footer artwork (`footer-bg.webp` / `footer-bg-mobile.webp`), and iPhone safe-area inset support.
- **SEO & PWA Ready:** Canonical URLs, Open Graph (`1672x941`), Twitter `summary_large_image`, JSON-LD `Person` schema, `sitemap.xml`, `robots.txt`, and `site.webmanifest`.

---

## Flagship Projects Featured

| Project | Domain | Highlights |
| :--- | :--- | :--- |
| **[Mission RAFTAAR](https://missionraftaar.org/)** | Statewide EdTech & LMS | Zero-dependency PHP 8 + MySQL (PDO) LMS serving 425 Govt. schools across 23 Punjab districts (81,800+ LOC) |
| **[SightLine](https://github.com/lovnishverma/sightline)** | Assistive VLMs / Research | Reference-anchored scene-change gating for energy-aware assistive VLMs (NICEDT-2027 Oral) |
| **[AMD GatePass](https://amd-gatepass.web.app/)** | Android & Cloud | Clean Architecture Android + Web app with Firestore state machine, HMAC-SHA256 QR, and Cloud Functions v2 |
| **[NIELIT Ropar AI Assistant](https://lovnishverma-nielit-assistant.hf.space/)** | Fine-Tuned SLM | Domain-adapted Meta Llama-3.2-1B (LoRA SFT) with CPU-friendly streaming inference |
| **[G.K. Almirah](https://gkalmirah.com/)** | E-Commerce & AR | Production WooCommerce HPOS storefront with DOMPDF GST invoicing and 1:1 WebRTC AR visualizer |
| **[PDF RAG Chatbot](https://lovnishverma-pdf-rag-chatbot.hf.space)** | GenAI / RAG | Question-answering over PDFs using Groq + Llama 3.3, LangChain, and FAISS |
| **[PGI-SAATHI](https://www.lovnishverma.in/PGI-SAATHI/)** | Civic / Healthcare PWA | Multilingual, offline-ready hospital navigation and visit guidance for PGIMER Chandigarh |
| **[Jetson Face Recognition Attendance](https://github.com/lovnishverma/FaceRecognition-Attendance)** | Edge AI / CV | CUDA-accelerated Dlib + OpenCV GPU pipeline achieving 30+ FPS on 4GB NVIDIA Jetson Nano/Orin |

---

## Repository Structure

```text
lovnishverma.github.io/
├── index.html                   # Main single-page portfolio & inline app logic
├── 404.html                     # Theme-matched, mobile-friendly custom 404 page
├── site.webmanifest             # PWA manifest for mobile/desktop icons
├── og-image.jpg                 # Open Graph social preview banner (1672x941)
├── CNAME                        # Custom domain (www.lovnishverma.in)
├── sitemap.xml                  # Search engine sitemap
├── robots.txt                   # Crawler directives
├── assets/
│   ├── css/style.css               # Core styles, dark/light themes, responsive rules
│   ├── projectsimg/                # WebP screenshots & SVG project banners
│   ├── SVGIcons/                   # Tech stack SVGs for the hero orbit
│   ├── testimonials/               # Endorsement avatars (WebP)
│   ├── footer-bg.webp              # Desktop footer background (Alan Turing & Enigma)
│   ├── footer-bg-mobile.webp       # Mobile portrait footer background
│   ├── Lovnish_Verma_Resume.pdf    # 2-page printable resume PDF
│   ├── Lovnish_Verma_Resume.docx   # Source resume DOCX
│   └── lovnish_verma.webp          # Optimized hero portrait
└── LICENSE                      # MIT License
```

---

## Connect

- **Website:** [www.lovnishverma.in](https://www.lovnishverma.in/)
- **LinkedIn:** [linkedin.com/in/lovnishverma](https://www.linkedin.com/in/lovnishverma/)
- **GitHub:** [github.com/lovnishverma](https://github.com/lovnishverma)
- **Hugging Face:** [huggingface.co/lovnishverma](https://huggingface.co/lovnishverma)
- **Kaggle:** [kaggle.com/princelv84](https://www.kaggle.com/princelv84)
- **Google Scholar:** [Scholar Profile](https://scholar.google.com/citations?user=shVaSG4AAAAJ&hl=en)
- **ORCID:** [0009-0009-3992-030X](https://orcid.org/0009-0009-3992-030X)
- **Email:** [princelv84@gmail.com](mailto:princelv84@gmail.com)

---

## License

This project is open source under the [MIT License](LICENSE).
