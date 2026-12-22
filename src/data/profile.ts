export const name = "Vijay Singh Bisht",
  email = "vijaybisht72004@gmail.com",
  github = "https://github.com/BeastVJ",
  linkedin = "https://www.linkedin.com/in/beastvijay/";
export const bio =
  "I’m a computer science engineering student at Graphic Era Hill University in Uttarakhand. I build full-stack applications, explore machine learning and design distributed backend systems. I’m looking for software engineering and AI opportunities.";
export const facts = {
  Experience: [
    "Aug – Sep 2026 · Data Analytics with AI Intern, IBM SkillsBuild",
    "Completed a virtual internship with BharatCares in collaboration with AICTE. I cleaned and analyzed synthetic student data, implemented regression and classification with scikit-learn, and applied K-means clustering. I built a Streamlit prediction interface and a Power BI dashboard.",
  ],
  Education: [
    "2024 – 2027 (expected) · B.Tech in Computer Science & Engineering · Graphic Era Hill University · 7.72/10 CGPA",
    "2021 – 2024 · Diploma in Computer Science & Engineering · Graphic Era Hill University · 8.74/10 CGPA",
  ],
  Achievements: [
    "Solved 500+ DSA problems on LeetCode and GeeksforGeeks.",
    "Secured runner-up positions in 3+ inter-college hackathons.",
  ],
  Certifications: [
    "AWS Academy Cloud Foundations",
    "Software Engineering Virtual Experience — Forage",
    "GeeksforGeeks Technical Certification",
  ],
};
export const skills = {
  Languages: "C++, Java, Python, JavaScript, TypeScript, SQL",
  Frontend: "React, Next.js",
  Backend: "Node.js, Express.js, Flask, FastAPI",
  Databases: "PostgreSQL, MongoDB, MySQL, Redis",
  "AI & analytics":
    "Machine Learning, scikit-learn, Predictive Analytics, EDA, Data Preprocessing, Streamlit, Power BI, Data Visualization",
  Tools: "Git, GitHub, Docker, Postman, VS Code, AWS",
  "Computer science":
    "Data Structures & Algorithms, OOP, DBMS, Operating Systems, Computer Networks, Distributed Systems",
};
export const roles = [
  "Software Developer",
  "Full-Stack Developer",
  "AI/ML Enthusiast",
];
export const resume = {
  url: "/resume.pdf",
  download: "Vijay-Singh-Bisht.pdf",
  pages: ["/resume-page-1-v2.webp"],
};
export const community = [
  {
    title: "Monastery360",
    context: "Smart India Hackathon 2025 · Problem ID 25061",
    summary:
      "Team proposal for exploring Sikkim’s monasteries through 360° tours, multilingual audio and travel information.",
  },
];
export type Project = {
  id: string;
  title: string;
  category: string;
  subtitle: string;
  date?: string;
  stack: string;
  repo?: string;
  url?: string;
  screenshot?: string;
  simulator?: number;
  problem: string;
  work: string;
  path: string[];
  result: string;
  limit: string;
  features: string[];
};

export const projects: Project[] = [
  {
    id: "flowshield",
    simulator: 0,
    features: [
      "Five rate-limiting algorithms",
      "Atomic Redis counters",
      "Real-time analytics dashboard",
    ],
    title: "FlowShield",
    category: "Systems",
    subtitle: "Distributed rate limiter",
    date: "Jan – Feb 2025",
    stack:
      "TypeScript, Redis, PostgreSQL, Docker, Redis Lua, Distributed Systems",
    repo: github + "/FlowShield",
    url: "https://flowshield07.onrender.com",
    problem:
      "How can multiple service instances enforce a shared request limit under load?",
    work: "I implemented five rate-limiting algorithms, optimized Redis-backed request processing, and used Redis Lua for atomic counter updates. I added Docker deployment and a real-time dashboard to monitor request metrics.",
    path: ["Request", "TypeScript limiter", "Redis Lua", "Allow / 429"],
    result: "Tested request throughput and latency under load, with a live dashboard for monitoring.",
    limit:
      "Load tests cover specific traffic patterns. A useful next test would compare burst traffic across all five algorithms.",
  },
  {
    id: "chronogen",
    simulator: 1,
    features: [
      "Semester planning",
      "Substitute management",
      "Exam scheduling",
      "Three user roles",
    ],
    title: "ChronoGen",
    category: "Full stack",
    subtitle: "Intelligent timetable generator",
    date: "Mar – Apr 2026",
    stack: "React, Node.js, Express.js, MongoDB, Genetic Algorithm",
    repo: github + "/ChronoGen-AI-Timetable-Generator",
    url: "https://chronogen7.vercel.app/login",
    problem:
      "Faculty, rooms and classes compete for the same slots. Manual changes can introduce new conflicts.",
    work: "I led a four-member team that built a timetable optimizer using a hybrid genetic algorithm. I designed REST APIs and MongoDB schemas for five or more entities and built semester planning, substitute management, exam scheduling, and authentication for three roles.",
    path: ["React", "Express API", "Scheduler", "MongoDB"],
    result:
      "Built scheduling tools that account for faculty, room, and course constraints and support three user roles.",
    limit:
      "Some conflicts remain. A next step would be explaining which constraint prevents a valid assignment.",
  },
  {
    id: "farmassist",
    simulator: 2,
    features: [
      "Crop recommendations",
      "Pest alerts",
      "Government schemes",
      "Login and authentication",
    ],
    title: "FarmAssist",
    category: "AI & ML",
    subtitle: "Smart agriculture platform",
    date: "Apr – May 2025",
    stack: "React, Flask, MongoDB, Machine Learning, JWT",
    repo: github + "/farm-assist",
    url: "https://farm-assist7.onrender.com/login",
    problem:
      "Farmers need recommendations, pest alerts and scheme information without searching across multiple sources.",
    work: "In a three-person team I built React interfaces and Flask services connecting 4+ ML workflows. I integrated JWT authentication, recommendations, alerts and government scheme information.",
    path: ["React", "Flask API", "ML workflows", "Recommendations"],
    result: "Integrated four or more machine learning workflows with farmer-facing tools.",
    limit:
      "Test usage does not measure prediction accuracy. Regional field validation would help assess reliability.",
  },
  {
    id: "student-performance",
    title: "Student Performance Prediction & Analytics",
    category: "AI & ML",
    subtitle: "IBM SkillsBuild internship capstone",
    stack: "Python, scikit-learn, Streamlit, Power BI",
    repo: github + "/StudentPerformancePrediction",
    problem:
      "Explore how student indicators relate to exam scores and performance levels.",
    work: "I developed regression, classification and K-Means clustering workflows, a Streamlit prediction interface and a Power BI dashboard.",
    path: [
      "Synthetic data",
      "Preprocessing",
      "Modeling",
      "Streamlit and Power BI",
    ],
    features: [
      "Score prediction",
      "Performance classification",
      "Student clustering",
      "Dashboard insights",
    ],
    result:
      "Delivered a prediction interface and analytics dashboard using synthetic data.",
    limit:
      "Synthetic data cannot establish performance on real student populations. A next step is evaluation on appropriately governed real-world data.",
  },
  {
    id: "digit-recognition",
    title: "Handwritten Digit Recognition",
    category: "AI & ML",
    subtitle: "CNN classification with live OpenCV input",
    stack: "Python, Keras, CNN, OpenCV, MNIST",
    problem: "Recognize handwritten digits from a camera input.",
    work: "I trained a CNN on MNIST and integrated the classifier with an OpenCV interface for real-time input.",
    path: [
      "Camera input",
      "Preprocessing",
      "CNN classifier",
      "Digit prediction",
    ],
    features: ["MNIST training", "Real-time input", "Digit classification"],
    result: "The portfolio reports 98% MNIST accuracy.",
    limit:
      "MNIST accuracy does not measure performance across lighting and handwriting styles. A next step is evaluating camera inputs separately.",
  },
  {
    id: "book-store",
    title: "Book Store",
    category: "Full stack",
    subtitle: "MERN book catalog with role-based access",
    stack: "React, Node.js, Express, MongoDB, JWT",
    problem:
      "Make it easy to browse a catalog while restricting editing to administrators.",
    work: "I built catalog search and browse, JWT authentication, and administrator controls for adding and deleting books.",
    path: ["React", "Express API", "Role checks", "MongoDB"],
    features: [
      "Book search",
      "JWT authentication",
      "Administrator catalog controls",
    ],
    result: "Built a searchable catalog and role-based catalog management.",
    limit: "A next step is adding an audit trail for catalog edits.",
  },
];
export const labels = [
  "About Me",
  "Projects",
  "Skills",
  "Experience",
  "Education",
  "Achievements",
  "Certifications",
  "Terminal",
  "Playground",
  "GitHub",
  "Ask Vijay AI",
  "Resume",
  "Contact",
  "Settings",
  "All Apps",
  "Community",
] as const;
export type App = (typeof labels)[number];
export const sections = {
  ...facts,
  "About Me": [bio],
  Skills: Object.values(skills),
  Projects: projects.map((p) => Object.values(p).join(" ")),
  Contact: [email, linkedin, github],
  Community: community.map((item) =>
    [item.title, item.context, item.summary].join(" · "),
  ),
  Resume: ["Résumé CV PDF download professional experience education skills"],
};
export const context = {
  name,
  bio,
  email,
  github,
  linkedin,
  skills,
  facts,
  projects,
  community,
  roles,
};
