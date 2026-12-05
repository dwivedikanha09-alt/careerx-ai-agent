import { CompanyIntelProfile, ResumeIntelligenceData, UploadedFileMeta } from '../types/career';

export const DEFAULT_FILE_META: UploadedFileMeta = {
  filename: 'Alex_Morgan_Senior_ML_Engineer_2025.pdf',
  parseDurationSec: '1.4',
  sizeKb: 248,
};

export const DEFAULT_RESUME_DATA: ResumeIntelligenceData = {
  candidate_name: 'Alex Morgan',
  headline: 'Senior Machine Learning Engineer',
  target_role: 'Principal AI Engineer',
  summary:
    'Senior Machine Learning Engineer with 5+ years architecting production multi-agent RAG pipelines, low-latency LLM inference microservices, and quantitative credit-risk models.',
  overall_score: 88,
  benchmark_label: 'Top 12% Benchmark',
  readiness_label: 'Strong Match Potential',
  diagnostics: {
    impact: 84,
    impact_note: 'Strong quantified outcomes in recent roles; 2 older bullets lack metrics.',
    clarity: 92,
    clarity_note: 'Crisp hierarchy, concise bullet length, and clean section delineation.',
    ats_compatibility: 89,
    ats_note: 'Standard headings detected; 100% machine-readable text layer.',
  },
  technical_skills: [
    'Python',
    'LangChain',
    'PyTorch',
    'Pydantic',
    'Groq LPU Inference',
    'FastAPI',
    'Streamlit',
    'PostgreSQL / pgvector',
    'Docker & Kubernetes',
    'AWS SageMaker',
    'Transformers',
    'RAG Architecture',
    'TensorRT',
    'Ray Serve',
    'SQL',
    'GitHub Actions',
    'Redis',
    'OpenTelemetry',
  ],
  total_skills_extracted: 18,
  experience: [
    {
      role: 'Senior Machine Learning Engineer',
      company: 'NexusAI Systems',
      location: 'San Francisco, CA',
      period: '2022 – Present',
      bullets: [
        'Architected a multi-agent RAG pipeline using LangChain and pgvector, reducing enterprise query latency by 42%.',
        'Deployed quantized 20B-parameter LLM microservices on Groq LPU, achieving 310 tokens/sec throughput.',
      ],
    },
    {
      role: 'Data Scientist',
      company: 'FinPulse Analytics',
      location: 'New York, NY',
      period: '2020 – 2022',
      bullets: [
        'Built automated credit-risk scoring models in PyTorch, improving AUC-ROC by 6.4% across 1.2M accounts.',
      ],
    },
  ],
  projects: [
    {
      name: 'CareerX Opportunity Agent',
      description:
        'Autonomous career intelligence agent using Pydantic structured outputs and real-time market matching.',
      tags: ['LangChain', 'Streamlit'],
    },
    {
      name: 'DocuParse Schema Engine',
      description:
        'Zero-shot PDF/DOCX extractor converting unstructured financial filings into validated JSON.',
      tags: ['Pydantic', 'FastAPI'],
    },
  ],
  education: [
    {
      degree: 'M.S. in Computer Science',
      institution: 'Georgia Institute of Technology',
      period: '2018 – 2020',
      gpa: '3.92 / 4.00',
    },
  ],
  certifications: [
    {
      name: 'AWS Certified Machine Learning – Specialty',
      year: '2024',
    },
    {
      name: 'DeepLearning.AI Generative AI with LLMs',
      year: '2023',
    },
  ],
  strengths: [
    'High-demand LLM & Agentic AI stack (LangChain, Groq, Pydantic) clearly highlighted.',
    'Strong quantitative latency & throughput metrics in current Senior ML role.',
  ],
  weaknesses: [
    'Missing explicit MLOps CI/CD & observability keywords (e.g., LangSmith, MLflow).',
    'Summary section is absent—ATS systems favor a 2-line executive hook.',
  ],
  suggestions: [
    {
      id: 'sug-skills-mlops',
      type: 'skills',
      text: 'Add LangSmith & Prometheus to Technical Skills to boost Principal AI Engineer match by +7%.',
      actionLabel: 'Apply Suggestion',
      highlightTerms: ['LangSmith', 'Prometheus'],
      skillsToAdd: ['LangSmith', 'Prometheus'],
      applied: false,
    },
    {
      id: 'sug-rewrite-finpulse',
      type: 'rewrite',
      text: 'Quantify the FinPulse Analytics bullet with business revenue or risk-reduction dollar impact.',
      actionLabel: 'Rewrite with AI',
      highlightTerms: ['FinPulse Analytics'],
      targetCompany: 'FinPulse Analytics',
      applied: false,
    },
  ],
  skill_gaps: [
    {
      skill: 'LangSmith & LLM Evaluation',
      category: 'LLMOps & Observability',
      currentLevel: 48,
      targetLevel: 85,
      priority: 'High',
      marketDemand: 'Appears in 74% of Principal AI postings',
      recommendation:
        'Instrument regression eval suites and trace latency/hallucination rates across production RAG workflows.',
    },
    {
      skill: 'Prometheus & Grafana Telemetry',
      category: 'Distributed Infrastructure',
      currentLevel: 55,
      targetLevel: 82,
      priority: 'High',
      marketDemand: 'Required for high-throughput inference SLAs',
      recommendation:
        'Add token-per-second, queue depth, and KV-cache saturation dashboards for inference services.',
    },
    {
      skill: 'vLLM / Multi-Node Tensor Parallelism',
      category: 'Inference Systems',
      currentLevel: 68,
      targetLevel: 90,
      priority: 'Medium',
      marketDemand: 'Core differentiator for Staff/Principal roles',
      recommendation:
        'Document PagedAttention batching benchmarks and multi-GPU sharding trade-offs in project case studies.',
    },
    {
      skill: 'MLflow Model Registry & Governance',
      category: 'MLOps Lifecycle',
      currentLevel: 60,
      targetLevel: 80,
      priority: 'Medium',
      marketDemand: 'Standard in regulated FinTech/Enterprise AI',
      recommendation:
        'Include automated model lineage, shadow deployment gates, and drift rollback workflows.',
    },
  ],
  opportunities: [
    {
      id: 'opp-1',
      title: 'Staff Applied AI Engineer, Agentic Systems',
      company: 'Anthropic Ecosystem Partner · ScaleForge',
      location: 'San Francisco, CA',
      workMode: 'Hybrid',
      salaryRange: '$245,000 – $295,000',
      matchScore: 93,
      matchedSkills: ['Python', 'LangChain', 'Pydantic', 'RAG Architecture', 'FastAPI'],
      missingSkills: ['LangSmith'],
      whyFit:
        'Direct overlap with multi-agent RAG latency reduction (42%) and structured Pydantic extraction systems.',
      postedAgo: '2 days ago',
    },
    {
      id: 'opp-2',
      title: 'Principal ML Inference Architect',
      company: 'CerebraCloud AI',
      location: 'Remote (US)',
      workMode: 'Remote',
      salaryRange: '$260,000 – $315,000',
      matchScore: 90,
      matchedSkills: ['PyTorch', 'Groq LPU Inference', 'Docker & Kubernetes', 'Ray Serve'],
      missingSkills: ['Prometheus', 'vLLM'],
      whyFit:
        'Proven 310 tokens/sec quantized 20B LLM serving throughput aligns with low-latency inference roadmap.',
      postedAgo: '4 days ago',
    },
    {
      id: 'opp-3',
      title: 'Lead Machine Learning Engineer — Risk Intelligence',
      company: 'StripeFlow Financial',
      location: 'New York, NY',
      workMode: 'Hybrid',
      salaryRange: '$230,000 – $275,000',
      matchScore: 87,
      matchedSkills: ['PyTorch', 'Python', 'PostgreSQL / pgvector', 'AWS SageMaker'],
      missingSkills: ['MLflow'],
      whyFit:
        'Combines 1.2M-account credit-risk modeling track record at FinPulse with modern LLM orchestration.',
      postedAgo: '1 week ago',
    },
    {
      id: 'opp-4',
      title: 'Senior AI Systems Engineer — Document Intelligence',
      company: 'Vanguardia LegalTech',
      location: 'San Francisco, CA',
      workMode: 'On-site',
      salaryRange: '$215,000 – $255,000',
      matchScore: 85,
      matchedSkills: ['Pydantic', 'FastAPI', 'LangChain', 'Python'],
      missingSkills: ['LangSmith'],
      whyFit:
        'DocuParse Schema Engine mirrors core zero-shot structured document extraction pipeline needs.',
      postedAgo: '5 days ago',
    },
  ],
  roadmap: [
    {
      phase: 'Phase 01 · Immediate ATS & Impact Calibration',
      timeframe: 'Weeks 1 – 2',
      focus: 'Close critical keyword & executive framing gaps',
      milestones: [
        'Add a 2-line executive summary targeting Principal AI & Inference Systems roles.',
        'Quantify FinPulse Analytics credit-risk model impact with annual loss-prevention figures.',
        'Integrate LangSmith, Prometheus, and MLflow keywords where backed by real project depth.',
      ],
      targetOutcome: 'Lift overall resume readiness from 88 to 94+ and unlock top-5% ATS screening.',
    },
    {
      phase: 'Phase 02 · LLMOps & Evaluation Proof Artifacts',
      timeframe: 'Weeks 3 – 6',
      focus: 'Demonstrate production reliability at Principal scope',
      milestones: [
        'Publish an open-source benchmark suite comparing structured Pydantic output latency across vLLM and Groq LPU.',
        'Add automated LLM-as-a-judge regression CI/CD checks to CareerX Opportunity Agent.',
        'Instrument Prometheus + Grafana telemetry panels with p95 TTFT and throughput SLOs.',
      ],
      targetOutcome: 'Eliminate high-priority LLMOps skill gaps before Staff/Principal system design loops.',
    },
    {
      phase: 'Phase 03 · Targeted Executive Loop & Offer Calibration',
      timeframe: 'Weeks 7 – 10',
      focus: 'Convert high-match interviews into Staff/Principal offers',
      milestones: [
        'Run tailored mock architecture reviews for multi-agent RAG failure modes and cost optimization.',
        'Shortlist 8 Tier-1 AI infrastructure & FinTech ML teams with >88% profile alignment.',
        'Benchmark total compensation targets ($250K–$315K TC) using live role intelligence.',
      ],
      targetOutcome: 'Secure Principal / Staff AI Engineering offers aligned with core inference & agentic strengths.',
    },
  ],
};

export const DEFAULT_COMPANY_INTEL: CompanyIntelProfile[] = [
  {
    company: 'ScaleForge AI',
    sector: 'Enterprise Agentic Infrastructure',
    headquarters: 'San Francisco, CA',
    engineeringSize: '180 Engineers (65 ML/AI)',
    aiMaturity: 'Production Multi-Agent & Custom Eval Pipelines',
    techStack: ['Python', 'LangChain', 'Pydantic', 'PostgreSQL / pgvector', 'FastAPI', 'Kubernetes', 'LangSmith'],
    cultureSignals: [
      'High ownership engineering pods shipping directly to Fortune 500 deployments',
      'Strong emphasis on deterministic structured outputs and automated eval gates',
      'Bias toward concise technical RFCs and measurable latency SLAs',
    ],
    interviewProcess: [
      { stage: 'Technical Screen', focus: 'Python + Async API & RAG chunking architecture', duration: '45 min' },
      { stage: 'AI Systems Design', focus: 'Multi-agent orchestration, guardrails, and p95 latency budgets', duration: '60 min' },
      { stage: 'Code & Schema Deep Dive', focus: 'Pydantic validation, failure recovery, and eval harness', duration: '60 min' },
      { stage: 'Executive Fit', focus: 'Cross-functional technical leadership & roadmap scoping', duration: '45 min' },
    ],
    compensationBand: '$245K – $295K Base + Equity',
    candidateFitSummary:
      'Your multi-agent RAG latency reduction (42%) and DocuParse Pydantic engine directly address ScaleForge’s core enterprise extraction bottlenecks.',
    fitScore: 93,
  },
  {
    company: 'CerebraCloud AI',
    sector: 'Low-Latency LLM Inference Cloud',
    headquarters: 'Palo Alto, CA (Remote-Friendly)',
    engineeringSize: '240 Engineers',
    aiMaturity: 'Custom Hardware & Quantized Serving Runtime',
    techStack: ['PyTorch', 'TensorRT', 'Ray Serve', 'FastAPI', 'Docker & Kubernetes', 'Prometheus', 'C++'],
    cultureSignals: [
      'Performance-obsessed runtime team tracking tokens/sec and tail latency daily',
      'Deep systems debugging across compilers, schedulers, and distributed caches',
    ],
    interviewProcess: [
      { stage: 'Systems Coding', focus: 'Concurrency, batching queues, and memory-bounded caches', duration: '60 min' },
      { stage: 'Inference Architecture', focus: 'Quantization trade-offs, KV-cache routing, and autoscaling', duration: '60 min' },
      { stage: 'Production Incident Simulation', focus: 'Diagnosing throughput degradation under burst traffic', duration: '45 min' },
    ],
    compensationBand: '$260K – $315K Base + Equity',
    candidateFitSummary:
      'Strong fit via your 310 tokens/sec quantized 20B LLM deployment on Groq LPU; adding Prometheus telemetry metrics will strengthen your systems signal.',
    fitScore: 90,
  },
];
