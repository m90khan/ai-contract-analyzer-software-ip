# AI-Powered Contract & Chat RAG Assistant - Software IP Focused

**KR8V**  
Privacy-focused | Local-first capable | Legal Tech Documentation

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

<p align="center">
  <img src="public/overview.png" alt="AI-Powered Contract & Chat RAG Assistant Overview" width="800"/>
  <br/>
  <em>Overview of the interface: Contract Heatmap + Chat RAG in action</em>
</p>

## Overview

This is a **Retrieval-Augmented Generation (RAG)** AI assistant designed to help professionals quickly understand, analyze, and interact with complex documents — especially contracts, medical summaries, technical manuals, and internal knowledge bases.

Key capabilities:

- **Contract Heatmaps** — visual risk highlighting of clauses (low / medium / high severity)
- **Chat-based document Q&A** — ask questions about uploaded PDFs, texts, policies, etc.
- **PDF & complex document extraction** — including OCR fallback when needed
- **Plain-language simplification** — convert legal/medical/technical jargon into understandable text

Built with a focus on **privacy**, **speed**, and **domain usefulness** (legal, compliance, healthcare, tech).

## 🎯 Domain & Goal

**Primary domains**

- Legal & contract review
- Medical discharge summaries & reports
- Technical documentation / API specs / knowledge bases
- Compliance, policies, SOPs, reports

**Main goals**

- Drastically reduce time needed to spot risks or extract key insights
- Offer an intuitive chat + visual interface for document interaction
- Enable developers and professionals to build powerful document-aware AI quickly

## ✨ Core Features

1. **Contract Heatmap**
   - Automatically segments contract into clauses
   - Assigns risk severity (Low / Medium / High)
   - Interactive visual highlighting (payment terms, liability, indemnity, termination, etc.)

2. **Chat RAG Agent**
   - Upload one or multiple documents (PDF, TXT, …)
   - Ask natural-language questions
   - Gets accurate, context-grounded answers

3. **PDF / Text Extraction**
   - Handles multi-page PDFs, tables, scanned documents
   - Optional OCR pipeline for image-based PDFs

4. **Simplification & Summarization**
   - Converts dense legal/medical/technical language → plain English
   - Optional glossary injection for domain-specific terms

## 🛠️ How It Works – High-Level Flows

### 1. Contract Heatmap Flow

- User uploads contract PDF
  ↓
- PDF → Text extraction → Cleaning
  ↓
- Semantic chunking & embeddings → Vector DB
  ↓
- Clause detection + Risk scoring (rules or AI)
  ↓
- Interactive heatmap visualization (severity-colored segments)

### 2. Chat RAG Agent Flow

- User uploads document(s) or asks question
  ↓
- Text extraction → Chunking (500–1000 tokens)
  ↓
- Embedding → Store / Search in vector database
  ↓
- Query embedding → Retrieve top-k relevant chunks
  ↓
- LLM (Ollama / OpenAI) generates grounded answer
  ↓
- Optional: simplification / glossary step
  ↓
- Response shown in chat

## 📂 Important Files & Responsibilities

**Contract Heatmap related**

| File                                 | Responsibility                             |
| ------------------------------------ | ------------------------------------------ |
| `app/api/extract-pdf/route.ts`       | PDF → text (incl. image OCR fallback)      |
| `app/components/ContractHeatmap.tsx` | Interactive risk visualization component   |
| `lib/embeddings.ts`                  | Text → vector embeddings                   |
| `lib/riskScorer.ts`                  | Rule-based or AI-based clause risk scoring |

**Chat RAG related**

| File                    | Responsibility                                 |
| ----------------------- | ---------------------------------------------- |
| `app/api/chat/route.ts` | Main chat endpoint + RAG pipeline              |
| `lib/embeddings.ts`     | Chunk & query embedding logic                  |
| `lib/vectorDbClient.ts` | Supabase / Pinecone vector storage & retrieval |
| `lib/simplifier.ts`     | Optional response simplification               |

**.env.local**

SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_KEY=

## 🛠 Tech Stack

- **Frontend** — Next.js App Router, React, Framer Motion, Chakra UI / Shadcn UI
- **Backend** — Next.js API Routes
- **Database / Vector Store** — Supabase pgvector (or Pinecone)
- **AI** — Ollama (local) / OpenAI embeddings & chat models
- **PDF handling** — pdf-parse, pdftoimg-js (or similar)
- **Language** — TypeScript

## 🚀 Project Roadmap

| Milestone | Description                                            |
| --------- | ------------------------------------------------------ |
| **MVP**   | Basic chat RAG + contract heatmap visualization        |
| **v1.1**  | Automatic glossary + simplification pipeline           |
| **v1.2**  | Multi-document chat & improved retrieval               |
| **v2.0**  | Real-time collaboration, multi-language support        |
| **v3.0**  | Domain-specific fine-tuned models (legal/medical/tech) |

## 🌟 Future Ideas

- Real-time multi-user annotation & discussion
- Domain-adapted embeddings / fine-tuned LLMs
- Multi-LLM risk scoring ensemble
- Fuzzy + semantic + full-text hybrid search
- External API enrichment (legal precedents, guidelines…)
- User dashboard (documents, queries, risk summaries)

## 📄 License

MIT License — free for personal, internal, and commercial use.

## 🔗 Links

- 🌐 https://kr8v.agency
- 💻 Built by KR8V
