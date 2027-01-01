/**
 * Textes du Robot Guide pour chaque carte (Formations, Expériences, Projets, Dashboards, Certifications).
 * Rédigés uniquement à partir du contenu du portfolio, en français (fr) et en anglais (en).
 * Vous pouvez relire et modifier librement chaque texte ou question ci-dessous.
 */
window.RAG_GUIDE_CARDS = {
    fr: {
        // --- FORMATIONS ---
        'brevet': {
            text: "En 2018, Steve a obtenu le Diplôme National du Brevet au Collège Paul Langevin à Drancy.",
            question: "Peux-tu me parler de son Diplôme National du Brevet au Collège Paul Langevin ?"
        },
        'bac': {
            text: "En 2021, il a obtenu son Baccalauréat STI2D au Lycée Paul LeRolland à Drancy.",
            question: "Qu'a-t-il étudié lors de son Baccalauréat STI2D ?"
        },
        'bts': {
            text: "De 2022 à 2024, Steve a validé un BTS Systèmes Numériques au Lycée Paul Éluard à Saint-Denis.",
            question: "Que lui a apporté son BTS Systèmes Numériques au Lycée Paul Éluard ?"
        },
        'licence': {
            text: "Il a poursuivi avec une Licence à l'université pour consolider ses bases en informatique et mathématiques.",
            question: "Quel est le contenu de sa Licence ?"
        },
        'master1': {
            text: "En Master 1, il s'est spécialisé en Intelligence Artificielle et Big Data.",
            question: "Quelles matières a-t-il suivies en Master 1 ?"
        },
        'master2': {
            text: "Steve prépare actuellement un Master 2 Ingénierie en Intelligence Artificielle à l'Université Paris 8.",
            question: "Quel est le programme de son Master 2 en Intelligence Artificielle à Paris 8 ?"
        },

        // --- EXPÉRIENCES ---
        'thales': {
            text: "Chez Thales, Steve est apprenti ingénieur Data et IA : il développe des solutions d'IA générative (LLM, RAG, MCP) en Python et C++.",
            question: "Quelles sont les missions de Steve en alternance chez Thales ?"
        },
        'capgemini': {
            text: "Chez Capgemini, Steve a automatisé des processus avec Power Platform et conçu des solutions IA pour l'extraction de données.",
            question: "Qu'a réalisé Steve lors de son stage chez Capgemini ?"
        },
        'tiqtec': {
            text: "Chez TiqTec, il a effectué un stage en développement et solutions techniques.",
            question: "Quelles étaient les missions de Steve chez TiqTec ?"
        },
        'streamvision': {
            text: "Chez StreamVision, Steve a réalisé un stage technique en HTML, CSS, JavaScript et Git.",
            question: "Qu'a fait Steve pendant son stage chez StreamVision ?"
        },
        'stage3eme': {
            text: "Son stage de 3ème lui a permis de découvrir le monde professionnel dès le collège.",
            question: "Où Steve a-t-il fait son stage de 3ème ?"
        },
        'carrefour': {
            text: "Chez Carrefour, Steve a occupé un emploi étudiant en parallèle de ses études.",
            question: "Quelle expérience a-t-il acquise chez Carrefour ?"
        },
        'diocese': {
            text: "Steve s'investit bénévolement auprès du Diocèse de Saint-Denis.",
            question: "Quel est l'engagement bénévole de Steve au Diocèse ?"
        },

        // --- PROJETS & DASHBOARDS ---
        'jobmatch-cv-reco': {
            text: "JobMatch est un système de matching sémantique et explicable entre CV et offres d'emploi, basé sur Python, NLP, React et PostgreSQL.",
            question: "Comment fonctionne le projet JobMatch de recommandation de CV ?"
        },
        'exoplanet-studio': {
            text: "Exoplanet Studio explore le catalogue NASA des exoplanètes avec un assistant RAG, des agents IA LangGraph et Streamlit.",
            question: "Peux-tu me détailler l'architecture d'Exoplanet Studio ?"
        },
        'jurisconsult-ai': {
            text: "JurisConsult AI est un agent RAG qui analyse la jurisprudence et cite ses sources.",
            question: "Comment JurisConsult AI cite-t-il ses sources juridiques ?"
        },
        'analyse-esperance-vie': {
            text: "Ce projet Data analyse les facteurs influençant l'espérance de vie à l'aide de visualisations et modèles statistiques.",
            question: "Quels résultats ressortent de son projet sur l'espérance de vie ?"
        },
        'natality-ia': {
            text: "Natality IA modélise et prédit des données de natalité grâce au Machine Learning.",
            question: "Quels modèles sont utilisés dans le projet Natality IA ?"
        },
        'cnn-emotions': {
            text: "Ce projet implémente des réseaux de neurones convolutifs (CNN) en Python pour classifier des émotions.",
            question: "Comment fonctionne son CNN de reconnaissance des émotions ?"
        },
        'mario-arcade': {
            text: "Un jeu d'arcade inspiré de Mario développé pour mettre en pratique la logique de jeu et l'animation.",
            question: "Comment Steve a-t-il développé son projet Mario Arcade ?"
        },
        'cyberrunner-3d': {
            text: "CyberRunner 3D est un jeu en 3D combinant déplacements, collisions et rendu graphique.",
            question: "Quelles technologies ont été utilisées pour CyberRunner 3D ?"
        },
        'site-ecommerce': {
            text: "Un site e-commerce complet avec catalogue produits et interface web interactive.",
            question: "Quelles fonctionnalités propose son site e-commerce ?"
        },
        'android-vols': {
            text: "Une application mobile Android dédiée à la gestion et au suivi de vols.",
            question: "Quelles fonctionnalités offre l'application Android de vols ?"
        },
        'dashboard-meteo': {
            text: "Un tableau de bord météo connecté à une API pour afficher les prévisions en temps réel.",
            question: "Comment fonctionne son dashboard météo connecté à une API ?"
        },
        'formulaire-auth': {
            text: "Un module d'authentification et de formulaire web sécurisé.",
            question: "Comment est sécurisé son formulaire d'authentification ?"
        },
        'agent-ia-catholique': {
            text: "Un agent IA conversationnel spécialisé avec recherche documentaire.",
            question: "Peux-tu me présenter son projet personnel Agent IA ?"
        },
        'plateforme-multi-agents-ia': {
            text: "Une plateforme multi-agents orchestrée par LangGraph avec MCP, FastAPI et RAG Hybride pour analyser et synthétiser des articles.",
            question: "Comment fonctionne sa Plateforme Multi-Agents IA ?"
        },
        'dashboard-emploi': {
            text: "Ce dashboard interactif explore le marché mondial 2024 de l'emploi Tech & IA avec Chart.js.",
            question: "Quels indicateurs montre le dashboard Emploi Tech & IA ?"
        },
        'dashboard-sante': {
            text: "Un dashboard interactif de visualisation de données de santé réalisé avec HTML, JS et Chart.js.",
            question: "Que visualise le dashboard Santé ?"
        },
        'dashboard-economie': {
            text: "Un dashboard interactif dédié aux indicateurs économiques avec Chart.js.",
            question: "Quelles données présente le dashboard Économie ?"
        },
        'dashboard-astro': {
            text: "Un dashboard interactif d'exploration de données astronomiques avec Chart.js.",
            question: "Que permet d'explorer le dashboard Astronomie ?"
        },

        // --- CERTIFICATIONS ---
        'cert-agent-ia-title': {
            text: "Certification Agent IA obtenue sur Hugging Face en octobre 2026.",
            question: "Que couvre sa certification Agent IA d'Hugging Face ?"
        },
        'cert-claude-title': {
            text: "Certificat Claude attestant de la maîtrise des assistants et workflows d'IA générative.",
            question: "Qu'a-t-il validé avec le Certificat Claude ?"
        },
        'cert-cisco-cybersecurity-title': {
            text: "Certification Cisco Networking Academy en introduction à la cybersécurité, obtenue en septembre 2026.",
            question: "Quelles notions couvre sa certification Cisco en cybersécurité ?"
        },
        'cert-powerbi-title': {
            text: "Certification Power BI obtenue sur OpenClassrooms en août 2026.",
            question: "Comment utilise-t-il Power BI dans ses projets ?"
        },
        'cert-cisco-ai-title': {
            text: "Certification Cisco « Introduction to Modern AI » obtenue en avril 2026.",
            question: "Que couvre sa certification Introduction to Modern AI ?"
        },
        'cert-cisco-data-title': {
            text: "Certification Cisco « Data Analytics Essentials » obtenue en avril 2026.",
            question: "Quelles compétences valide Data Analytics Essentials ?"
        },
        'cert-cisco-datascience-title': {
            text: "Certification Cisco en introduction à la Data Science.",
            question: "Que couvre son certificat Cisco en Data Science ?"
        },
        'cert-cisco-python-title': {
            text: "Certification Cisco « Python Essentials » validant les bases de Python.",
            question: "Quel niveau Python valide cette certification Cisco ?"
        },
        'cert-child-protection': {
            text: "Formation « Protéger l'enfance » suivie sur MOOCit pour le Diocèse de Saint-Denis en juin 2025.",
            question: "Dans quel cadre a-t-il passé la certification Protéger l'enfance ?"
        },
        'cert-sql-title': {
            text: "Certification « Requêtez une base de données avec SQL ».",
            question: "Quelles compétences SQL a-t-il validées ?"
        },
        'cert-excel-title': {
            text: "Certification « Maîtrise d'Excel » obtenue sur OpenClassrooms en 2026.",
            question: "Quel niveau Excel a-t-il certifié ?"
        },
        'cert-pix': {
            text: "Certification PIX des compétences numériques obtenue en 2024.",
            question: "Quel score ou quelles compétences couvre sa certification PIX ?"
        },
        'cert-toeic': {
            text: "Certification TOEIC (Test of English for International Communication) obtenue en 2022.",
            question: "Quel est son niveau d'anglais certifié au TOEIC ?"
        },
        'cert-caces': {
            text: "Certificat d'Aptitude à la Conduite en Sécurité (CACES) obtenu en juillet 2022.",
            question: "Quel CACES Steve a-t-il obtenu en 2022 ?"
        },
        'cert-ket': {
            text: "Certification Cambridge KET (Key English Test) obtenue en 2018.",
            question: "Quelle certification Cambridge a-t-il passée en 2018 ?"
        },
        'cert-flyers-title': {
            text: "Certification Cambridge English Flyers obtenue en juin 2016.",
            question: "Quand a-t-il obtenu Cambridge English Flyers ?"
        },
        'cert-movers-title': {
            text: "Certification Cambridge English Movers obtenue en décembre 2014.",
            question: "Quand a-t-il obtenu Cambridge English Movers ?"
        },
        'cert-starters-title': {
            text: "Certification Cambridge English Starters obtenue en juin 2013.",
            question: "Quand a-t-il obtenu Cambridge English Starters ?"
        },

        // --- COMPÉTENCES ---
        'skill-personal': {
            text: "Le radar présente les compétences personnelles de Steve, avec son auto-évaluation et son objectif.",
            question: "Quelles sont les principales qualités et compétences personnelles de Steve ?"
        },
        'skill-data': {
            text: "En Data, Steve maîtrise Python, SQL, Power BI, Excel et les pipelines d'analyse de données.",
            question: "Quelles compétences Data Steve utilise-t-il au quotidien ?"
        },
        'skill-web': {
            text: "En développement Web, il utilise HTML, CSS, JavaScript, PHP, React et Node.js.",
            question: "Quels projets Web Steve a-t-il réalisés ?"
        },
        'skill-app': {
            text: "En développement applicatif, Steve programme en Python, Java, Kotlin et C++.",
            question: "Quelles applications Steve a-t-il développées ?"
        },
        'skill-ai': {
            text: "En Intelligence Artificielle, il travaille avec OpenAI, RAG, MCP, LLM, Mistral AI et l'IA générative.",
            question: "Comment Steve met-il en œuvre le RAG et les LLM ?"
        },
        'skill-project-management': {
            text: "Pour la gestion de projet, Steve utilise les diagrammes de GANTT et JIRA.",
            question: "Comment Steve organise-t-il ses projets avec JIRA et GANTT ?"
        },
        'skill-db': {
            text: "Côté bases de données, il travaille avec SQL, PostgreSQL, MySQL et les bases vectorielles.",
            question: "Quelles bases de données Steve maîtrise-t-il ?"
        },
        'skill-network': {
            text: "En réseaux, Steve possède des bases solides issues de son BTS Systèmes Numériques et des certifications Cisco.",
            question: "Quelles sont les compétences réseau de Steve ?"
        },
        'skill-system': {
            text: "En administration systèmes, il déploie et administre des environnements Linux, Windows et Docker.",
            question: "Quels systèmes et outils DevOps Steve utilise-t-il ?"
        },
        'skill-hardware': {
            text: "Sa formation STI2D et BTS Systèmes Numériques lui a apporté des compétences en matériel et électronique.",
            question: "Quelle est son expérience en matériel et systèmes embarqués ?"
        },
        'skill-cms': {
            text: "Steve sait concevoir et administrer des sites via des CMS.",
            question: "Quels CMS Steve a-t-il utilisés ?"
        },
        'skill-os': {
            text: "Il travaille quotidiennement sous Windows et Linux.",
            question: "Quels systèmes d'exploitation Steve utilise-t-il ?"
        },
        'skill-ide': {
            text: "Ses principaux environnements de développement sont VS Code, Jupyter et Android Studio.",
            question: "Quels IDE et outils de développement Steve préfère-t-il ?"
        },

        // --- CENTRES D'INTÉRÊT ---
        'interest-volunteering-title': {
            text: "Depuis septembre 2024, Steve anime et encadre des activités pour enfants au sein du Diocèse de Saint-Denis.",
            question: "Peux-tu m'en dire plus sur le bénévolat de Steve au Diocèse de Saint-Denis ?"
        },
        'interest-videogames-title': {
            text: "Steve est passionné par les jeux vidéo, en particulier l'univers Mario, ce qui a aussi inspiré ses projets de jeux.",
            question: "Quels projets de jeux vidéo Steve a-t-il créés ?"
        },
        'interest-sports-title': {
            text: "Steve a pratiqué le tennis en club associatif du CE2 à la 6ème, puis le badminton de la 5ème à la 3ème.",
            question: "Quels sports Steve a-t-il pratiqués ?"
        }
    },
    en: {
        'brevet': {
            text: "In 2018, Steve earned the National Brevet Diploma at Paul Langevin Middle School in Drancy.",
            question: "Can you tell me about his National Brevet Diploma?"
        },
        'bac': {
            text: "In 2021, he earned his STI2D Baccalaureate at Paul LeRolland High School in Drancy.",
            question: "What did he study during his STI2D Baccalaureate?"
        },
        'bts': {
            text: "From 2022 to 2024, Steve completed a BTS in Digital Systems at Paul Éluard High School in Saint-Denis.",
            question: "What did his BTS in Digital Systems cover?"
        },
        'licence': {
            text: "He continued with a Bachelor's degree to strengthen his computer science and math foundations.",
            question: "What did he study during his Bachelor's degree?"
        },
        'master1': {
            text: "In Master's year 1, he specialized in Artificial Intelligence and Big Data.",
            question: "What courses did he take in Master's year 1?"
        },
        'master2': {
            text: "Steve is currently pursuing a Master's year 2 in AI Engineering at Université Paris 8.",
            question: "What is the focus of his Master's year 2 in AI at Paris 8?"
        },
        'thales': {
            text: "At Thales, Steve is a Data & AI Engineering apprentice building generative AI solutions (LLM, RAG, MCP) in Python and C++.",
            question: "What are Steve's responsibilities as an apprentice at Thales?"
        },
        'capgemini': {
            text: "At Capgemini, Steve automated processes with Power Platform and built AI data-extraction solutions.",
            question: "What did Steve accomplish during his Capgemini internship?"
        },
        'tiqtec': {
            text: "At TiqTec, he completed an internship focused on software development and technical solutions.",
            question: "What were Steve's tasks at TiqTec?"
        },
        'streamvision': {
            text: "At StreamVision, Steve completed a technical internship using HTML, CSS, JavaScript, and Git.",
            question: "What did Steve build during his StreamVision internship?"
        },
        'stage3eme': {
            text: "His middle-school internship gave him his first hands-on exposure to the workplace.",
            question: "Where did Steve do his middle-school internship?"
        },
        'carrefour': {
            text: "At Carrefour, Steve worked a student job alongside his studies.",
            question: "What experience did he gain at Carrefour?"
        },
        'diocese': {
            text: "Steve volunteers with the Diocese of Saint-Denis.",
            question: "What volunteer work does Steve do with the Diocese?"
        },
        'jobmatch-cv-reco': {
            text: "JobMatch is an explainable semantic matching system between resumes and job offers built with Python, NLP, React, and PostgreSQL.",
            question: "How does the JobMatch resume recommendation project work?"
        },
        'exoplanet-studio': {
            text: "Exoplanet Studio explores NASA's exoplanet catalog using a RAG assistant, LangGraph AI agents, and Streamlit.",
            question: "Can you explain the architecture of Exoplanet Studio?"
        },
        'jurisconsult-ai': {
            text: "JurisConsult AI is a RAG agent that analyzes case law and cites its sources.",
            question: "How does JurisConsult AI cite its legal sources?"
        },
        'analyse-esperance-vie': {
            text: "This Data project analyzes factors influencing life expectancy using visualizations and statistical models.",
            question: "What insights come from his life expectancy project?"
        },
        'natality-ia': {
            text: "Natality IA models and predicts birth-rate data using Machine Learning.",
            question: "Which models are used in Natality IA?"
        },
        'cnn-emotions': {
            text: "This project implements Convolutional Neural Networks (CNN) in Python to classify emotions.",
            question: "How does his emotion-recognition CNN work?"
        },
        'mario-arcade': {
            text: "An arcade game inspired by Mario built to practice game logic and animation.",
            question: "How did Steve build his Mario Arcade project?"
        },
        'cyberrunner-3d': {
            text: "CyberRunner 3D is a 3D game combining movement, collisions, and 3D rendering.",
            question: "What technologies were used for CyberRunner 3D?"
        },
        'site-ecommerce': {
            text: "A complete e-commerce website featuring a product catalog and interactive web UI.",
            question: "What features does his e-commerce site include?"
        },
        'android-vols': {
            text: "An Android mobile app built for managing and tracking flights.",
            question: "What features does the Android flight app offer?"
        },
        'dashboard-meteo': {
            text: "A weather dashboard connected to an API for real-time forecasts.",
            question: "How does his API-connected weather dashboard work?"
        },
        'formulaire-auth': {
            text: "A secure web authentication and form module.",
            question: "How is his authentication form secured?"
        },
        'agent-ia-catholique': {
            text: "A specialized conversational AI agent with document retrieval.",
            question: "Can you tell me about his personal AI Agent project?"
        },
        'plateforme-multi-agents-ia': {
            text: "A multi-agent platform orchestrated with LangGraph, MCP, FastAPI, and Hybrid RAG to analyze and summarize articles.",
            question: "How does his Multi-Agent AI Platform work?"
        },
        'dashboard-emploi': {
            text: "This interactive dashboard explores the 2024 global Tech & AI job market with Chart.js.",
            question: "What metrics does the Tech & AI Jobs dashboard show?"
        },
        'dashboard-sante': {
            text: "An interactive health data visualization dashboard built with HTML, JS, and Chart.js.",
            question: "What does the Health dashboard visualize?"
        },
        'dashboard-economie': {
            text: "An interactive dashboard dedicated to economic indicators using Chart.js.",
            question: "What data is shown in the Economy dashboard?"
        },
        'dashboard-astro': {
            text: "An interactive astronomy data exploration dashboard built with Chart.js.",
            question: "What can you explore in the Astronomy dashboard?"
        },
        'cert-agent-ia-title': {
            text: "AI Agent certification earned on Hugging Face in October 2026.",
            question: "What does his Hugging Face AI Agent certification cover?"
        },
        'cert-claude-title': {
            text: "Claude Certificate validating skills in generative AI assistants and workflows.",
            question: "What did he validate with the Claude Certificate?"
        },
        'cert-cisco-cybersecurity-title': {
            text: "Cisco Networking Academy certification in Introduction to Cybersecurity, earned in September 2026.",
            question: "What topics does his Cisco cybersecurity certification cover?"
        },
        'cert-powerbi-title': {
            text: "Power BI certification earned on OpenClassrooms in August 2026.",
            question: "How does he use Power BI in his projects?"
        },
        'cert-cisco-ai-title': {
            text: "Cisco 'Introduction to Modern AI' certification earned in April 2026.",
            question: "What does his Introduction to Modern AI certification cover?"
        },
        'cert-cisco-data-title': {
            text: "Cisco 'Data Analytics Essentials' certification earned in April 2026.",
            question: "What skills does Data Analytics Essentials validate?"
        },
        'cert-cisco-datascience-title': {
            text: "Cisco certification in Introduction to Data Science.",
            question: "What does his Cisco Data Science certificate cover?"
        },
        'cert-cisco-python-title': {
            text: "Cisco 'Python Essentials' certification validating Python fundamentals.",
            question: "What Python level does this Cisco certification validate?"
        },
        'cert-child-protection': {
            text: "Child protection training completed on MOOCit for the Diocese of Saint-Denis in June 2025.",
            question: "In what context did he complete the child protection certification?"
        },
        'cert-sql-title': {
            text: "Certification in querying databases with SQL.",
            question: "What SQL skills has he validated?"
        },
        'cert-excel-title': {
            text: "Excel Mastery certification earned on OpenClassrooms in 2026.",
            question: "What Excel level has he certified?"
        },
        'cert-pix': {
            text: "PIX digital skills certification earned in 2024.",
            question: "What skills does his PIX certification cover?"
        },
        'cert-toeic': {
            text: "TOEIC (Test of English for International Communication) certification earned in 2022.",
            question: "What is his certified English level on the TOEIC?"
        },
        'cert-caces': {
            text: "CACES safety operation certificate earned in July 2022.",
            question: "Which CACES certificate did Steve earn in 2022?"
        },
        'cert-ket': {
            text: "Cambridge KET (Key English Test) certification earned in 2018.",
            question: "Which Cambridge certification did he earn in 2018?"
        },
        'cert-flyers-title': {
            text: "Cambridge English Flyers certification earned in June 2016.",
            question: "When did he earn Cambridge English Flyers?"
        },
        'cert-movers-title': {
            text: "Cambridge English Movers certification earned in December 2014.",
            question: "When did he earn Cambridge English Movers?"
        },
        'cert-starters-title': {
            text: "Cambridge English Starters certification earned in June 2013.",
            question: "When did he earn Cambridge English Starters?"
        },

        // --- SKILLS ---
        'skill-personal': {
            text: "This radar shows Steve's personal skills, including self-evaluation and target goals.",
            question: "What are Steve's key personal skills and qualities?"
        },
        'skill-data': {
            text: "In Data, Steve works with Python, SQL, Power BI, Excel, and data analysis pipelines.",
            question: "Which Data skills does Steve use in his projects?"
        },
        'skill-web': {
            text: "In Web development, he builds with HTML, CSS, JavaScript, PHP, React, and Node.js.",
            question: "Which Web projects has Steve built?"
        },
        'skill-app': {
            text: "In application development, Steve codes in Python, Java, Kotlin, and C++.",
            question: "What applications has Steve developed?"
        },
        'skill-ai': {
            text: "In Artificial Intelligence, he works with OpenAI, RAG, MCP, LLMs, Mistral AI, and generative AI.",
            question: "How does Steve implement RAG and LLMs?"
        },
        'skill-project-management': {
            text: "For project management, Steve uses GANTT charts and JIRA.",
            question: "How does Steve manage projects with JIRA and GANTT?"
        },
        'skill-db': {
            text: "For databases, he works with SQL, PostgreSQL, MySQL, and vector databases.",
            question: "Which databases does Steve work with?"
        },
        'skill-network': {
            text: "In networking, Steve built strong foundations through his BTS Digital Systems and Cisco certifications.",
            question: "What are Steve's networking skills?"
        },
        'skill-system': {
            text: "In systems administration, he works with Linux, Windows, and Docker environments.",
            question: "Which systems and DevOps tools does Steve use?"
        },
        'skill-hardware': {
            text: "His STI2D and BTS Digital Systems background gave him hardware and electronics skills.",
            question: "What is his experience with hardware and embedded systems?"
        },
        'skill-cms': {
            text: "Steve can design and manage websites using CMS platforms.",
            question: "Which CMS platforms has Steve used?"
        },
        'skill-os': {
            text: "He works daily on Windows and Linux.",
            question: "Which operating systems does Steve use?"
        },
        'skill-ide': {
            text: "His main development environments include VS Code, Jupyter, and Android Studio.",
            question: "Which IDEs and dev tools does Steve prefer?"
        },

        // --- INTERESTS ---
        'interest-volunteering-title': {
            text: "Since September 2024, Steve has been leading and supervising youth activities with the Diocese of Saint-Denis.",
            question: "Can you tell me more about Steve's volunteering with the Diocese of Saint-Denis?"
        },
        'interest-videogames-title': {
            text: "Steve is passionate about video games, especially Mario, which also inspired his game projects.",
            question: "Which video game projects has Steve created?"
        },
        'interest-sports-title': {
            text: "Steve played club tennis from 3rd to 6th grade, then badminton from 7th to 9th grade.",
            question: "What sports has Steve practiced?"
        }
    }
};
