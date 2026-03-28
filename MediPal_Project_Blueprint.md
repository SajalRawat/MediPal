

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 1 of 16
MediPal
An AI-Powered Medical Report Companion for Every Patient
Project Blueprint  •  System Architecture  •  Vibe-Coder Study Guide


NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 2 of 16
## 1. Project Overview
MediPal is a web application (mobile-first design) that acts as a personal AI nurse for patients. It
reads medical diagnostic reports, strips away medical jargon, and delivers the findings in plain
language — in the patient's regional language (starting with Hindi) via text, large visual cards,
and optionally via a phone call. It is built for accessibility-first patients, including those from rural
India with limited health literacy.

## Core Problem Being Solved
● A patient in rural India receives a diagnostic report and cannot understand it
● Even simplified English/Hindi ChatGPT summaries are too dense
● There is no tool that speaks to the patient at their level, in their language, in real time

## Target User
● Primary: Patients with low health literacy, rural or semi-urban India
● Secondary: Families managing health of elderly relatives
● Tertiary: Urban users who want a smarter health dashboard



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 3 of 16
- Full Feature List (All Phases)
## Feature 1 — Report Upload & Simplified Explanation
The core feature. Patient uploads a PDF or image of their medical report. The AI reads it,
extracts all parameters, and presents each one as a large visual card.
● Big coloured cards (green = good, yellow = borderline, red = concerning)
● 2–3 lines of plain Hindi or English text per card
● Audio narration of the card text as it appears (text-to-speech)
● Language selector: Hindi, English, Marathi (expandable)

Feature 2 — AI Voice Call Agent
After a report is uploaded, the user can receive or initiate a phone call. On the call, an AI voice
agent explains the report and answers questions.
● Triggered automatically after upload OR manually by the user
● Agent has full context of the current report
● User can speak in Hindi or English; agent responds in the same language
● If unclear input: agent says 'mujhe samajh nahi aaya, kya aap dobaara bol sakte hain?'
and tries again
● Recommended tech: Twilio Voice + OpenAI Realtime API (or ElevenLabs for TTS)

## Feature 3 — Recovery Roadmap
Based on the uploaded report, the AI generates a personalised recovery roadmap — a list of
actionable suggestions ranked by priority.
● Suggestions are graded: Home remedies / Lifestyle / Doctor-required
● Based on: current report + user profile (age, weight, allergies, medications)
● Reworded for family members: 'Make sure Papa drinks more water' vs 'Drink more
water'
● Tech: Strict schema-prompted LLM call + medical knowledge base (PubMed,
MedlinePlus APIs)

## Feature 4 — Doctor Talk
A dialogue box inside the report view that tells the patient exactly what to say to their doctor at
the next visit.
● 'Tell your doctor: My haemoglobin is 9.2. Ask if I need an iron supplement.'
● Delivered in regional language
● If call feature is active, this is also read out during the call


NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 4 of 16
## Feature 5 — Further Tests Recommender
The AI scans the report for patterns that correlate with known diseases and warns the user
early.
● Confidence/risk score displayed (Low / Medium / High risk)
● 'Based on your report, you have a moderate risk for Type 2 Diabetes. Consider getting
HbA1c tested.'
● Only shown when confidence is above a threshold (e.g. 60%)
● Based on: clinical decision rules, known biomarker correlations

## Feature 6 — Homepage Tips & Progress Tracking
The homepage is a health dashboard that learns from the user's report history.
● Tracks key parameters across reports (e.g. Haemoglobin, Vitamin D, B12, Blood
## Glucose)
● Shows trend graphs (going up = green, going down = red)
● Congratulatory or cautionary messages based on trends
● Tips extracted from the last 5–8 recovery roadmaps, shown as daily suggestions

## Feature 7 — Family Health Tab
A graph view of connected family members who are also on MediPal.
● Family members shown as floating profile bubbles
● Hover: shows their basic health stats (last updated)
● Click: shows their recovery roadmap + suggested tests (passively worded)
● Genetic marker alerts: 'Three family members show Vitamin D deficiency — you may be
at risk'
● Tech: React Flow or D3.js for the bubble graph

## Feature 8 — Text / Chatbot Nurse
A persistent chatbot accessible from any screen in the app.
● Has full access to user profile, all past reports (via RAG), and medical knowledge base
● Strictly prompted to avoid hallucination and bad advice
● Out-of-scope queries redirected: 'Please consult your doctor or book a consultation here'
● Tech: RAG pipeline (LlamaIndex or LangChain) over uploaded PDFs + web search tool

Feature 9 — IoT / Smartwatch Integration
Live health data from the user's wearable is pulled into the dashboard and other features.
● Data: heart rate, step count, sleep, SpO2 (if available)

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 5 of 16
● Shown on homepage dashboard (user) and family tab (family members with permission)
● Fed into recovery roadmap: 'Your step count has been low — try a 20-minute walk daily'
● Tech: Google Fit API or Apple HealthKit (via a React Native bridge if mobile)



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 6 of 16
## 3. System Architecture
3.1 High-Level Architecture
MediPal is split into three layers: Frontend (what the user sees), Backend (the server and AI
logic), and External Services (APIs and databases you connect to).

## Layer What It Does Technology Recommended
Frontend Everything the user sees and
touches
Next.js (React) + Tailwind CSS
Backend Server, API routes, AI orchestration Node.js with Next.js API routes
Database Stores users, reports, results Supabase (Postgres + Auth +
## Storage)
AI / LLM Reads reports, generates
summaries, roadmaps
Claude API (claude-sonnet-4) / GPT-
## 4o
Voice Agent Phone call + speech recognition Twilio + OpenAI Realtime API
TTS / STT Text-to-speech, speech-to-text ElevenLabs (Hindi TTS) + Deepgram
## (STT)
RAG / Search Chatbot memory over past reports LlamaIndex + Supabase pgvector
IoT Smartwatch data Google Fit API / Apple HealthKit

3.2 File Structure (What Every Folder Does)
This is what your project folder will look like, and what each piece is responsible for:

##  /app
Your pages. Each folder = one screen in the app. Next.js automatically makes a URL route for each
folder here.
##  /app/api
Your backend. Every file here is a mini-server endpoint (like a POST /api/upload-report). Your AI calls
and database writes happen here.
##  /components
Reusable UI pieces: buttons, cards, charts, the chatbot widget, the family bubble graph. You build
them once and use them anywhere.
##  /lib
Helper functions: your AI prompt templates, database query functions, utility functions. Think of this as
your toolbox.
##  /public
Static files: images, icons, logos. Anything that doesn't change.

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 7 of 16
##  /styles
Global CSS / Tailwind config. Controls the overall look of the app.

3.3 Internal APIs (Data Flow)
These are the data pipelines inside your own app — how information moves between features.

API Endpoint Data Source What It Returns
POST /api/upload-report User uploads PDF Extracted parameters + simplified card data
GET /api/profile Supabase DB User biomarkers, allergies, medications,
history
POST /api/roadmap Report data + Profile Recovery roadmap with ranked action items
POST /api/call/initiate Report ID + User
phone
Triggers Twilio call with AI agent
GET /api/report-history Supabase DB All past reports + extracted parameters
GET /api/family Supabase DB Linked family members + their health stats
POST /api/chat User message + RAG
context
AI nurse chatbot response
GET /api/iot/sync Google Fit / Apple
## Health
Steps, heart rate, sleep data



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 8 of 16
- Technology Stack — With Plain-English Explanations
## 4.1 Frontend
## ● Next.js
◦ What it is: A framework for building web apps in React. React is how modern websites are
built — it lets you make interactive UI components.
◦ Why you need it: It handles both the UI and backend API routes in one project. Perfect for
vibe coding — Cursor loves it.
● Tailwind CSS
◦ What it is: A way of styling your app without writing CSS files. You write classes directly in
your HTML like class='text-red-500 font-bold'.
◦ Why you need it: Fast to write, AI knows it very well, and it makes your UI look clean without
a designer.
## ● React Flow
◦ What it is: A library for building node-based graph UIs — perfect for your family health bubble
graph.
◦ Why you need it: The family tab with floating profile icons and connections between them is
exactly what React Flow is designed for.
● Recharts or Chart.js
◦ What it is: Libraries for drawing line graphs, bar charts, etc.
◦ Why you need it: Progress tracking charts on the homepage (Haemoglobin over time, etc.).

## 4.2 Backend & Database
## ● Supabase
◦ What it is: A ready-made database + authentication + file storage service. Think of it as your
app's memory — it stores users, reports, results.
◦ Why you need it: It handles user login (email/phone OTP), stores all report data, and can
store PDF files. It also supports pgvector (needed for the chatbot's memory/RAG).
● Next.js API Routes (/app/api/...)
◦ What it is: Files inside your Next.js project that act as mini-servers. When your frontend wants
to call the AI or save data, it calls one of these routes.
◦ Why you need it: This is how your frontend talks to your AI and your database without
exposing API keys to the user.

## 4.3 AI & LLM
● Claude API (claude-sonnet-4) — Recommended Primary LLM
◦ What it is: Anthropic's API that lets you send text (like a medical report) and get intelligent
responses back.
◦ Why Claude: Very good at following strict output formats (JSON schemas), which is critical
for minimizing hallucination in medical advice.
## ● Strict Schema Prompting

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 9 of 16
◦ What it is: Instead of asking the AI to 'explain this report,' you tell it exactly what format to
respond in — like a JSON with specific fields.
◦ Example: { 'parameter': 'Haemoglobin', 'value': '9.2', 'status': 'low', 'hindi_summary': 'Aapke
khoon mein kami hai', 'severity': 'medium' }
● LlamaIndex (RAG for chatbot)
◦ What it is: RAG stands for Retrieval-Augmented Generation. It lets the AI search through
your past uploaded reports before answering a question, so it has memory.
◦ Why you need it: The chatbot needs to answer 'how was my B12 six months ago?' — it finds
the answer in old reports instead of guessing.

## 4.4 Voice & Telephony
## ● Twilio
◦ What it is: A service that lets your app make and receive phone calls programmatically. You
pay per minute of call.
◦ Why you need it: The voice call feature — user uploads report, Twilio places the call to their
number, AI voice explains the report.
● ElevenLabs
◦ What it is: The best text-to-speech AI available. Supports Hindi with natural-sounding voices.
◦ Why you need it: Converting your AI-generated summaries to audio for the cards on screen
and for the phone call voice.
● Deepgram or Whisper (OpenAI)
◦ What it is: Speech-to-text. Converts what the user says on the call to text so the AI can
understand it.
◦ Why you need it: During the call, the user speaks — Deepgram transcribes it — your AI
reads it and responds.

## 4.5 Medical Knowledge Sources
● MedlinePlus API (US National Library of Medicine) — Free
◦ Detailed plain-English descriptions of medical terms, tests, and conditions.
● PubMed / NCBI APIs — Free
◦ Access to medical research papers for the Further Tests Recommender.
● FHIR Standard
◦ A global standard for how medical data is structured. Useful when integrating with hospitals in
the future.



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 10 of 16
- MVP Build Plan (What to Build First)
Do NOT try to build everything at once. Here is the recommended build order:

Phase Feature What to Build Effort
1 Auth + Profile Supabase auth, user profile form (age, weight,
allergies, meds)
1–2 days
2 Report Upload PDF upload to Supabase, send to Claude API,
get back JSON
2–3 days
3 Visual Cards Green/yellow/red cards with Hindi text +
ElevenLabs TTS
2 days
4 Recovery Roadmap Second LLM call using report JSON + profile,
return action list
2 days
## 5 Doctor Talk + Further
## Tests
Add two more sections to the report view page 1–2 days
6 Dashboard + Progress Homepage with trend graphs using Recharts,
tips from past roadmaps
2–3 days
7 Chatbot LlamaIndex RAG over uploaded PDFs +
Claude chatbot API route
3 days
8 Family Tab Family invites, React Flow bubble graph,
passively worded roadmaps
3–4 days
9 Voice Call Agent Twilio + Deepgram + ElevenLabs + OpenAI
Realtime API pipeline
4–5 days
10 IoT Integration Google Fit OAuth, sync endpoint, display on
dashboard + family tab
3–4 days



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 11 of 16
- Vibe-Coder Study Guide — What to Learn in One Day
You do not need to know how to write code. You need to know enough to give good instructions
to AI and to understand what it builds. Here is your one-day study list:

Hour 1–2: How Web Apps Work (Mental Model)
## The Golden Rule
Every web app has a Frontend (what users see) and a Backend (the logic behind it). They talk to each
other by sending requests over HTTP. That is literally all a 'POST request' is — the frontend saying
'hey backend, here is some data, do something with it.'
● Learn: What is a URL / route (e.g. /api/upload-report is just an address)
● Learn: What is a GET request (fetching data) vs a POST request (sending data)
● Learn: What is JSON (the format data is sent in — like a labelled box)
● Learn: What is an API key (a secret password that lets you use someone else's service)
Where to study: 'How the Internet Works' by Fireship on YouTube (7 min). 'REST API
Explained' by Fireship (6 min).

Hour 3–4: Next.js Basics (Your Framework)
What You Actually Need to Know
In Next.js, every file in /app is a page. Every file in /app/api is a backend endpoint. You do not need to
configure a server — it is all automatic. Your AI (Cursor/Claude) will write the code; you need to know
where to put things.
● Learn: What a React component is (a reusable piece of UI — like a Card or a Button)
● Learn: What useState is (how a component remembers information, like 'is the modal
open?')
● Learn: What useEffect is (how a component does something when it loads, like fetching
data)
● Learn: How Next.js API routes work (file in /app/api/route.js = one endpoint)
Where to study: Next.js official 'Learn Next.js' tutorial (first 4 chapters only). Takes ~2 hours.

Hour 5: Supabase (Your Database)
Think of Supabase Like Google Sheets in the Cloud
You have tables (like spreadsheets). Each row is a record. You query them with simple commands.
Supabase also handles user login so you do not have to build that from scratch.
● Learn: What a database table is and what a row/column is
● Learn: What a primary key and foreign key is (how tables link to each other)
● Learn: How to use the Supabase dashboard to create a table
● Learn: supabase.from('reports').select('*') — reading data

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 12 of 16
● Learn: supabase.from('reports').insert({...}) — saving data
Where to study: Supabase official 'Quickstart' docs (15 min). 'Supabase Crash Course' on
YouTube by Traversy Media.

Hour 6: LLM Prompting for Structured Output
## This Is Your Most Important Skill
Your entire app is powered by LLM calls. If you can prompt well, your app works well. The key insight:
always tell the AI to respond ONLY in JSON with a specific format. Never ask it to 'explain' — tell it
exactly what fields to fill in.
● Learn: What a system prompt is vs a user prompt
● Learn: How to ask for JSON output with a fixed schema
● Learn: What temperature means (0 = deterministic, 1 = creative — use 0 for medical
apps)
● Learn: What max_tokens means (the limit on how long the AI response can be)
Example prompt to study:
System: You are a medical report analyser. You ONLY respond in valid JSON. Never
add explanation text outside the JSON. User: Extract all blood test parameters from
this report. Return: { "parameters": [{ "name": "...", "value": "...", "unit":
## "...", "status": "normal|low|high", "hindi_summary": "..." }] }

Hour 7: RAG in Plain English (For the Chatbot)
RAG = Give the AI a Cheat Sheet Before It Answers
RAG (Retrieval-Augmented Generation) means: before the AI answers a question, your app searches
through past documents (medical reports) and finds the most relevant bits, then attaches them to the
AI's prompt. So the AI answers based on real data, not memory.
● Learn: What a vector embedding is (a way of turning text into numbers so you can
search by meaning)
● Learn: What a vector database is (Supabase pgvector — stores these number-
representations)
● Learn: How LlamaIndex works at a high level: load docs → index → query
Where to study: 'What is RAG?' by IBM Technology on YouTube (8 min). LlamaIndex 'Getting
Started' docs.

Hour 8: Twilio + Voice Agent (High Level)
You Do Not Need to Understand Telephony — Just the Flow
Twilio gives your app a phone number. When user triggers a call: your backend tells Twilio to dial the
user's number. Twilio connects the call to your app. Your app uses Deepgram to hear what the user
says, sends it to Claude, gets a response, uses ElevenLabs to speak it back.
● Learn: What a webhook is (a URL Twilio calls to ask your app 'what should I say next?')

NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 13 of 16
● Learn: What WebSockets are (a real-time connection — used for live audio streaming
during the call)
● Skim: Twilio Voice Quickstart docs for Node.js
Where to study: 'Twilio Voice in 5 Minutes' on YouTube. Twilio + OpenAI Realtime API example
on GitHub.



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 14 of 16
- Master Prompt Templates for Building with AI
Use these as your starting prompts when you open Cursor or any AI coding tool. Copy-paste
and modify.

Prompt A — Initialise the Project
"Create a new Next.js 14 app with App Router and Tailwind CSS. Set up
Supabase client. Create the following pages: /, /upload, /report/[id],
/dashboard, /family, /chat. Create a shared layout with a sidebar navigation.
Use a clean medical/health aesthetic with blue and white colours."

## Prompt B — Report Upload Feature
"Create a PDF upload component on the /upload page. When a PDF is uploaded:
1) Save the file to Supabase Storage, 2) Extract text from the PDF using pdf-
parse, 3) Send the extracted text to the Claude API with the following system
prompt: [PASTE YOUR SCHEMA PROMPT HERE], 4) Save the JSON response to a
Supabase table called reports, 5) Redirect to /report/[id] with the new
report ID."

## Prompt C — Visual Cards Component
"Create a ReportCard React component. It takes props: { parameter, value,
unit, status (normal/low/high), hindi_summary }. If status is normal, card
background is green. If low, blue. If high, red. Show the hindi_summary in
large bold white text. Show the parameter name and value in smaller text.
When the card appears, use the ElevenLabs API to speak the hindi_summary text
aloud."



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 15 of 16
- Key Risks & How to Handle Them

## Risk Why It Matters Mitigation
AI hallucination in medical
advice
Wrong advice can harm patients Strict JSON schema prompting,
temperature=0, always add
disclaimer 'consult your doctor'
Hindi TTS quality Bad pronunciation breaks trust Use ElevenLabs multilingual v2
— best Hindi quality available
Medical data privacy (DPDP
## Act India)
Health data is sensitive — legal
risk
## Supabase Row Level Security
(RLS), encrypt reports at rest,
add consent screen at signup
PDF parsing failures Scanned PDFs (images) can't be
read
Use GPT-4 Vision or Claude
Vision for image-based reports
as fallback
Voice call costs Twilio charges per minute — can
add up
Make call optional (user-
triggered), set per-user monthly
limit
IoT data reliability Not all users have smartwatches Make IoT entirely optional —
gracefully hide IoT sections if not
connected



NurseAI — Project Blueprint & Vibe-Coder Study Guide   |   Confidential
Page 16 of 16
## 9. Quick Reference — Terms Decoded

## Term What It Actually Means
API A way for two apps to talk to each other. Like a waiter who carries orders
between you and the kitchen.
POST /api/upload You are sending data to the address /api/upload. POST means you are
giving it data (like uploading a file).
JSON A format for data. Like a labeled box: { 'name': 'Rahul', 'age': 32 }.
Everything between apps is sent like this.
Schema The blueprint of what a JSON object must look like. Like saying 'every
patient must have a name, age, and blood type field'.
RAG Retrieval-Augmented Generation. Giving the AI a cheat sheet of relevant
documents before it answers your question.
Vector / Embedding A way of converting text into numbers so the computer can find 'similar' text
by comparing the numbers.
Webhook A URL your app gives to another service (like Twilio) so that service can
call your app when something happens.
WebSocket A live, two-way connection between browser and server. Used for real-time
features like the voice call audio stream.
Row Level Security A Supabase feature that makes sure User A can only ever see their own
data, never User B's — even if they're in the same table.
System Prompt The instructions you give the AI before the conversation starts. Like briefing
an employee before their shift.
Temperature (LLM) How creative vs predictable the AI is. 0 = always the same answer. 1 = very
creative. Use 0 for medical apps.
TTS Text-to-Speech. Converting written text to a spoken audio voice.
ElevenLabs does this.
STT Speech-to-Text. Converting what someone speaks into written text.
Deepgram or Whisper does this.
Middleware Code that runs between the user's request and your server's response.
Used to check 'is this user logged in?' before letting them through.
pgvector A Supabase/Postgres plugin that lets you store and search vector
embeddings. This is what makes RAG possible.


You do not need to write the code. You need to understand the map.
This document is your map. Now go build something that matters.