import type { Branch } from "@/lib/constants";

export interface DomainStage {
  stage: string;
  skills: string[];
}

export interface CareerDomainRoadmap {
  id: string;
  name: string;
  summary: string;
  targetRoles: string[];
  stages: DomainStage[];
}

export const DOMAIN_ROADMAPS: Record<Branch, CareerDomainRoadmap[]> = {
  CSE: [
    {
      id: "cse-swe",
      name: "Software Engineering",
      summary: "Core computer science, algorithms, and scalable system design for product engineering roles.",
      targetRoles: ["SDE-1", "Software Engineer", "Systems Developer"],
      stages: [
        { stage: "Foundation", skills: ["C++", "Java", "Git", "DSA"] },
        { stage: "Core Engineering", skills: ["SQL", "PostgreSQL", "OOP", "Operating Systems", "Computer Networks"] },
        { stage: "Production Mastery", skills: ["System Design", "Unit Testing", "Docker", "CI/CD"] },
      ],
    },
    {
      id: "cse-fullstack",
      name: "Full-Stack Development",
      summary: "End-to-end web application engineering across modern UI, APIs, databases, and deployment.",
      targetRoles: ["Full-Stack Developer", "Product Engineer"],
      stages: [
        { stage: "Foundation", skills: ["HTML", "CSS", "JavaScript", "Git"] },
        { stage: "Core Stack", skills: ["TypeScript", "React", "Next.js", "PostgreSQL", "REST APIs"] },
        { stage: "Production Mastery", skills: ["Docker", "AWS", "Auth & Security", "Testing"] },
      ],
    },
    {
      id: "cse-frontend",
      name: "Frontend Development",
      summary: "Craft responsive, accessible, high-performance user interfaces and design systems.",
      targetRoles: ["Frontend Engineer", "UI Engineer"],
      stages: [
        { stage: "Foundation", skills: ["HTML", "CSS", "JavaScript", "Responsive Design"] },
        { stage: "Core UI", skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "State Management"] },
        { stage: "Production Mastery", skills: ["Accessibility (a11y)", "Web Performance", "Testing", "Design Systems"] },
      ],
    },
    {
      id: "cse-backend",
      name: "Backend Development",
      summary: "Design resilient APIs, distributed services, databases, and high-throughput backends.",
      targetRoles: ["Backend Engineer", "API Developer"],
      stages: [
        { stage: "Foundation", skills: ["Java", "Python", "SQL", "Git"] },
        { stage: "Core Services", skills: ["Spring Boot", "FastAPI", "PostgreSQL", "REST & GraphQL", "Redis"] },
        { stage: "Production Mastery", skills: ["Docker", "Microservices", "Message Queues", "AWS"] },
      ],
    },
    {
      id: "cse-startup",
      name: "Startup & Product Building",
      summary: "Ship MVPs rapidly, validate with real users, and iterate on full-stack SaaS or AI products.",
      targetRoles: ["Founding Engineer", "Technical Founder", "Indie Builder"],
      stages: [
        { stage: "Rapid Prototyping", skills: ["TypeScript", "React", "Next.js", "Tailwind CSS"] },
        { stage: "Backend & Data", skills: ["PostgreSQL", "Supabase", "Python", "AI APIs"] },
        { stage: "Launch & Growth", skills: ["Product Analytics", "Payments", "Deployment", "User Research"] },
      ],
    },
  ],
  IT: [
    {
      id: "it-fullstack",
      name: "Full-Stack Web Engineering",
      summary: "Build modern enterprise and consumer web platforms from database schema to frontend UI.",
      targetRoles: ["Full-Stack Developer", "Web Engineer"],
      stages: [
        { stage: "Foundation", skills: ["HTML", "CSS", "TypeScript", "Git"] },
        { stage: "Core Stack", skills: ["React", "Next.js", "FastAPI", "PostgreSQL"] },
        { stage: "Production Mastery", skills: ["Docker", "AWS", "CI/CD", "Monitoring"] },
      ],
    },
    {
      id: "it-cloud-devops",
      name: "Cloud & DevOps Engineering",
      summary: "Automate infrastructure, container orchestration, and reliable cloud deployments.",
      targetRoles: ["DevOps Engineer", "Cloud Engineer", "SRE"],
      stages: [
        { stage: "Foundation", skills: ["Linux", "Networking", "Git", "Python"] },
        { stage: "Core Infra", skills: ["Docker", "Kubernetes", "AWS", "CI/CD"] },
        { stage: "Production Mastery", skills: ["Terraform", "Observability", "Security Hardening"] },
      ],
    },
    {
      id: "it-cybersecurity",
      name: "Cybersecurity & AppSec",
      summary: "Secure web applications, networks, and cloud infrastructure against real-world threats.",
      targetRoles: ["Security Analyst", "AppSec Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Linux", "Computer Networks", "Python", "SQL"] },
        { stage: "Core Security", skills: ["OWASP Top 10", "Auth & OAuth2", "Cryptography", "Burp Suite"] },
        { stage: "Production Mastery", skills: ["Penetration Testing", "SIEM", "Cloud Security"] },
      ],
    },
    {
      id: "it-enterprise",
      name: "Enterprise Backend & QA",
      summary: "Develop reliable enterprise services with strong automated testing and database tuning.",
      targetRoles: ["Java Developer", "QA Automation Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Java", "SQL", "Git", "DSA"] },
        { stage: "Core Systems", skills: ["Spring Boot", "PostgreSQL", "REST APIs", "Automated Testing"] },
        { stage: "Production Mastery", skills: ["Docker", "Performance Testing", "CI/CD"] },
      ],
    },
  ],
  "AI&DS": [
    {
      id: "aids-ml",
      name: "Machine Learning Engineering",
      summary: "Build, evaluate, and ship classical ML models for prediction, ranking, and classification.",
      targetRoles: ["ML Engineer", "Data Scientist"],
      stages: [
        { stage: "Foundation", skills: ["Python", "SQL", "Git", "Linear Algebra & Stats"] },
        { stage: "Core ML", skills: ["NumPy & Pandas", "Scikit-Learn", "Feature Engineering", "Machine Learning"] },
        { stage: "Production Mastery", skills: ["Docker", "FastAPI", "Model Evaluation", "MLflow"] },
      ],
    },
    {
      id: "aids-dl-genai",
      name: "Deep Learning & GenAI",
      summary: "Train neural networks and build production LLM/RAG applications with modern AI stacks.",
      targetRoles: ["AI Engineer", "GenAI Developer", "NLP Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Python", "Machine Learning", "SQL"] },
        { stage: "Core Deep Learning", skills: ["PyTorch", "Transformers", "Computer Vision", "NLP"] },
        { stage: "GenAI Systems", skills: ["LLM Fine-Tuning", "RAG", "Vector Databases", "FastAPI"] },
      ],
    },
    {
      id: "aids-data-eng",
      name: "Data Engineering & Analytics",
      summary: "Architect scalable data pipelines, warehouses, and analytics systems.",
      targetRoles: ["Data Engineer", "Analytics Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Python", "SQL", "PostgreSQL", "Git"] },
        { stage: "Core Pipelines", skills: ["ETL Pipelines", "Apache Spark", "Data Modeling", "Airflow"] },
        { stage: "Production Mastery", skills: ["AWS", "Docker", "Data Warehousing", "BI Dashboards"] },
      ],
    },
    {
      id: "aids-mlops",
      name: "MLOps & AI Infrastructure",
      summary: "Deploy, scale, and monitor ML models reliably in production cloud environments.",
      targetRoles: ["MLOps Engineer", "AI Platform Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Python", "Linux", "Docker", "Git"] },
        { stage: "Core Serving", skills: ["Kubernetes", "AWS", "FastAPI", "CI/CD"] },
        { stage: "Production Mastery", skills: ["Model Serving", "Drift Monitoring", "GPU Optimization"] },
      ],
    },
  ],
  "E&TC": [
    {
      id: "etc-embedded",
      name: "Embedded Systems & Firmware",
      summary: "Design bare-metal and RTOS firmware for microcontrollers and industrial hardware.",
      targetRoles: ["Embedded Software Engineer", "Firmware Engineer"],
      stages: [
        { stage: "Foundation", skills: ["C", "Digital Electronics", "Microcontrollers"] },
        { stage: "Core Firmware", skills: ["Embedded Systems", "C++", "UART / SPI / I2C", "RTOS"] },
        { stage: "Production Mastery", skills: ["ARM Cortex", "PCB Design", "Hardware Debugging"] },
      ],
    },
    {
      id: "etc-iot",
      name: "IoT & Edge Computing",
      summary: "Connect smart sensors and edge devices to real-time cloud dashboards and analytics.",
      targetRoles: ["IoT Engineer", "Edge Systems Developer"],
      stages: [
        { stage: "Foundation", skills: ["C", "Python", "Git", "Networking"] },
        { stage: "Core IoT", skills: ["IoT", "Embedded Systems", "ESP32 / Raspberry Pi", "MQTT"] },
        { stage: "Production Mastery", skills: ["Cloud Telemetry", "REST APIs", "Edge AI"] },
      ],
    },
    {
      id: "etc-vlsi",
      name: "VLSI & Digital Design",
      summary: "Design, simulate, and verify digital integrated circuits and FPGA architectures.",
      targetRoles: ["RTL Design Engineer", "VLSI Verification Engineer"],
      stages: [
        { stage: "Foundation", skills: ["Digital Electronics", "CMOS Fundamentals", "C"] },
        { stage: "Core HDL", skills: ["Verilog", "VHDL", "MATLAB", "FPGA Prototyping"] },
        { stage: "Production Mastery", skills: ["Static Timing Analysis", "SystemVerilog", "UVM"] },
      ],
    },
    {
      id: "etc-robotics",
      name: "Robotics & Signal Processing",
      summary: "Combine control theory, DSP, and embedded compute for autonomous robotic systems.",
      targetRoles: ["Robotics Engineer", "DSP Engineer"],
      stages: [
        { stage: "Foundation", skills: ["C", "Python", "MATLAB"] },
        { stage: "Core Control", skills: ["Control Systems", "Signal Processing", "Sensor Fusion"] },
        { stage: "Production Mastery", skills: ["ROS", "Computer Vision", "Embedded Linux"] },
      ],
    },
  ],
};
