// ============================================================
// AGENT IA RAG — Moteur Retrieval-Augmented Generation avancé
// Indexation DOM + Corpus structuré + Fuzzy BM25 + Synthèse
// ============================================================

(function () {
    'use strict';

    const STOPWORDS = new Set([
        // Français
        'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'd', 'l', 'et', 'ou', 'mais',
        'donc', 'or', 'ni', 'car', 'a', 'au', 'aux', 'en', 'dans', 'par', 'pour', 'sur',
        'avec', 'sans', 'sous', 'entre', 'vers', 'chez', 'est', 'sont', 'etre', 'avoir',
        'fait', 'faire', 'fais', 'qui', 'que', 'quoi', 'quel', 'quelle', 'quels', 'quelles',
        'comment', 'combien', 'pourquoi', 'quand', 'ce', 'cet', 'cette', 'ces',
        'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'votre',
        'il', 'elle', 'ils', 'elles', 'on', 'nous', 'vous', 'je', 'tu', 'me', 'te', 'se',
        'lui', 'leur', 'y', 'ne', 'pas', 'plus', 'tres', 'bien', 'tout', 'tous', 'toute',
        'peux', 'peut', 'pouvez', 'veux', 'veut', 'savoir', 'dire', 'parle', 'moi',
        'dis', 'donne', 'montre', 'estce', 'qu', 'cest',
        // Anglais
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
        'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had',
        'do', 'does', 'did', 'what', 'which', 'who', 'whom', 'how', 'when', 'where', 'why',
        'this', 'that', 'these', 'those', 'my', 'your', 'his', 'her', 'its', 'our', 'their',
        'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'us', 'them', 'can', 'could',
        'tell', 'about', 'know', 'any', 'some', 'all', 'does', 'give', 'show'
    ]);

    const SYNONYMS = {
        'rag': ['retrieval', 'augmented', 'generation', 'chromadb', 'vecteur', 'vectoriel', 'llm', 'agent'],
        'ia': ['intelligence', 'artificielle', 'ai', 'llm', 'ml', 'deep', 'learning', 'machine'],
        'ai': ['intelligence', 'artificielle', 'ia', 'llm', 'ml', 'deep', 'learning', 'machine'],
        'llm': ['gpt', 'openai', 'mistral', 'claude', 'langgraph', 'langchain', 'rag', 'mcp', 'generative'],
        'alternance': ['thales', 'apprenti', 'apprentissage', 'contrat'],
        'stage': ['capgemini', 'tiqtec', 'streamvision', 'intern', 'internship', 'stagiaire'],
        'etudes': ['formation', 'master', 'licence', 'bts', 'paris', 'universite', 'diplome', 'parcours'],
        'formation': ['etudes', 'master', 'licence', 'bts', 'paris', 'universite', 'parcours'],
        'diplome': ['master', 'licence', 'bts', 'bac', 'brevet', 'certification'],
        'competences': ['skills', 'stack', 'outils', 'technologie', 'langage', 'maitrise'],
        'skills': ['competences', 'stack', 'tools', 'technologie', 'python', 'sql'],
        'projets': ['projects', 'realisations', 'portfolio', 'application', 'dashboard', 'cnn'],
        'projects': ['projets', 'realisations', 'portfolio', 'app', 'dashboard', 'cnn'],
        'cv': ['resume', 'curriculum', 'pdf', 'telecharger', 'download'],
        'contact': ['email', 'mail', 'telephone', 'linkedin', 'github', 'joindre', 'recruter'],
        'cdi': ['emploi', 'recrutement', 'disponible', 'disponibilite', 'octobre', '2027', 'hire', 'poste'],
        'disponible': ['cdi', 'octobre', '2027', 'disponibilite', 'recrutement', 'emploi'],
        'anglais': ['english', 'toeic', 'cambridge', 'ket', 'langue', 'langues'],
        'sport': ['tennis', 'badminton', 'loisir', 'passion', 'interets'],
        'benevolat': ['diocese', 'saint', 'denis', 'animateur', 'association', 'volunteering'],
        'qualites': ['atouts', 'points', 'forts', 'delegue', 'equipe', 'rigueur', 'autonomie'],
        'dashboard': ['powerbi', 'power', 'bi', 'economie', 'emploi', 'sante', 'astronomie', 'meteo']
    };

    function normalizeText(str) {
        return (str || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9+#.\s-]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function tokenize(str, expandSynonyms = false) {
        const clean = normalizeText(str);
        if (!clean) return [];
        const rawTokens = clean.split(' ').filter(t => t.length >= 2 && !STOPWORDS.has(t));
        if (!expandSynonyms) return rawTokens;

        const expanded = [...rawTokens];
        rawTokens.forEach(tok => {
            if (SYNONYMS[tok]) {
                expanded.push(...SYNONYMS[tok]);
            }
        });
        return expanded;
    }

    // Distance de Levenshtein bornée pour tolérer les fautes de frappe
    function levenshtein(a, b) {
        if (a === b) return 0;
        const la = a.length;
        const lb = b.length;
        if (Math.abs(la - lb) > 2) return 3;
        const dp = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
        for (let i = 0; i <= la; i++) dp[i][0] = i;
        for (let j = 0; j <= lb; j++) dp[0][j] = j;
        for (let i = 1; i <= la; i++) {
            for (let j = 1; j <= lb; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                dp[i][j] = Math.min(
                    dp[i - 1][j] + 1,
                    dp[i][j - 1] + 1,
                    dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[la][lb];
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function highlightKeywords(text, queryTokens) {
        let safe = escapeHtml(text);
        const terms = [...new Set(queryTokens.filter(t => t.length >= 3))].slice(0, 6);
        if (terms.length === 0) return safe;

        terms.forEach(term => {
            const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const rx = new RegExp(`(\\b${escapedTerm}\\w*)`, 'gi');
            safe = safe.replace(rx, '<mark class="rag-hl">$1</mark>');
        });
        return safe;
    }

    // ============================================================
    // 1. CORPUS STRUCTURÉ ENRICHI (FR / EN)
    // ============================================================
    const CURATED_CHUNKS = [
        {
            id: 'curated-profile',
            sectionId: 'about',
            sectionLabelFr: 'À propos',
            sectionLabelEn: 'About',
            title: 'Profil & Disponibilité — Steve ANTON NELCON',
            text: 'Steve ANTON NELCON est Ingénieur Data & Intelligence Artificielle basé à Paris (Île-de-France). Alternant chez Thales et étudiant en Master 2 Ingénierie en Intelligence Artificielle à l\'Université Paris 8 (diplôme prévu en septembre 2027), il recherche un CDI dès octobre 2027 en tant qu\'Ingénieur IA / LLM / RAG, Data Scientist ou Data Engineer.',
            bullets: [
                'Poste actuel : Apprenti Ingénieur Data & IA chez Thales (2026–2027)',
                'Formation : Master 2 Ingénierie en Intelligence Artificielle — Paris 8',
                'Objectif : CDI dès octobre 2027 (Île-de-France / Paris)'
            ],
            tags: 'steve anton nelcon profil paris ile de france master 2 ia thales cdi octobre 2027 disponibilite poste'
        },
        {
            id: 'curated-thales',
            sectionId: 'experience',
            sectionLabelFr: 'Expériences',
            sectionLabelEn: 'Experience',
            title: 'Thales — Apprenti Ingénieur Data & IA (Oct. 2026 – Sept. 2027)',
            text: 'Chez Thales (du 5 octobre 2026 au 30 septembre 2027), Steve occupe le poste d\'Apprenti Ingénieur Data & IA. Il conçoit et déploie des solutions d\'intelligence artificielle, pipelines de données, automatisation et analyse avancée en parallèle de son Master 2 à Paris 8.',
            bullets: [
                'Période : 5 octobre 2026 – 30 septembre 2027 (Alternance)',
                'Missions : Solutions IA, pipelines Data, automatisation et analytique avancée'
            ],
            techStack: ['Python', 'Data & IA', 'LLM / RAG', 'Pipelines Data', 'Automatisation'],
            openActionLabelFr: 'Voir l\'expérience',
            openActionLabelEn: 'View Experience',
            tags: 'thales alternance apprenti ingenieur data ia 2026 2027'
        },
        {
            id: 'curated-capgemini',
            sectionId: 'experience',
            sectionLabelFr: 'Expériences',
            sectionLabelEn: 'Experience',
            title: 'Capgemini — Stagiaire Ingénieur Automatisation IA (Juin – Sept. 2026)',
            text: 'Chez Capgemini (8 juin – 8 septembre 2026), Steve a réalisé un stage d\'Ingénieur Data & Automatisation IA : conception de workflows d\'automatisation pilotés par IA, traitement de données et intégration de modèles.',
            bullets: [
                'Période : 8 juin – 8 septembre 2026 (Stage)',
                'Missions : Workflows d\'automatisation IA, ingénierie de la donnée'
            ],
            techStack: ['IA Générative', 'Power Automate', 'Python', 'Data Engineering'],
            openActionLabelFr: 'Voir l\'expérience',
            openActionLabelEn: 'View Experience',
            tags: 'capgemini stage ingenieur automatisation ia data engineering 2026'
        },
        {
            id: 'curated-tiqtec',
            sectionId: 'experience',
            sectionLabelFr: 'Expériences',
            sectionLabelEn: 'Experience',
            title: 'TiqTec — Stagiaire Développeur Web & Application (Mai – Juil. 2025)',
            text: 'Chez TiqTec (mai – juillet 2025), Steve a travaillé comme Développeur Web & Application sur le développement d\'interfaces web, d\'applications et l\'intégration back-end.',
            techStack: ['HTML5 / CSS3', 'JavaScript', 'PHP / SQL', 'Développement App'],
            openActionLabelFr: 'Voir l\'expérience',
            openActionLabelEn: 'View Experience',
            tags: 'tiqtec stage developpeur web application 2025'
        },
        {
            id: 'curated-streamvision',
            sectionId: 'experience',
            sectionLabelFr: 'Expériences',
            sectionLabelEn: 'Experience',
            title: 'StreamVision — Stagiaire Développeur Informatique JO 2024 (Mai – Juil. 2023)',
            text: 'Chez StreamVision (mai – juillet 2023), Steve a participé à des développements informatiques liés aux solutions multimédias et d\'affichage en vue des Jeux Olympiques de Paris 2024.',
            techStack: ['Développement Logiciel', 'Multimédia', 'JO Paris 2024'],
            openActionLabelFr: 'Voir l\'expérience',
            openActionLabelEn: 'View Experience',
            tags: 'streamvision stage developpeur informatique jo 2024 olympiques'
        },
        {
            id: 'curated-master',
            sectionId: 'formations',
            sectionLabelFr: 'Formations',
            sectionLabelEn: 'Education',
            title: 'Parcours Universitaire — Master 2 IA (Université Paris 8)',
            text: 'Parcours complet : Master 2 Ingénierie en Intelligence Artificielle à l\'Université Paris 8 (2026–2027, diplôme prévu sept. 2027), Master 1 Informatique & Big Data à Paris 8 (2025–2026), Licence (2024–2025) et BTS Informatique (2022–2024).',
            bullets: [
                '2026 – 2027 : Master 2 Ingénierie en IA (Université Paris 8)',
                '2025 – 2026 : Master 1 Informatique & Big Data (Paris 8)',
                '2024 – 2025 : Licence • 2022 – 2024 : BTS'
            ],
            tags: 'master 2 master 1 paris 8 universite formation diplome big data intelligence artificielle licence bts'
        },
        {
            id: 'curated-skills-ia',
            sectionId: 'skills',
            sectionLabelFr: 'Compétences',
            sectionLabelEn: 'Skills',
            title: 'Compétences IA, LLM, RAG & Data Science',
            text: 'Maîtrise avancée en IA générative et Data Science : Python, Machine Learning, Deep Learning (TensorFlow, PyTorch), LLM, RAG, MCP, LangGraph, OpenAI, Mistral AI, ChromaDB, Scikit-learn, Pandas, NumPy, Plotly, Big Data, Power BI, Power Automate et Power Apps.',
            bullets: [
                'IA Générative & Agents : LLM, RAG, MCP, LangGraph, OpenAI, Mistral AI, ChromaDB',
                'ML / Deep Learning : Python, TensorFlow, PyTorch, Scikit-learn, Pandas, NumPy',
                'BI & Automatisation : Power BI, Power Automate, Power Apps, Plotly'
            ],
            tags: 'competences python machine learning deep learning tensorflow pytorch llm rag mcp langgraph openai mistral chromadb big data power bi scikit learn pandas numpy'
        },
        {
            id: 'curated-skills-dev',
            sectionId: 'skills',
            sectionLabelFr: 'Compétences',
            sectionLabelEn: 'Skills',
            title: 'Compétences Développement Web, Bases de données & Outils',
            text: 'Développement logiciel et web : SQL, MySQL, SQLite, ChromaDB, C++, FastAPI, Streamlit, React, HTML5, CSS3, JavaScript, PHP, Git, GitHub et Jira.',
            bullets: [
                'Back-end & Data : FastAPI, Streamlit, SQL, MySQL, SQLite, ChromaDB, C++',
                'Front-end & Outils : React, HTML5, CSS3, JavaScript, PHP, Git/GitHub, Jira'
            ],
            tags: 'sql mysql sqlite cpp c++ fastapi streamlit react html css javascript php git github jira'
        },
        {
            id: 'curated-project-cnn',
            sectionId: 'projects',
            sectionLabelFr: 'Projets',
            sectionLabelEn: 'Projects',
            title: 'Projet IA — Classification d\'images par CNN (Deep Learning)',
            text: 'Conception et entraînement de Réseaux de Neurones Convolutifs (CNN) en Python pour la classification d\'images : prétraitement, couches de convolution/pooling, évaluation des performances et visualisation.',
            techStack: ['Python', 'TensorFlow / Keras', 'CNN', 'Deep Learning', 'NumPy'],
            githubUrl: 'https://github.com/an-Steve',
            openActionLabelFr: 'Ouvrir le projet',
            openActionLabelEn: 'Open Project',
            tags: 'projet cnn reseaux neurones convolutifs classification images deep learning python tensorflow'
        },
        {
            id: 'curated-project-analysecv',
            sectionId: 'projects',
            sectionLabelFr: 'Projets',
            sectionLabelEn: 'Projects',
            title: 'Projet IA — Analyseur intelligent de CV (AnalyseCV)',
            text: 'Application IA d\'analyse et d\'évaluation automatisée de CV : extraction de compétences, scoring d\'adéquation avec une fiche de poste et recommandations personnalisées.',
            techStack: ['Python', 'NLP / LLM', 'FastAPI / Streamlit', 'Extraction PDF'],
            githubUrl: 'https://github.com/an-Steve',
            openActionLabelFr: 'Ouvrir le projet',
            openActionLabelEn: 'Open Project',
            tags: 'projet analyseur cv analysecv ia nlp llm extraction scoring'
        },
        {
            id: 'curated-projects-ia',
            sectionId: 'projects',
            sectionLabelFr: 'Projets',
            sectionLabelEn: 'Projects',
            title: 'Projets IA : CNN, Agent IA, Analyseur de CV & RAG',
            text: 'Projets phares en Intelligence Artificielle : Classification d\'images par Réseaux de Neurones Convolutifs (CNN) en Python, Agent IA conversationnel, Analyseur intelligent de CV (AnalyseCV) et cet Agent IA RAG intégré au portfolio.',
            bullets: [
                'CNN Python : Classification d\'images par Deep Learning',
                'Analyseur de CV : Extraction et évaluation automatisée par IA',
                'Agents IA : Agent conversationnel & Agent RAG Portfolio'
            ],
            techStack: ['Python', 'TensorFlow', 'LLM / RAG', 'LangGraph', 'FastAPI'],
            githubUrl: 'https://github.com/an-Steve',
            openActionLabelFr: 'Ouvrir les projets',
            openActionLabelEn: 'Open Projects',
            tags: 'projets ia cnn reseaux neurones python agent ia analyseur cv rag'
        },
        {
            id: 'curated-projects-data',
            sectionId: 'projects',
            sectionLabelFr: 'Projets',
            sectionLabelEn: 'Projects',
            title: 'Projets Data, BI & Applications : Dashboards, Android & 3D',
            text: 'Réalisations Data & Apps : Dashboards analytiques (Économie, Emploi, Santé, Astronomie, Météo API, Power BI & SQL), application mobile Android Studio, mini-jeu 3D SuperKart et sites web interactifs.',
            bullets: [
                'Dashboards : Économie, Emploi, Santé, Astronomie, Météo API, Power BI',
                'Apps & Web : Application Android Studio, SuperKart 3D, sites interactifs'
            ],
            techStack: ['Power BI', 'Python / Plotly', 'SQL', 'API Météo', 'Android Studio'],
            githubUrl: 'https://github.com/an-Steve',
            openActionLabelFr: 'Ouvrir les projets',
            openActionLabelEn: 'Open Projects',
            tags: 'projets data bi dashboard dashboards economie emploi sante astronomie meteo api power bi sql android superkart 3d'
        },
        {
            id: 'curated-certifications',
            sectionId: 'certifications',
            sectionLabelFr: 'Certifications',
            sectionLabelEn: 'Certifications',
            title: 'Certifications IA, Data, Cybersécurité & Langues',
            text: 'Certifications validées : Agent IA & Claude (2026), Cisco Modern AI, Cisco Data Analytics Essentials, Cisco Data Science, Cisco Cybersecurity, Cisco Python Essentials 1 (2026), Power BI, SQL & Excel (2026), PIX (2024), TOEIC & Cambridge English KET, CACES.',
            bullets: [
                'IA & Data : Agent IA & Claude (2026), Cisco Modern AI, Data Analytics, Data Science, Python',
                'BI & Sécurité : Power BI, SQL, Excel, Cisco Cybersecurity, PIX',
                'Langues : TOEIC & Cambridge English KET'
            ],
            tags: 'certifications claude agent ia cisco modern ai data analytics science cybersecurity python power bi sql excel pix toeic cambridge ket caces'
        },
        {
            id: 'curated-qualities',
            sectionId: 'about',
            sectionLabelFr: 'À propos',
            sectionLabelEn: 'About',
            title: 'Atouts & Savoir-être de Steve',
            text: 'Pourquoi recruter Steve : double compétence terrain (Master 2 IA + alternance Thales + stage Capgemini), profil complet IA/Data & Web, rigueur, esprit d\'équipe, engagement en tant que délégué de classe et animateur bénévole depuis 2024.',
            tags: 'qualites atouts points forts pourquoi recruter steve delegue equipe rigueur autonomie'
        },
        {
            id: 'curated-contact',
            sectionId: 'contact',
            sectionLabelFr: 'Contact',
            sectionLabelEn: 'Contact',
            title: 'Coordonnées, CV & Réseaux',
            text: 'Contacter Steve ANTON NELCON : Email antonsteve05@gmail.com, Téléphone 06 52 04 59 92, LinkedIn linkedin.com/in/ansteve, GitHub github.com/an-Steve. CV téléchargeable au format PDF.',
            tags: 'contact email telephone linkedin github cv pdf telecharger'
        },
        {
            id: 'curated-interests',
            sectionId: 'interests',
            sectionLabelFr: 'Centres d\'intérêt',
            sectionLabelEn: 'Interests',
            title: 'Bénévolat, Sports, Jeux & Langues',
            text: 'Centres d\'intérêt : Animateur bénévole au Diocèse de Saint-Denis depuis septembre 2024, pratique du Tennis et du Badminton, création de mini-jeux vidéo 3D. Langues parlées : Français (natif), Anglais (professionnel, TOEIC & Cambridge KET), Espagnol et Tamoul.',
            tags: 'centres interet benevolat diocese tennis badminton jeux video superkart langues francais anglais espagnol tamoul'
        }
    ];

    // ============================================================
    // 2. MOTEUR RAG (Indexation DOM + Fuzzy BM25 / TF-IDF)
    // ============================================================
    class PortfolioRAGEngine {
        constructor() {
            this.chunks = [];
            this.df = new Map();
            this.vocab = [];
            this.avgdl = 0;
            this.indexed = false;
        }

        extractDomChunks() {
            const sectionConfigs = [
                { selector: '#about .about-card', sectionId: 'about', fr: 'À propos', en: 'About' },
                { selector: '#formations .formation-card, #formations .timeline-item, #formations .card', sectionId: 'formations', fr: 'Formations', en: 'Education' },
                { selector: '#experience .experience-card, #experience .timeline-item, #experience .exp-card', sectionId: 'experience', fr: 'Expériences', en: 'Experience' },
                { selector: '#projects .project-card, #projects .project-mini-card, .personal-projects-section .project-card', sectionId: 'projects', fr: 'Projets', en: 'Projects' },
                { selector: '#skills .skill-card, #skills .skills-category, #skills .skill-category', sectionId: 'skills', fr: 'Compétences', en: 'Skills' },
                { selector: '#certifications .cert-card, #certifications .certification-card', sectionId: 'certifications', fr: 'Certifications', en: 'Certifications' },
                { selector: '#interests .interest-card, #interests .card', sectionId: 'interests', fr: 'Centres d\'intérêt', en: 'Interests' }
            ];

            const domChunks = [];
            let idx = 0;

            sectionConfigs.forEach(cfg => {
                const nodes = document.querySelectorAll(cfg.selector);
                nodes.forEach(node => {
                    const rawText = (node.innerText || node.textContent || '')
                        .replace(/\s+/g, ' ')
                        .trim();
                    if (rawText.length < 25) return;

                    const headingEl = node.querySelector('h3, h4, .project-title, .exp-title');
                    const title = headingEl
                        ? headingEl.textContent.replace(/\s+/g, ' ').trim()
                        : cfg.fr;

                    domChunks.push({
                        id: `dom-${cfg.sectionId}-${idx++}`,
                        sectionId: cfg.sectionId,
                        sectionLabelFr: cfg.fr,
                        sectionLabelEn: cfg.en,
                        title: title.slice(0, 90),
                        text: rawText.slice(0, 480),
                        tags: normalizeText(title + ' ' + cfg.fr + ' ' + cfg.en)
                    });
                });
            });

            return domChunks;
        }

        buildIndex() {
            const domChunks = this.extractDomChunks();
            const allChunks = [...CURATED_CHUNKS, ...domChunks];

            this.df.clear();
            let totalLen = 0;

            this.chunks = allChunks.map(chunk => {
                const combined = `${chunk.title} ${chunk.title} ${chunk.tags || ''} ${chunk.text}`;
                const tokens = tokenize(combined, false);
                const tf = new Map();
                tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));

                const uniqueTokens = new Set(tokens);
                uniqueTokens.forEach(t => {
                    this.df.set(t, (this.df.get(t) || 0) + 1);
                });

                totalLen += tokens.length;
                return {
                    ...chunk,
                    tokens,
                    tf,
                    len: tokens.length,
                    normTitle: normalizeText(chunk.title),
                    normText: normalizeText(chunk.text)
                };
            });

            this.vocab = Array.from(this.df.keys());
            this.avgdl = this.chunks.length ? totalLen / this.chunks.length : 1;
            this.indexed = true;
        }

        // Résout un mot avec faute de frappe vers le terme le plus proche du vocabulaire
        fuzzyResolve(term) {
            if (this.df.has(term) || term.length < 4) return term;
            let best = term;
            let bestDist = 2;
            for (const v of this.vocab) {
                if (Math.abs(v.length - term.length) > 1) continue;
                const d = levenshtein(term, v);
                if (d < bestDist) {
                    bestDist = d;
                    best = v;
                    if (d === 1) break;
                }
            }
            return best;
        }

        retrieve(query, topK = 3) {
            if (!this.indexed) this.buildIndex();

            const rawQueryTokens = tokenize(query, false).map(t => this.fuzzyResolve(t));
            const expandedTokens = [...rawQueryTokens];
            rawQueryTokens.forEach(tok => {
                if (SYNONYMS[tok]) expandedTokens.push(...SYNONYMS[tok]);
            });

            if (expandedTokens.length === 0) return [];

            const N = this.chunks.length;
            const k1 = 1.5;
            const b = 0.75;

            const scored = this.chunks.map(chunk => {
                let score = 0;
                const matchedTerms = new Set();

                expandedTokens.forEach(term => {
                    const df = this.df.get(term) || 0;
                    if (df === 0) return;

                    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
                    const freq = chunk.tf.get(term) || 0;

                    if (freq > 0) {
                        const tfNorm = (freq * (k1 + 1)) / (freq + k1 * (1 - b + b * (chunk.len / this.avgdl)));
                        const isOriginal = rawQueryTokens.includes(term);
                        score += idf * tfNorm * (isOriginal ? 1.4 : 0.65);
                        if (isOriginal) matchedTerms.add(term);
                    } else {
                        for (const [cTerm, cFreq] of chunk.tf.entries()) {
                            if (cTerm.length >= 4 && term.length >= 4 &&
                                (cTerm.startsWith(term.slice(0, 4)) || term.startsWith(cTerm.slice(0, 4)))) {
                                score += idf * 0.45 * Math.min(cFreq, 2);
                                matchedTerms.add(term);
                                break;
                            }
                        }
                    }
                });

                rawQueryTokens.forEach(qt => {
                    if (chunk.normTitle.includes(qt)) {
                        score += 1.35;
                    }
                });

                if (chunk.id.startsWith('curated-') && score > 0) {
                    score *= 1.18;
                }

                return {
                    chunk,
                    score,
                    matchedCount: matchedTerms.size,
                    matchedTokens: rawQueryTokens
                };
            });

            const sorted = scored
                .filter(item => item.score > 0.65)
                .sort((a, b) => b.score - a.score);

            const selected = [];
            const seenTitles = new Set();

            for (const item of sorted) {
                const key = item.chunk.normTitle.slice(0, 32);
                if (seenTitles.has(key)) continue;
                seenTitles.add(key);
                selected.push(item);
                if (selected.length >= topK) break;
            }

            return selected;
        }
    }

    const ragEngine = new PortfolioRAGEngine();

    // ============================================================
    // 3. MÉMOIRE CONVERSATIONNELLE & SUGGESTIONS DYNAMIQUES
    // ============================================================
    let lastRagContext = null;

    const FOLLOW_UP_CHIPS = {
        experience: {
            fr: [
                { label: '🏢 Alternance Thales', query: 'Parle-moi de son alternance chez Thales' },
                { label: '💼 Stage Capgemini', query: 'Quel était son stage chez Capgemini ?' },
                { label: '🛠️ Stack IA & LLM', query: 'Quelles sont ses compétences IA et RAG ?' }
            ],
            en: [
                { label: '🏢 Thales', query: 'Tell me about Thales' },
                { label: '💼 Capgemini', query: 'Tell me about Capgemini' },
                { label: '🛠️ AI & LLM Stack', query: 'What are his AI and RAG skills?' }
            ]
        },
        skills: {
            fr: [
                { label: '🚀 Projets IA & CNN', query: 'Quels projets IA a-t-il réalisés ?' },
                { label: '🏆 Certifications', query: 'Quelles certifications a-t-il ?' },
                { label: '📄 Télécharger le CV', query: 'Comment télécharger son CV ?' }
            ],
            en: [
                { label: '🚀 AI Projects', query: 'What AI projects has he built?' },
                { label: '🏆 Certifications', query: 'What certifications does he have?' },
                { label: '📄 Download CV', query: 'How can I download his CV?' }
            ]
        },
        projects: {
            fr: [
                { label: '🛠️ Compétences techniques', query: 'Quelles sont ses compétences techniques ?' },
                { label: '💼 Expériences pro', query: 'Quelles sont ses expériences professionnelles ?' },
                { label: '📬 Contacter Steve', query: 'Comment contacter Steve ?' }
            ],
            en: [
                { label: '🛠️ Technical Skills', query: 'What are his technical skills?' },
                { label: '💼 Experience', query: 'What is his professional experience?' },
                { label: '📬 Contact Steve', query: 'How can I contact Steve?' }
            ]
        },
        formations: {
            fr: [
                { label: '🏢 Alternance Thales', query: 'Parle-moi de son alternance chez Thales' },
                { label: '🏆 Certifications', query: 'Quelles certifications a-t-il ?' },
                { label: '🎯 Synthèse Recruteur', query: 'Synthèse Recruteur' }
            ],
            en: [
                { label: '🏢 Thales', query: 'Tell me about Thales' },
                { label: '🏆 Certifications', query: 'What certifications does he have?' },
                { label: '🎯 Recruiter Summary', query: 'Recruiter Summary' }
            ]
        }
    };

    function updateFollowUpChips(sectionId, isEn) {
        if (typeof window.renderQuickChips !== 'function') return;
        const lang = isEn ? 'en' : 'fr';
        if (FOLLOW_UP_CHIPS[sectionId]) {
            window.renderQuickChips(FOLLOW_UP_CHIPS[sectionId][lang]);
        } else {
            window.renderQuickChips();
        }
    }

    // ============================================================
    // 4. SYNTHÈSE DE RÉPONSE & CONNEXION CHATBOX
    // ============================================================
    const originalGetBotResponse = typeof window.getBotResponse === 'function' ? window.getBotResponse : null;

    function formatRagAnswer(query, results, isEn) {
        const topScore = results[0].score;
        const primary = results[0].chunk;
        const secondary = results.slice(1).filter(r => r.score >= topScore * 0.45);
        const qTokens = results[0].matchedTokens || [];

        const intro = isEn
            ? `<div class="rag-answer-tag"><i class="fa-solid fa-sparkles"></i> Portfolio Answer</div>`
            : `<div class="rag-answer-tag"><i class="fa-solid fa-wand-magic-sparkles"></i> Réponse directe du portfolio</div>`;

        let bulletsHtml = '';
        if (Array.isArray(primary.bullets) && primary.bullets.length > 0) {
            bulletsHtml = `<ul class="rag-bullets">${primary.bullets
                .map(b => `<li>${highlightKeywords(b, qTokens)}</li>`)
                .join('')}</ul>`;
        }

        // Mini-carte enrichie (badges stack + boutons GitHub / Ouvrir le projet)
        let miniCardHtml = '';
        const hasStack = Array.isArray(primary.techStack) && primary.techStack.length > 0;
        const hasGithub = Boolean(primary.githubUrl);
        const hasOpenBtn = Boolean(primary.openActionLabelFr || primary.openActionLabelEn);

        if (hasStack || hasGithub || hasOpenBtn) {
            const badgesHtml = hasStack
                ? `<div class="rag-tech-badges">${primary.techStack
                    .map(t => `<span class="rag-tech-badge">${escapeHtml(t)}</span>`)
                    .join('')}</div>`
                : '';

            const ghLabel = isEn ? 'View on GitHub' : 'Voir sur GitHub';
            const openLabel = isEn
                ? (primary.openActionLabelEn || 'Open Project')
                : (primary.openActionLabelFr || 'Ouvrir le projet');

            const btns = [];
            if (hasGithub) {
                btns.push(`<a class="rag-mini-btn rag-mini-btn--github" href="${escapeHtml(primary.githubUrl)}" target="_blank" rel="noopener noreferrer">${ghLabel}</a>`);
            }
            if (hasOpenBtn) {
                btns.push(`<button type="button" class="rag-mini-btn rag-mini-btn--open" onclick="scrollToSection('${escapeHtml(primary.sectionId)}')">${escapeHtml(openLabel)}</button>`);
            }

            const btnsHtml = btns.length > 0 ? `<div class="rag-mini-actions">${btns.join('')}</div>` : '';
            miniCardHtml = `<div class="rag-mini-card">${badgesHtml}${btnsHtml}</div>`;
        }

        let bodyHtml = `<div class="rag-answer-card">
            <div class="rag-answer-title">${escapeHtml(primary.title)}</div>
            <p class="rag-answer-text">${highlightKeywords(primary.text, qTokens)}</p>
            ${bulletsHtml}
            ${miniCardHtml}
        </div>`;

        if (secondary.length > 0) {
            bodyHtml += `<div class="rag-secondary-list">`;
            secondary.forEach(item => {
                const snippet = item.chunk.text.length > 165
                    ? item.chunk.text.slice(0, 162) + '...'
                    : item.chunk.text;
                bodyHtml += `<div class="rag-secondary-item">
                    <strong>${escapeHtml(item.chunk.title)} :</strong> ${highlightKeywords(snippet, qTokens)}
                </div>`;
            });
            bodyHtml += `</div>`;
        }

        // Actions rapides contextuelles (Contact / CV)
        let actionHtml = '';
        if (primary.sectionId === 'contact') {
            actionHtml = `<div class="rag-action-row">
                <a class="chat-link-btn" href="CV_Steve_ANTON_NELCON.pdf" download="CV_ANTONNELCON_Steve.pdf">📄 ${isEn ? 'Download CV' : 'Télécharger le CV'}</a>
                <a class="chat-link-btn" href="mailto:antonsteve05@gmail.com">✉️ Email</a>
            </div>`;
        }

        // Sources cliquables
        const uniqueSections = [];
        const seenSec = new Set();
        results.forEach(r => {
            if (!seenSec.has(r.chunk.sectionId)) {
                seenSec.add(r.chunk.sectionId);
                const conf = Math.min(99, Math.max(65, Math.round((r.score / (topScore + 1.1)) * 100)));
                uniqueSections.push({
                    sectionId: r.chunk.sectionId,
                    label: isEn ? r.chunk.sectionLabelEn : r.chunk.sectionLabelFr,
                    conf
                });
            }
        });

        const sourcesIcon = '<svg class="rag-sources-svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>';
        const sourcesTitle = isEn ? 'Sources' : 'Sources';
        const sourceButtons = uniqueSections.map(s =>
            `<button type="button" class="rag-source-btn" onclick="scrollToSection('${s.sectionId}')">
                <span>${escapeHtml(s.label)}</span>
                <span class="rag-source-score">${s.conf}%</span>
            </button>`
        ).join('');

        lastRagContext = primary.sectionId;
        updateFollowUpChips(primary.sectionId, isEn);

        return `${intro}${bodyHtml}${actionHtml}<div class="rag-sources-bar"><div class="rag-sources-list"><span class="rag-sources-label">${sourcesIcon}<span>${sourcesTitle} :</span></span>${sourceButtons}</div></div>`;
    }

    function getRagBotResponse(userMessage) {
        const msg = normalizeText(userMessage);
        const isEn = (typeof currentLang !== 'undefined' && currentLang === 'en') ||
            /\b(what|who|how|where|why|tell me|skills|projects|education|experience|download|recruiter|summary|when|available)\b/.test(msg);

        // Relance contextuelle ("plus de détails", "et ensuite", "autres ?")
        if (lastRagContext && /^(plus|detail|details|encore|suite|more|autre|autres)\b/.test(msg)) {
            const followUpMap = {
                experience: isEn ? 'Capgemini TiqTec StreamVision' : 'Capgemini TiqTec StreamVision stage',
                formations: isEn ? 'skills python rag' : 'competences ia rag',
                skills: isEn ? 'projects cnn dashboard' : 'projets ia cnn dashboard',
                projects: isEn ? 'skills stack' : 'competences stack'
            };
            if (followUpMap[lastRagContext]) {
                const followResults = ragEngine.retrieve(followUpMap[lastRagContext], 3);
                if (followResults.length > 0) {
                    return formatRagAnswer(userMessage, followResults, isEn);
                }
            }
        }

        // Intentions conversationnelles directes
        const directIntentPatterns = [
            /^(bonjour|salut|hello|hey|hi|coucou|bonsoir)\b/,
            /\b(merci|thanks|thank you|au revoir|bye|goodbye)\b/,
            /\b(synthese|recruteur|recruiter|summary|poste cible)\b/,
            /^(cv|telecharger.*cv|download.*cv|resume)$/
        ];

        if (originalGetBotResponse && directIntentPatterns.some(rx => rx.test(msg))) {
            return originalGetBotResponse(userMessage);
        }

        // Recherche RAG complète (avec tolérance aux fautes de frappe)
        const results = ragEngine.retrieve(userMessage, 3);
        if (results.length > 0) {
            return formatRagAnswer(userMessage, results, isEn);
        }

        if (originalGetBotResponse) {
            return originalGetBotResponse(userMessage);
        }

        return isEn
            ? `I couldn't find an exact match in the portfolio. Try asking about Steve's <strong>Master 2 in AI</strong>, <strong>Thales</strong>, <strong>Capgemini</strong>, <strong>LLM/RAG skills</strong>, or <strong>projects</strong>.`
            : `Je n'ai pas trouvé de passage correspondant dans le portfolio. Essayez une question sur son <strong>Master 2 IA</strong>, <strong>Thales</strong>, <strong>Capgemini</strong>, ses <strong>compétences LLM/RAG</strong> ou ses <strong>projets</strong>.`;
    }

    window.getBotResponse = getRagBotResponse;

    // ============================================================
    // 5. GESTION DES BOUTONS D'OUVERTURE DU WIDGET RAG
    // ============================================================
    function syncRagFabState() {
        const chatbox = document.getElementById('chatbox');
        const ragFab = document.getElementById('ragAgentFab');
        if (!chatbox || !ragFab) return;
        const isOpen = !chatbox.classList.contains('hidden');
        ragFab.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        ragFab.classList.toggle('is-active', isOpen);
    }

    function openRagChatbox() {
        const chatbox = document.getElementById('chatbox');
        const chatInput = document.getElementById('chatInput');
        const chatNotifBadge = document.getElementById('chatNotifBadge');
        if (!chatbox) return;

        chatbox.classList.remove('hidden');
        if (chatNotifBadge) chatNotifBadge.classList.add('hidden');
        syncRagFabState();

        if (chatInput) {
            setTimeout(() => chatInput.focus(), 120);
        }
    }

    function toggleRagChatbox() {
        const chatbox = document.getElementById('chatbox');
        if (!chatbox) return;
        if (chatbox.classList.contains('hidden')) {
            openRagChatbox();
        } else {
            chatbox.classList.add('hidden');
            syncRagFabState();
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        ragEngine.buildIndex();

        const ragFab = document.getElementById('ragAgentFab');
        const heroRagBtn = document.getElementById('heroRagBtn');
        const chatbox = document.getElementById('chatbox');
        const chatboxClose = document.getElementById('chatboxClose');
        const chatboxToggle = document.getElementById('chatboxToggle');

        if (ragFab) ragFab.addEventListener('click', toggleRagChatbox);
        if (heroRagBtn) heroRagBtn.addEventListener('click', openRagChatbox);
        if (chatboxClose) chatboxClose.addEventListener('click', () => setTimeout(syncRagFabState, 10));
        if (chatboxToggle) chatboxToggle.addEventListener('click', () => setTimeout(syncRagFabState, 10));

        if (chatbox && typeof MutationObserver !== 'undefined') {
            const observer = new MutationObserver(syncRagFabState);
            observer.observe(chatbox, { attributes: true, attributeFilter: ['class'] });
        }

        syncRagFabState();
    });

    window.PortfolioRAGEngine = ragEngine;
})();
