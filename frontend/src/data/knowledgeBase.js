export const KNOWLEDGE_BASE = {
  profile: {
    name: "Medisetty Surya Teja",
    nickname: "Surya",
    title: "Full Stack & AI Software Engineer",
    location: "Anakapalli, Visakhapatnam, Andhra Pradesh, India",
    summary: "Final-year B.Tech Computer Science student at Vignan's Institute of Information Technology (VIIT) with an 8.7 CGPA, specializing in full-stack web and mobile engineering, multi-agent AI systems, real-time voice AI, and competitive programming (LeetCode Knight 1880, CodeChef 3-Star 1700). Interned at Let's Game Now, Ayursh, and ZORO Innovations; Competitive Programming Lead at AlgoZenith (VIIT). Open to remote Software Engineering / AI Engineering roles and paid internships.",
    education: {
      degree: "Bachelor of Technology (B.Tech) in Computer Science",
      institution: "Vignan's Institute of Information Technology (VIIT)",
      timeline: "2023 - Expected May 2027",
      cgpa: "8.7"
    }
  },

  experience: [
    {
      role: "Software Developer Intern",
      company: "Let's Game Now",
      duration: "Sep 2026 - Present",
      description: "Developing GameVault (live on Google Play Store), a cross-platform mobile marketplace built with React Native, Expo, Firebase Authentication, Cloud Firestore, and the Shopify Storefront API. Also built YouTubeBot, a live stream engagement tool for real-time chat tracking and timestamp-based esports quiz leaderboards."
    },
    {
      role: "SDE Intern",
      company: "Ayursh",
      duration: "Mar 2026 - May 2026",
      description: "Maintained and improved Django and MongoDB therapy booking workflows, resolved production HTTP 500 crashes using strict data validation and safe .get() fallbacks, and worked on converting a doctor-facing mobile application from Kotlin to Flutter."
    },
    {
      role: "Backend Developer Intern",
      company: "ZORO Innovations",
      duration: "Jul 2025 - Aug 2025",
      description: "Worked on backend RESTful API development and database integration."
    }
  ],

  skills: {
    languages: ["Python", "Java", "JavaScript", "TypeScript", "SQL", "Kotlin", "C"],
    frontend: ["React.js", "Next.js", "React Native", "Expo", "Flutter", "Tailwind CSS", "GSAP", "Rough.js", "Streamlit", "HTML5", "CSS3"],
    backend: ["Node.js", "Express.js", "FastAPI", "Django", "Socket.IO", "RESTful APIs", "Shopify Storefront API"],
    ai_and_ml: ["LangGraph", "LangChain", "RAG Systems", "Mem0", "Multi-Agent Systems", "Google Gemini AI", "LiveKit Cloud", "AssemblyAI STT", "Cartesia Sonic-3 TTS", "Microsoft Edge TTS", "TensorFlow", "Keras"],
    tools_and_cloud: ["Git", "GitHub", "GitHub Actions", "Docker", "VS Code", "Android Studio", "Postman", "Figma", "Blender", "n8n", "Vercel", "Netlify", "Render"],
    databases: ["MongoDB", "PostgreSQL", "Supabase", "Firebase Authentication", "Cloud Firestore", "AlloyDB"],
    core_competencies: [
      "Full Stack Web & Mobile Engineering",
      "Multi-Agent AI Orchestration & RAG Pipelines",
      "Real-Time Voice AI Systems",
      "Data Structures & Algorithms (DSA)",
      "Object-Oriented Design",
      "API Development & Third-Party Integration",
      "Database Query Optimization & Production Debugging",
      "Interactive Frontend & Motion Design"
    ]
  },

  competitive_programming: {
    leetcode: {
      rank: "Knight",
      peakRating: 1880,
      contests: "137+ across LeetCode, CodeChef & Codeforces",
      profileUrl: "https://leetcode.com/u/suryateja0/"
    },
    codechef: {
      stars: "3-Star",
      peakRating: 1700,
      contests: "137+ across LeetCode, CodeChef & Codeforces",
      profileUrl: "https://www.codechef.com/users/suryateja0"
    },
    leadership: "CP Lead at AlgoZenith Coding Club (VIIT) — mentors students in DSA, authors original contest problems, and speaks at technical seminars. Former Tech Lead at Unstop College Club (VIIT). Registered for ICPC Asia West Amritapuri Regional 2026 (Team RJS), HackWithInfy 2026 Round 2 Qualifier, AI for Bharat Hackathon (Hack2skill) shortlisted, Summer of AI 2025 (Viswam.AI) participant, and Mem0 Startup Program (March 2026) member."
  },

  publications: [
    {
      title: "Research Publication (IJITEST, March 2026): Deep Reinforcement Learning for Dynamic Resource Management in Ephemeral Networks",
      description: "Published in IJITEST (March 2026) on Deep Reinforcement Learning for Dynamic Resource Management in Ephemeral Networks.",
      link: "https://drive.google.com/file/d/1y7MSeaIMZ4a-TQhv_CCmpfhe6rJXEP0I/view"
    }
  ],

  projects: [
    {
      id: "usaveblood",
      name: "USaveBlood",
      category: "Voice AI / Healthcare",
      tech: ["LiveKit Cloud", "Python", "FastAPI", "React", "Gemini 2.5 Flash", "AssemblyAI Multilingual STT", "Cartesia Sonic-3 TTS", "Google Cloud Firestore"],
      description: "A voice-first urgent blood and platelet donor pre-screening desk built for fast, multilingual real-time donor eligibility screening and coordination.",
      features: ["Real-time low-latency voice screening powered by LiveKit Cloud", "Multilingual speech-to-text and natural voice synthesis", "Structured donor pre-screening and Firestore state persistence"],
      liveUrl: "https://blood-pre-screening-desk.onrender.com/",
      githubUrl: "#"
    },
    {
      id: "gamevault",
      name: "GameVault",
      category: "Mobile App / Internship",
      tech: ["React Native", "Expo", "JavaScript", "TypeScript", "Firebase Authentication", "Cloud Firestore", "Shopify Storefront API"],
      description: "A cross-platform React Native and Expo mobile marketplace built during the Software Developer Internship at Let's Game Now and published live on the Google Play Store.",
      features: ["Production mobile marketplace published on Google Play Store", "Firebase user authentication and Cloud Firestore data sync", "Product catalog and commerce integration via Shopify Storefront API"],
      liveUrl: "https://play.google.com/store/apps/details?id=com.lgn.gamevault",
      githubUrl: "#"
    },
    {
      id: "youtubebot",
      name: "YouTubeBot",
      category: "Esports Automation / Internship",
      tech: ["Python", "YouTube Live Chat Integration", "Backend Automation"],
      description: "A live stream engagement system built at Let's Game Now for tracking live YouTube chat interactions and generating accurate timestamp-based quiz leaderboards during esports broadcasts.",
      features: ["Real-time live stream chat ingestion and answer parsing", "Timestamp-based scoring and automated quiz leaderboards", "Built for high-volume live esports broadcasts"],
      liveUrl: "#",
      githubUrl: "#"
    },
    {
      id: "agent-did",
      name: "Agent D-I-D",
      category: "Multi-Agent AI / EdTech",
      tech: ["Python", "FastAPI", "React", "LangGraph", "Mem0", "Rough.js"],
      description: "An event-driven AI learning platform featuring two specialized agents—one for initial concept learning and one for targeted revision—integrated with Mem0 for persistent cross-session memory and Rough.js for dynamic hand-drawn visual feedback.",
      features: ["Two specialized AI agents for initial learning and targeted revision", "Persistent cross-session learner memory powered by Mem0", "Dynamic sketch-style visual feedback using Rough.js"],
      liveUrl: "#",
      githubUrl: "https://github.com/Karthik-25-code/AGENT-D-I-D"
    },
    {
      id: "designcritic",
      name: "DesignCritic AI (Design Review AI Chatbot)",
      category: "AI / UI-UX Auditing",
      tech: ["Python", "Streamlit", "LangGraph", "RAG", "LLMs", "Document Processing"],
      description: "A LangGraph and RAG-powered UI/UX and WCAG auditing chatbot that evaluates designs and answers interface queries using official design guidelines from Google, Apple, and Microsoft.",
      features: ["WCAG accessibility and UI/UX critique workflows", "Retrieval-Augmented Generation over official Google, Apple, and Microsoft design guidelines", "Conversational Q&A for automated design reviews"],
      liveUrl: "https://designcritic.streamlit.app/",
      githubUrl: "https://github.com/suryateja000/DesignCritic"
    },
    {
      id: "stream2pod",
      name: "Stream2Pod",
      category: "AI / Media",
      tech: ["React", "Python", "FastAPI", "Google Gemini AI", "Microsoft Edge TTS"],
      description: "An interactive platform that converts YouTube videos into podcast-style audio experiences with real-time AI-powered Q&A capabilities.",
      features: ["Automated YouTube video to podcast audio transformation", "Real-time interactive AI Q&A over video content", "Natural audio playback powered by Microsoft Edge TTS"],
      liveUrl: "#",
      githubUrl: "https://github.com/suryateja000/Stream2pod"
    },
    {
      id: "cineplus-cineclash",
      name: "CinePlus & CineClash",
      category: "Full Stack Web / Gaming",
      tech: ["React", "JavaScript", "Tailwind CSS", "TVmaze REST API", "Jikan REST API"],
      description: "A single-page movie and anime discovery web application featuring CineClash, an integrated Elo-ranking game for head-to-head title matchups.",
      features: ["Integrated Elo-ranking movie and show battle game (CineClash)", "Live catalog discovery powered by TVmaze and Jikan APIs", "Responsive single-page application architecture"],
      liveUrl: "#",
      githubUrl: "#"
    },
    {
      id: "visionvault",
      name: "VisionVault",
      category: "Full Stack Web / OCR",
      tech: ["MongoDB", "Express.js", "React", "Node.js", "OCR"],
      description: "A MERN-stack image search application enhanced with Optical Character Recognition (OCR) to extract text from uploaded images and make visual libraries searchable.",
      features: ["Automated text extraction from images using OCR", "Full-text search across uploaded visual assets", "MERN-stack storage and retrieval pipeline"],
      liveUrl: "#",
      githubUrl: "#"
    },
    {
      id: "ecotrack",
      name: "EcoTrack - Recycling App",
      category: "Mobile App / Sustainability",
      tech: ["React Native", "Node.js", "Express", "Socket.IO", "MongoDB"],
      description: "A React Native mobile app linking users and collectors to recycling centers with real-time Socket.IO tracking and QR scans for transparent recycling pickups.",
      features: ["Live tracking of recycling pickups via Socket.IO", "QR-based pickup verification", "Real-time coordination between users, collectors, and centers"],
      liveUrl: "#",
      githubUrl: "https://github.com/suryateja000/Eco-track-frontend-"
    },
    {
      id: "student-progress",
      name: "Student Progress System (Codeforces Analytics Dashboard)",
      category: "Full Stack Web / Competitive Programming",
      tech: ["React", "MongoDB", "Node.js", "Express", "Codeforces API"],
      description: "A MERN-stack analytics dashboard that tracks student Codeforces activity, automatically syncs daily progress at 2 AM, and sends automated email alerts to students inactive for 7+ days.",
      features: ["Automated daily Codeforces profile synchronization", "Student progress and rating visualization dashboard", "Automated email alerts for 7+ days of inactivity"],
      liveUrl: "https://profilesofcodeforces.netlify.app/",
      githubUrl: "https://github.com/suryateja000/Codeforces"
    },
    {
      id: "habit-tracker",
      name: "Habit Tracker Web App",
      category: "Full Stack Web",
      tech: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT Auth"],
      description: "A full-stack social habit tracking platform that helps users build consistent daily habits and stay accountable through a community of friends.",
      features: ["Social accountability and friend tracking features", "Daily habit tracking dashboard", "JWT authentication and user profiles"],
      liveUrl: "https://habit-tracker0.netlify.app/",
      githubUrl: "#"
    },
    {
      id: "answer-key-gen",
      name: "AI Answer Key Generator",
      category: "AI / EdTech",
      tech: ["Python", "Streamlit", "LangChain", "Gemini AI", "RAG"],
      description: "A Streamlit application using Gemini AI and RAG to generate accurate answer keys directly from uploaded PDF question banks.",
      features: ["PDF question bank ingestion and parsing", "RAG-grounded answer key generation", "Simple Streamlit interface built for educators"],
      liveUrl: "https://question-bank-to-answer-key.streamlit.app/",
      githubUrl: "https://github.com/suryateja000/Qb_to_Ak"
    },
    {
      id: "the-gravity-well",
      name: "The Gravity Well",
      category: "Browser Game",
      tech: ["JavaScript", "HTML5 Canvas", "CSS"],
      description: "An interactive browser-based physics game built around gravitational mechanics and orbital trajectory control.",
      features: ["Custom browser physics and gravity simulation", "Interactive trajectory mechanics and smooth game loop"],
      liveUrl: "#",
      githubUrl: "#"
    },
    {
      id: "pretty-parcel",
      name: "Pretty Parcel E-Commerce Prototype",
      category: "Frontend / E-Commerce UI",
      tech: ["React", "Tailwind CSS", "GSAP"],
      description: "A responsive e-commerce storefront prototype featuring smooth scroll animations and modern editorial UI styling.",
      features: ["GSAP-powered micro-interactions and scroll animations", "Responsive storefront and product showcase layout"],
      liveUrl: "https://the-pretty-parcel.netlify.app",
      githubUrl: "#"
    },
    {
      id: "edith-landing",
      name: "E.D.I.T.H. Smart Glasses Landing Page",
      category: "Frontend / Interactive UI",
      tech: ["React", "Tailwind CSS", "GSAP"],
      description: "An interactive sci-fi product landing page inspired by Tony Stark's E.D.I.T.H. smart glasses.",
      features: ["Interactive product showcase and HUD-inspired UI elements", "Smooth animations and responsive layout"],
      liveUrl: "https://e-d-i-t-h-ruddy.vercel.app",
      githubUrl: "#"
    },
    {
      id: "candela-redesign",
      name: "Candela Technologies Landing Page Redesign",
      category: "Frontend / UI Redesign",
      tech: ["React", "Tailwind CSS"],
      description: "A clean, modern corporate website redesign created for Candela Technologies.",
      features: ["High-contrast minimalist corporate UI", "Responsive multi-section layout"],
      liveUrl: "https://candelatech.netlify.app",
      githubUrl: "#"
    },
    {
      id: "sentiment-analyzer",
      name: "Sentiment Analyzer",
      category: "NLP / Full Stack",
      tech: ["React", "Python", "FastAPI"],
      description: "A real-time sentiment analysis web tool that evaluates text for polarity and subjectivity scores with instant visual feedback.",
      features: ["Live sentiment scoring", "Polarity and subjectivity metrics", "Visual feedback interface"],
      liveUrl: "https://monumental-axolotl-41dbde.netlify.app/",
      githubUrl: "https://github.com/suryateja000/Sentiment-analysis"
    },
    {
      id: "course-navigator",
      name: "Course Navigator",
      category: "Full Stack Web / EdTech",
      tech: ["React", "Node.js", "Express", "MongoDB"],
      description: "A web platform guiding post-12th students to academic courses with personalized suggestions tailored to their skills and interests.",
      features: ["Skill-based course recommendations", "Interactive course explorer", "Student-friendly navigation UI"],
      liveUrl: "https://suryateja000.github.io/Course-Navigator/",
      githubUrl: "https://github.com/suryateja000/Course-Navigator"
    },
    {
      id: "service-marketplace",
      name: "Service Marketplace",
      category: "Full Stack Web",
      tech: ["React", "Supabase", "PostgreSQL"],
      description: "A location-based service directory where users can post or find local services with rapid contact options for urgent needs.",
      features: ["Location-based service listings", "Real-time contact options", "Built for rapid access during urgent situations"],
      liveUrl: "https://service-market.netlify.app",
      githubUrl: "#"
    },
    {
      id: "digit-recognition",
      name: "Handwritten Digit Recognition",
      category: "Machine Learning",
      tech: ["TensorFlow", "Keras", "Python", "Jupyter"],
      description: "A real-time deep learning classifier that accurately recognizes handwritten digits, including messy inputs.",
      features: ["CNN-based digit classification", "Real-time prediction", "Robust handling of noisy or messy handwriting"],
      liveUrl: "#",
      githubUrl: "https://github.com/suryateja000/Digit-analyse"
    }
  ],

  contact: {
    email: "suryatejamedisetty000@gmail.com",
    phone: "+91 9440410212",
    linkedin: "https://www.linkedin.com/in/surya-teja-medisetty-5b62822a3/",
    github: "https://github.com/suryateja000",
    leetcode: "https://leetcode.com/u/suryateja0/",
    codechef: "https://www.codechef.com/users/suryateja0",
    portfolio: "https://suryateja0.netlify.app/"
  }
};
