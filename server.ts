import 'dotenv/config';
import express, { Request, Response } from 'express';
import multer from 'multer';
import mammoth from 'mammoth';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const RESUME_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    candidate_name: { type: Type.STRING },
    headline: { type: Type.STRING },
    target_role: { type: Type.STRING },
    summary: { type: Type.STRING },
    overall_score: { type: Type.INTEGER },
    benchmark_label: { type: Type.STRING },
    readiness_label: { type: Type.STRING },
    diagnostics: {
      type: Type.OBJECT,
      properties: {
        impact: { type: Type.INTEGER },
        impact_note: { type: Type.STRING },
        clarity: { type: Type.INTEGER },
        clarity_note: { type: Type.STRING },
        ats_compatibility: { type: Type.INTEGER },
        ats_note: { type: Type.STRING },
      },
      required: [
        'impact',
        'impact_note',
        'clarity',
        'clarity_note',
        'ats_compatibility',
        'ats_note',
      ],
    },
    technical_skills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    total_skills_extracted: { type: Type.INTEGER },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          period: { type: Type.STRING },
          bullets: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['role', 'company', 'location', 'period', 'bullets'],
      },
    },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          tags: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['name', 'description', 'tags'],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          degree: { type: Type.STRING },
          institution: { type: Type.STRING },
          period: { type: Type.STRING },
          gpa: { type: Type.STRING },
        },
        required: ['degree', 'institution', 'period', 'gpa'],
      },
    },
    certifications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          year: { type: Type.STRING },
        },
        required: ['name', 'year'],
      },
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    suggestions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          type: { type: Type.STRING },
          text: { type: Type.STRING },
          actionLabel: { type: Type.STRING },
          highlightTerms: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          targetCompany: { type: Type.STRING },
          skillsToAdd: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'type', 'text', 'actionLabel', 'highlightTerms'],
      },
    },
    skill_gaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          category: { type: Type.STRING },
          currentLevel: { type: Type.INTEGER },
          targetLevel: { type: Type.INTEGER },
          priority: { type: Type.STRING },
          marketDemand: { type: Type.STRING },
          recommendation: { type: Type.STRING },
        },
        required: [
          'skill',
          'category',
          'currentLevel',
          'targetLevel',
          'priority',
          'marketDemand',
          'recommendation',
        ],
      },
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          workMode: { type: Type.STRING },
          salaryRange: { type: Type.STRING },
          matchScore: { type: Type.INTEGER },
          matchedSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          missingSkills: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          whyFit: { type: Type.STRING },
          postedAgo: { type: Type.STRING },
        },
        required: [
          'id',
          'title',
          'company',
          'location',
          'workMode',
          'salaryRange',
          'matchScore',
          'matchedSkills',
          'missingSkills',
          'whyFit',
          'postedAgo',
        ],
      },
    },
    roadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          timeframe: { type: Type.STRING },
          focus: { type: Type.STRING },
          milestones: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          targetOutcome: { type: Type.STRING },
        },
        required: ['phase', 'timeframe', 'focus', 'milestones', 'targetOutcome'],
      },
    },
  },
  required: [
    'candidate_name',
    'headline',
    'target_role',
    'summary',
    'overall_score',
    'benchmark_label',
    'readiness_label',
    'diagnostics',
    'technical_skills',
    'total_skills_extracted',
    'experience',
    'projects',
    'education',
    'certifications',
    'strengths',
    'weaknesses',
    'suggestions',
    'skill_gaps',
    'opportunities',
    'roadmap',
  ],
};

const SYSTEM_INSTRUCTION_PARSE = `You are CareerX Resume Intelligence, a deterministic structured resume parser and career strategist.
Extract every section accurately from the provided resume document or text.
- Be honest, specific, and grounded strictly in the resume content.
- Compute calibrated scores (0-100) for overall_score, impact, clarity, and ats_compatibility.
- Provide concise, specific diagnostics notes.
- Provide 2-3 high-signal strengths, 2-3 concrete weaknesses, and 2-3 actionable suggestions (type must be 'skills', 'rewrite', or 'summary'; actionLabel should be 'Apply Suggestion' or 'Rewrite with AI').
- Generate 4-5 realistic skill_gaps relative to the candidate's target_role (currentLevel and targetLevel from 0-100, priority 'High'|'Medium'|'Low').
- Generate 4 realistic opportunities tailored to the candidate's actual background and skills.
- Generate a 3-phase career roadmap tailored to elevating the candidate toward their next career milestone.`;

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: raw };
  }
  if (raw.includes('403') || raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Invalid or unauthorized Gemini API key. Please verify your key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message: raw || 'Unexpected server error while calling Gemini API.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Parse uploaded PDF / DOCX / TXT resume or raw text
  app.post('/api/resume/parse', upload.single('file'), async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const ai = getGeminiClient();
      const targetRole = (req.body?.targetRole as string) || '';
      const rawText = (req.body?.rawText as string) || '';

      let filename = (req.body?.fileName as string) || 'Uploaded_Resume.txt';
      let sizeKb = rawText ? Math.max(1, Math.round(Buffer.byteLength(rawText, 'utf8') / 1024)) : 12;
      let extractedRawText = rawText;

      const contentsParts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

      if (req.file) {
        filename = req.file.originalname;
        sizeKb = Math.max(1, Math.round(req.file.size / 1024));
        const ext = path.extname(req.file.originalname).toLowerCase();

        if (ext === '.pdf' || req.file.mimetype === 'application/pdf') {
          contentsParts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: req.file.buffer.toString('base64'),
            },
          });
          contentsParts.push({
            text: `Parse this PDF resume into the complete CareerX structured schema.${targetRole ? ` Target role focus: ${targetRole}.` : ''}`,
          });
        } else if (
          ext === '.docx' ||
          req.file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ) {
          const result = await mammoth.extractRawText({ buffer: req.file.buffer });
          extractedRawText = result.value;
          if (!extractedRawText.trim()) {
            res.status(400).json({ error: 'Could not extract readable text from the DOCX file.' });
            return;
          }
          contentsParts.push({
            text: `Parse the following DOCX resume text into the complete CareerX structured schema.${targetRole ? ` Target role focus: ${targetRole}.` : ''}\n\n${extractedRawText}`,
          });
        } else {
          extractedRawText = req.file.buffer.toString('utf8');
          contentsParts.push({
            text: `Parse the following resume text into the complete CareerX structured schema.${targetRole ? ` Target role focus: ${targetRole}.` : ''}\n\n${extractedRawText}`,
          });
        }
      } else if (rawText.trim()) {
        contentsParts.push({
          text: `Parse the following resume text into the complete CareerX structured schema.${targetRole ? ` Target role focus: ${targetRole}.` : ''}\n\n${rawText}`,
        });
      } else {
        res.status(400).json({ error: 'Please upload a PDF, DOCX, TXT file or provide resume text.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts: contentsParts },
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_PARSE,
          responseMimeType: 'application/json',
          responseSchema: RESUME_RESPONSE_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const parseDurationSec = ((Date.now() - startedAt) / 1000).toFixed(1);

      res.json({
        data: parsed,
        meta: {
          filename,
          sizeKb,
          parseDurationSec,
          rawText: extractedRawText || undefined,
        },
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Re-analyze current structured resume data
  app.post('/api/resume/reanalyze', async (req: Request, res: Response) => {
    const startedAt = Date.now();
    try {
      const ai = getGeminiClient();
      const { resumeData, targetRole } = req.body as {
        resumeData?: Record<string, unknown>;
        targetRole?: string;
      };

      if (!resumeData) {
        res.status(400).json({ error: 'Missing resumeData payload.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Re-evaluate and refresh the diagnostics, ATS score, strengths, weaknesses, actionable suggestions, skill gaps, matched opportunities, and roadmap for this structured resume.${targetRole ? ` Target role: ${targetRole}.` : ''}\n\nResume JSON:\n${JSON.stringify(resumeData)}`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_PARSE,
          responseMimeType: 'application/json',
          responseSchema: RESUME_RESPONSE_SCHEMA,
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const parseDurationSec = ((Date.now() - startedAt) / 1000).toFixed(1);

      res.json({
        data: parsed,
        parseDurationSec,
      });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Apply an AI improvement suggestion or rewrite a resume bullet
  app.post('/api/resume/apply-suggestion', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { resumeData, suggestion } = req.body as {
        resumeData?: Record<string, unknown>;
        suggestion?: {
          id: string;
          type: string;
          text: string;
          targetCompany?: string;
          skillsToAdd?: string[];
        };
      };

      if (!resumeData || !suggestion) {
        res.status(400).json({ error: 'Missing resumeData or suggestion payload.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Apply the following improvement suggestion to the candidate's resume and return the updated full resume JSON with recalculated scores and diagnostics.
Suggestion to apply: ${JSON.stringify(suggestion)}
Current Resume JSON: ${JSON.stringify(resumeData)}
Instructions:
- If suggestion.type is 'skills', add the recommended skills into technical_skills (avoid duplicates) and update total_skills_extracted.
- If suggestion.type is 'rewrite', enhance the relevant experience bullets (especially for ${suggestion.targetCompany || 'recent roles'}) with crisp quantified metrics while staying realistic and faithful to the role.
- If suggestion.type is 'summary', refine the executive summary.
- Recalculate overall_score and diagnostics honestly (+2 to +6 points where appropriate).
- Keep all other existing experience, projects, education, and certifications intact.`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION_PARSE,
          responseMimeType: 'application/json',
          responseSchema: RESUME_RESPONSE_SCHEMA,
        },
      });

      const updated = JSON.parse((response.text ?? '{}').trim());
      res.json({ data: updated });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Search/refresh tailored job opportunities
  app.post('/api/career/opportunities', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { resumeData, query, workMode } = req.body as {
        resumeData?: Record<string, unknown>;
        query?: string;
        workMode?: string;
      };

      if (!resumeData) {
        res.status(400).json({ error: 'Missing resumeData payload.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Generate 6 realistic, current-market job opportunities tailored to this candidate's resume.${query ? ` Search filter/role focus: "${query}".` : ''}${workMode && workMode !== 'All' ? ` Preferred work mode: ${workMode}.` : ''}
Candidate Profile: ${JSON.stringify({
          headline: resumeData.headline,
          skills: resumeData.technical_skills,
          experience: resumeData.experience,
        })}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              opportunities: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    company: { type: Type.STRING },
                    location: { type: Type.STRING },
                    workMode: { type: Type.STRING },
                    salaryRange: { type: Type.STRING },
                    matchScore: { type: Type.INTEGER },
                    matchedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    whyFit: { type: Type.STRING },
                    postedAgo: { type: Type.STRING },
                  },
                  required: [
                    'id',
                    'title',
                    'company',
                    'location',
                    'workMode',
                    'salaryRange',
                    'matchScore',
                    'matchedSkills',
                    'missingSkills',
                    'whyFit',
                    'postedAgo',
                  ],
                },
              },
            },
            required: ['opportunities'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{"opportunities":[]}').trim());
      res.json(parsed);
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // Company Intelligence deep dive
  app.post('/api/career/company-intel', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { companyName, resumeData } = req.body as {
        companyName?: string;
        resumeData?: Record<string, unknown>;
      };

      if (!companyName?.trim()) {
        res.status(400).json({ error: 'Company name is required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Provide a structured Company Intelligence dossier for "${companyName}" evaluated against this candidate profile:
${JSON.stringify({
  candidate_name: resumeData?.candidate_name,
  target_role: resumeData?.target_role,
  technical_skills: resumeData?.technical_skills,
  experience: resumeData?.experience,
})}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              company: { type: Type.STRING },
              sector: { type: Type.STRING },
              headquarters: { type: Type.STRING },
              engineeringSize: { type: Type.STRING },
              aiMaturity: { type: Type.STRING },
              techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
              cultureSignals: { type: Type.ARRAY, items: { type: Type.STRING } },
              interviewProcess: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    stage: { type: Type.STRING },
                    focus: { type: Type.STRING },
                    duration: { type: Type.STRING },
                  },
                  required: ['stage', 'focus', 'duration'],
                },
              },
              compensationBand: { type: Type.STRING },
              candidateFitSummary: { type: Type.STRING },
              fitScore: { type: Type.INTEGER },
            },
            required: [
              'company',
              'sector',
              'headquarters',
              'engineeringSize',
              'aiMaturity',
              'techStack',
              'cultureSignals',
              'interviewProcess',
              'compensationBand',
              'candidateFitSummary',
              'fitScore',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      res.json({ profile: parsed });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  // AI Career Assistant chat
  app.post('/api/career/assistant', async (req: Request, res: Response) => {
    try {
      const ai = getGeminiClient();
      const { message, history, resumeData } = req.body as {
        message?: string;
        history?: { role: 'user' | 'assistant'; content: string }[];
        resumeData?: Record<string, unknown>;
      };

      if (!message?.trim()) {
        res.status(400).json({ error: 'Message cannot be empty.' });
        return;
      }

      const conversationContext = (history || [])
        .slice(-8)
        .map((m) => `${m.role === 'user' ? 'Candidate' : 'CareerX Assistant'}: ${m.content}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Candidate Resume Context:
${JSON.stringify({
  candidate_name: resumeData?.candidate_name,
  target_role: resumeData?.target_role,
  overall_score: resumeData?.overall_score,
  diagnostics: resumeData?.diagnostics,
  technical_skills: resumeData?.technical_skills,
  experience: resumeData?.experience,
  weaknesses: resumeData?.weaknesses,
})}

Recent Conversation:
${conversationContext}

Candidate Question: ${message}`,
        config: {
          systemInstruction:
            'You are the CareerX AI Career Assistant. Give sharp, practical, actionable career, resume optimization, interview prep, and salary negotiation advice grounded directly in the candidate resume data provided. Keep responses concise, structured, and easy to scan without fluff.',
        },
      });

      res.json({ reply: response.text ?? 'Unable to generate a response.' });
    } catch (err) {
      const { status, message } = formatGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerX server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
