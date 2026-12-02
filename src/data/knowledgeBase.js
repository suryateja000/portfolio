export const KNOWLEDGE_BASE = {
  profile: {
    name: "Medisetty Surya Teja",
    nickname: "Surya",
    title: "AI & Software Engineer | Full Stack + AI Developer",
    location: "Anakapalli, Andhra Pradesh, India",
    summary: "Passionate AI & Software Engineer pursuing B.Tech in Computer Science with strong expertise in Full Stack Web Development, React, React Native, FastAPI, LangChain/LangGraph, and Competitive Programming (LeetCode Knight, 1880 rating).",
    education: {
      degree: "Bachelor of Technology in Computer Science",
      institution: "Vignan's Institute of Information Technology (VIIT)",
      timeline: "2023 - Expected 2027",
      cgpa: "8.7"
    }
  },

  experience: [
    {
      role: "Software Development Intern",
      company: "Lets Game Now",
      duration: "Sep 2026 - Present",
      description: "Working on a React Native Expo mobile application named GameVault focusing on interactive gaming features and cross-platform mobile performance."
    },
    {
      role: "SDE Intern",
      company: "Ayursh",
      duration: "Mar 2026 - May 2026",
      description: "Contributed to software development, frontend components, and application features."
    },
    {
      role: "Backend Developer Intern",
      company: "ZORO Innovations",
      duration: "Jul 2025 - Aug 2025",
      description: "Developed and optimized backend RESTful APIs, database integrations, and server workflow automation."
    }
  ],

  skills: {
    languages: ["Python", "Java", "JavaScript", "TypeScript", "C", "SQL"],
    frontend: ["React", "React Native", "Expo", "Next.js", "Tailwind CSS", "Streamlit", "HTML5", "CSS3"],
    backend: ["Node.js", "FastAPI", "Express"],
    ai_and_ml: ["LangGraph", "LangChain", "RAG Systems", "mem0", "LLMs", "TensorFlow", "Keras"],
    tools_and_cloud: ["Git", "GitHub", "GitHub Actions", "Docker", "AWS", "Socket.io", "VS Code", "Figma", "n8n", "Vercel", "Netlify", "Render"],
    databases: ["MongoDB", "PostgreSQL", "Supabase", "AlloyDB"],
    core_competencies: [
      "Data Structures & Algorithms (DSA)",
      "Object-Oriented Programming (OOP)",
      "Multi-Agent AI Systems",
      "API Development & Integration",
      "Database Management",
      "Systematic Debugging"
    ]
  },

  competitive_programming: {
    leetcode: {
      rank: "Knight",
      peakRating: 1880,
      contests: "90+",
      profileUrl: "https://leetcode.com/u/suryateja0/"
    },
    codechef: {
      stars: "3-Star",
      peakRating: 1700,
      contests: "100+",
      profileUrl: "https://www.codechef.com/users/suryateja0"
    },
    leadership: "CP Lead at AlgoZenith College Club - Organized and conducted CP & DSA seminars as speaker."
  },

  publications: [
    {
      title: "Research Publication (IJITEST): Paper on Deep Reinforcement Learning",
      description: "Authored research paper on Deep Reinforcement Learning algorithms and applications.",
      link: "https://drive.google.com/file/d/1y7MSeaIMZ4a-TQhv_CCmpfhe6rJXEP0I/view"
    }
  ],

  projects: [
    {
      id: "gamevault",
      name: "GameVault",
      category: "Mobile",
      tech: ["React Native", "Expo", "JavaScript"],
      description: "A cross-platform React Native Expo mobile application developed at Lets Game Now during Software Development Internship.",
      features: ["Cross-platform mobile app", "Interactive gaming features", "Performance optimized UI"],
      liveUrl: "#",
      githubUrl: "#"
    },
    {
      id: "agent-did",
      name: "Agent D-I-D",
      category: "AI",
      tech: ["Python", "FastAPI", "LangGraph", "mem0", "Rough.js", "AWS"],
      description: "An event-driven AI learning architecture featuring dual personas (Jarvis and Ultron) to simulate interactive learning with persistent memory.",
      features: ["Dual persona AI simulation", "Persistent cross-session memory with mem0", "Sketch-style dynamic rendering with Rough.js"],
      liveUrl: "#",
      githubUrl: "https://github.com/Karthik-25-code/AGENT-D-I-D"
    },
    {
      id: "stream2pod",
      name: "Stream2Pod",
      category: "AI / Web",
      tech: ["React", "FastAPI", "Google Gemini AI", "Edge TTS"],
      description: "An interactive platform that transforms YouTube videos into engaging podcast experiences with real-time AI-powered Q&A.",
      features: ["YouTube video to podcast conversion", "Real-time AI Q&A capabilities", "TTS integration for seamless audio playback"],
      liveUrl: "#",
      githubUrl: "https://github.com/suryateja000/Stream2pod"
    },
    {
      id: "designcritic",
      name: "DesignCritic AI",
      category: "AI",
      tech: ["Python", "Streamlit", "LangGraph", "RAG", "LLMs"],
      description: "An AI-powered chatbot with RAG that answers design queries using official UI/UX guidelines from Google, Apple, and Microsoft.",
      features: ["Conversational QA on design guidelines", "Integration of official UI/UX specs", "Automated design review workflow"],
      liveUrl: "https://designcritic.streamlit.app/",
      githubUrl: "https://github.com/suryateja000/DesignCritic"
    },
    {
      id: "habit-tracker",
      name: "Habit Tracker Web App",
      category: "Web",
      tech: ["React", "Tailwind CSS", "Node.js", "Express", "MongoDB", "JWT"],
      description: "A full-stack social habit tracking platform that helps users build consistent habits through social accountability.",
      features: ["Social accountability network", "Daily habit tracking dashboard", "JWT secure authentication"],
      liveUrl: "https://habit-tracker0.netlify.app/",
      githubUrl: "https://github.com/suryateja000/Habit-Tracker"
    },
    {
      id: "student-progress",
      name: "Student Progress System",
      category: "Web",
      tech: ["React", "MongoDB", "Node.js", "Express", "Codeforces API"],
      description: "A MERN stack app to track student Codeforces activity, auto-updating progress daily and sending email alerts for inactive students.",
      features: ["Real-time Codeforces sync", "Daily automated cron updates", "Inactivity email notifications"],
      liveUrl: "https://profilesofcodeforces.netlify.app/",
      githubUrl: "https://github.com/suryateja000/Codeforces"
    },
    {
      id: "answer-key-gen",
      name: "AI Answer Key Generator",
      category: "AI / Web",
      tech: ["Python", "Streamlit", "LangChain", "Gemini AI"],
      description: "An intelligent Streamlit app using Gemini AI to generate structured answer keys from PDF question banks with RAG.",
      features: ["PDF question bank ingestion", "RAG-based answer generation", "Educator-focused Streamlit interface"],
      liveUrl: "https://question-bank-to-answer-key.streamlit.app/",
      githubUrl: "https://github.com/suryateja000/Qb_to_Ak"
    },
    {
      id: "ecotrack",
      name: "EcoTrack",
      category: "Mobile",
      tech: ["React Native", "Node.js", "Socket.IO", "MongoDB"],
      description: "A React Native app linking users and collectors to recycling centers with real-time tracking and QR verification.",
      features: ["Live pickup tracking with Socket.IO", "QR-based verification system", "Transparent recycling workflow"],
      liveUrl: "#",
      githubUrl: "https://github.com/suryateja000/Eco-track-frontend-"
    },
    {
      id: "sentiment-analyzer",
      name: "Sentiment Analyzer",
      category: "Web / AI",
      tech: ["React", "Python", "FastAPI"],
      description: "A real-time sentiment analysis tool evaluating text polarity and subjectivity with dynamic visual feedback.",
      features: ["Live text sentiment analysis", "Polarity & subjectivity metrics", "Instant visual feedback"],
      liveUrl: "https://monumental-axolotl-41dbde.netlify.app/",
      githubUrl: "https://github.com/suryateja000/Sentiment-analysis"
    },
    {
      id: "course-navigator",
      name: "Course Navigator",
      category: "Web",
      tech: ["React", "Node.js", "Express", "MongoDB"],
      description: "A guidance platform helping post-12th students discover academic courses tailored to their skills and interests.",
      features: ["Personalized course recommendations", "Interactive course explorer", "Intuitive student interface"],
      liveUrl: "https://suryateja000.github.io/Course-Navigator/",
      githubUrl: "https://github.com/suryateja000/Course-Navigator"
    },
    {
      id: "service-marketplace",
      name: "Service Marketplace",
      category: "Web",
      tech: ["React", "Supabase", "PostgreSQL"],
      description: "A platform to post and search services by location, enabling fast contact during urgent or critical situations.",
      features: ["Location-based service discovery", "Real-time contact integration", "Crisis-ready interface"],
      liveUrl: "https://service-market.netlify.app",
      githubUrl: "#"
    },
    {
      id: "digit-recognition",
      name: "Handwritten Digit Recognition",
      category: "AI",
      tech: ["TensorFlow", "Keras", "Python"],
      description: "Recognizes handwritten digits instantly through efficient convolutional neural network analysis.",
      features: ["Real-time digit prediction", "Robust to noisy inputs", "CNN deep learning model"],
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
