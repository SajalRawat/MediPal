

MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 1 of 18
MediPal
Vibe-Coding Field Guide
Feature-by-feature: what to build, with what tools, in what order, and what NOT to do
Team Parker  •  MediPal  •  2026


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 2 of 18
How to Read This Document
Each feature section below tells you exactly: what tool to use, what files to create or edit, what
constraints the AI must follow, and what common mistakes to avoid. You write the prompts —
this doc gives you everything else.

## ⚠
Constraint box
A hard rule the AI must follow. If it violates this, the feature will break.
## ✓
Vibe Tip box
Advice on how to phrase your session or structure your build.
## ℹ
Tools box
Which services, libraries, and accounts you need before starting.
Build after Which feature must exist before you start this one.

## ✓
## Vibe Tip
Build features in the order they appear in this document. Each one depends on the previous. Do not
skip ahead.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 3 of 18
## Feature 0 — Project Setup & Folder Structure
Do this once before anything else. Every other feature lives inside this scaffold.

## ℹ
## Tools / Setup
Tools: Node.js 20+, Cursor (recommended IDE), GitHub account, Vercel account (free), Supabase
account (free tier). Run: npx create-next-app@latest medipal — choose App Router, TypeScript,
Tailwind CSS when prompted.

What to ask the AI to create
● The root Next.js app with App Router and Tailwind CSS already initialised
● A /lib folder for helper functions (db.ts, ai.ts, utils.ts)
● A /components folder for UI pieces
● A Supabase client file at /lib/supabase.ts using the createBrowserClient and
createServerClient pattern
● Environment variable placeholders in .env.local for: NEXT_PUBLIC_SUPABASE_URL,
## NEXT_PUBLIC_SUPABASE_ANON_KEY, ANTHROPIC_API_KEY,
## ELEVENLABS_API_KEY, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
## TWILIO_PHONE_NUMBER, DEEPGRAM_API_KEY

## ⚠
## Constraint
Never put real API keys in code files. Always use process.env.VARIABLE_NAME. If the AI writes a
key directly into a file, delete it immediately and rotate the key.

## ⚠
## Constraint
The Supabase client must be split into two: one for the browser (createBrowserClient) and one for
server API routes (createServerClient). If you use one client everywhere, you will get auth errors. Tell
the AI this explicitly.

## ✓
## Vibe Tip
In Cursor, open the entire project folder as a workspace so the AI can see all files at once. This
prevents it from duplicating code across files.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 4 of 18
## Feature 1 — Auth & User Profile
Build after: Feature 0 (project setup)

## ℹ
## Tools / Setup
Tools: Supabase Auth (built-in, free). No extra accounts needed. Use Supabase's email OTP or phone
OTP — both are free within limits.

Supabase tables to create first (do this in Supabase dashboard, not in code)
Table: profiles id (uuid, FK to auth.users), name, age, weight_kg, height_cm, sex,
blood_group, allergies (text), medications (text), surgeries (text),
phone_number, preferred_language (default: 'hi')
Table: family_links id, user_id (FK profiles), linked_user_id (FK profiles), relationship (e.g.
## 'father')

What to ask the AI to build
● A sign-up page at /signup — collect email or phone, send OTP via Supabase Auth
● After OTP verified, redirect to /onboarding — a multi-step form collecting all profile fields
above
● Save the form to the profiles table on submit
● A /profile page where users can edit their details later
● Middleware at middleware.ts that redirects unauthenticated users to /login for all
protected routes

## ⚠
## Constraint
Row Level Security (RLS) must be enabled on every Supabase table. The policy should be: users can
only SELECT, INSERT, UPDATE their own rows where auth.uid() = user_id. If the AI skips this, any
logged-in user can read everyone's medical data. This is a serious privacy bug.

## ⚠
## Constraint
Do not store the user's phone number in Supabase Auth metadata — store it only in the profiles table.
Mixing the two causes confusion when the AI tries to fetch it later.

## ✓
## Vibe Tip
Ask the AI to build a useProfile() React hook in /lib/hooks.ts that fetches the current user's profile from
Supabase. Every other feature will call this hook — it saves you re-prompting the same fetch logic
eight times.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 5 of 18
Feature 2 — Report Upload & AI Parsing
Build after: Feature 1 (auth must exist so reports are tied to a user)

## ℹ
## Tools / Setup
Tools: Supabase Storage (for storing the PDF), pdf-parse npm package (for extracting text from
PDFs), Anthropic Claude API (claude-sonnet-4-20250514 model). Install: npm install pdf-parse
## @anthropic-ai/sdk

Supabase setup
● Create a Storage bucket called reports — set it to private (not public)
● Create a table: reports — columns: id, user_id (FK profiles), uploaded_at, file_path
(storage path), raw_text (the extracted PDF text), parsed_json (jsonb — the AI output),
status ('processing' | 'done' | 'error')

The flow the AI must build
● Upload page: user selects PDF → file uploads to Supabase Storage at path
## {user_id}/{timestamp}.pdf
● After upload, a server API route at /api/upload-report is called
● The API route downloads the file from storage, extracts text with pdf-parse, calls Claude,
saves result to reports table, returns the new report ID
● User is redirected to /report/[id]

The Claude API call — constraints the AI must follow
## ⚠
## Constraint
The model string must be exactly: claude-sonnet-4-20250514. No other string. The AI will sometimes
hallucinate a wrong model name.

## ⚠
## Constraint
Temperature must be set to 0. This is a medical app — you want deterministic output, not creative
variation.

## ⚠
## Constraint
The system prompt must instruct Claude to respond ONLY in valid JSON with no text outside the
JSON object. No preamble, no markdown fences. If Claude adds ```json before the response, your
JSON.parse() will crash.

## ⚠
## Constraint
The JSON schema Claude must return: { parameters: [{ name: string, value: string, unit: string, status:
'normal'|'low'|'high', hindi_summary: string, severity: 'ok'|'watch'|'urgent' }], overall_summary_hindi:
string, overall_summary_english: string }. Tell the AI this schema exactly — do not let it invent its own.

MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 6 of 18

## ⚠
## Constraint
pdf-parse fails silently on scanned image PDFs (photos of reports). Add a fallback: if extracted text is
under 100 characters, tell the user 'This appears to be a scanned image. Please upload a digital PDF.'
Do NOT try to OCR it in this version.

## ✓
## Vibe Tip
Ask the AI to wrap the Claude call in a try/catch. If Claude returns malformed JSON, set the report
status to 'error' in Supabase and show the user a friendly message instead of crashing.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 7 of 18
Feature 3 — Visual Report Cards with Hindi TTS
Build after: Feature 2 (needs the parsed_json from a report)

## ℹ
## Tools / Setup
Tools: ElevenLabs API for text-to-speech. Install: npm install elevenlabs. Get API key from
elevenlabs.io — free tier gives 10,000 characters/month, more than enough for a hackathon.

What to ask the AI to build
● A ReportCard component at /components/ReportCard.tsx
● Props: name, value, unit, status ('normal'|'low'|'high'), hindi_summary, severity
● Card background colour: status === 'normal' → green (#16A34A), status === 'low' →
blue (#2563EB), status === 'high' → red (#DC2626)
● Hindi summary text: white, bold, large (text-2xl or larger)
● Parameter name and value shown in smaller white text below
● On mount, the card calls an API route /api/tts which converts hindi_summary to audio
using ElevenLabs and returns a base64 audio blob — the card then plays it
automatically
● Cards animate in one at a time with a 400ms delay between each (CSS transition or
## Framer Motion)

ElevenLabs API constraints
## ⚠
## Constraint
Use model ID: eleven_multilingual_v2 — this is the only ElevenLabs model with good Hindi quality.
Other models will produce broken Hindi pronunciation.

## ⚠
## Constraint
The TTS API route must run server-side (/app/api/tts/route.ts) — never call ElevenLabs directly from
the browser. Your API key will be exposed.

## ⚠
## Constraint
ElevenLabs returns an audio stream. Tell the AI to collect it into a Buffer, convert to base64, and
return it as a JSON response { audio: base64string, mimeType: 'audio/mpeg' }. The frontend creates
an Audio object and plays it.

## ✓
## Vibe Tip
Ask for a 'mute all' toggle button on the report page. Judges may be in a noisy room and appreciate
control. Also add a replay button per card.
## ✓
## Vibe Tip
The /report/[id] page should fetch the report from Supabase using the ID from the URL, then map over
parsed_json.parameters and render one ReportCard per parameter.

MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 8 of 18


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 9 of 18
## Feature 4 — Recovery Roadmap
Build after: Feature 2 (needs parsed report) and Feature 1 (needs user profile)

## ℹ
## Tools / Setup
Tools: Anthropic Claude API (same as Feature 2). No new accounts needed.

Supabase table
● Table: roadmaps — columns: id, report_id (FK reports), user_id, generated_at, actions
(jsonb), is_family_view (boolean, default false), target_name (text, for family view e.g.
'Papa')

What to ask the AI to build
● An API route /api/roadmap that takes a report_id
● It fetches the parsed_json from the reports table AND the user's profile from profiles
● It calls Claude with both pieces of data and the user's profile info
● Claude returns a JSON array of actions, each with: { action: string, category:
'home'|'lifestyle'|'doctor', priority: 1|2|3, hindi: string }
● The result is saved to the roadmaps table
● A RoadmapCard component renders each action with a colour-coded category badge

Family view rewriting
● When viewed as a family member's roadmap, pass is_family_view: true and
target_name: 'Papa' (or whatever) to the Claude prompt
● Claude must reword the action from first-person to third-person: 'Drink more water'
becomes 'Make sure Papa drinks more water'
● Tell Claude this rewriting rule explicitly in the system prompt — it will not infer it on its
own

## ⚠
## Constraint
This is a second Claude call — separate from the parsing call in Feature 2. Do not try to combine
them into one call. Keeping them separate means if one fails the other still works, and you can retry
independently.

## ⚠
## Constraint
Claude must not suggest specific medications or dosages. Add this line to the system prompt: 'Never
suggest specific drug names, dosages, or prescriptions. If a doctor visit is needed, say so without
naming drugs.'


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 10 of 18
## Feature 5 — Doctor Talk & Further Tests
Build after: Feature 4 (same architecture, just two more Claude calls)

## ℹ
## Tools / Setup
Tools: Same Claude API. No new setup needed.

What to ask the AI to build
● API route /api/doctor-talk — takes report_id, returns { questions: string[], statements:
string[], hindi_questions: string[] }
● Questions = what the patient should ask the doctor. Statements = what the patient
should tell the doctor about their results.
● API route /api/further-tests — takes report_id, returns { tests: [{ name: string, reason:
string, confidence: 'low'|'medium'|'high', hindi_reason: string }] }
● Only include tests where confidence is medium or high. Tell Claude this in the system
prompt.
● Both sections appear on the /report/[id] page below the cards, in collapsible accordion
sections

## ⚠
## Constraint
Further tests output must include a disclaimer line rendered on the UI: 'These suggestions are
informational only. Consult your doctor before taking any tests.' This is non-negotiable for a medical
app.

## ✓
## Vibe Tip
These two API calls can be made in parallel using Promise.all() on the client side after the report
loads. Ask the AI to do this so both sections load at the same time instead of sequentially.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 11 of 18
## Feature 6 — Dashboard & Progress Tracking
Build after: Feature 2 (needs multiple reports to show trends)

## ℹ
## Tools / Setup
Tools: Recharts (npm install recharts) for line graphs. No new accounts.

What to ask the AI to build
● Homepage at / shows the user's health dashboard
● An API route /api/progress that fetches all reports for the user, extracts the same named
parameters across reports, and returns a time-series array: { parameter: 'Haemoglobin',
points: [{ date, value, unit }] }
● A LineChart per tracked parameter using Recharts — x-axis is date, y-axis is value
● A trend badge on each chart: if last value > previous → green 'Improving', if lower → red
'Declining', if same → grey 'Stable'
● A tips section below the charts showing 3–5 tips pulled from the last 3 roadmaps' 'home'
category actions

## ⚠
## Constraint
Parameter names from different reports may be slightly different (e.g. 'Hb' vs 'Haemoglobin' vs
'Hemoglobin'). Tell the AI to normalise parameter names using a mapping object before grouping
them. Without this, the trend charts will show separate lines for the same parameter.

## ⚠
## Constraint
If the user has only one report, hide the trend charts entirely and show a message: 'Upload more
reports to see your health trends.' Recharts crashes or shows ugly output with a single data point.

## ✓
## Vibe Tip
Ask the AI to also add a 'Latest Report' summary card at the top of the dashboard showing
overall_summary_hindi from the most recent report, with a link to view the full report.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 12 of 18
Feature 7 — AI Chatbot Nurse (Text)
Build after: Feature 2 (needs reports in the DB to search through)

## ℹ
## Tools / Setup
Tools: LlamaIndex (npm install llamaindex) for RAG, Supabase pgvector extension for vector storage,
Anthropic Claude API. Enable the pgvector extension in Supabase: go to Database > Extensions >
search 'vector' > enable it.

How RAG works here — explain this to the AI
● When a report is uploaded (Feature 2), also run an indexing step: split the raw_text into
chunks, convert each chunk to a vector embedding using OpenAI's text-embedding-3-
small or Anthropic's embedding API, store the vectors in a Supabase table called
report_embeddings
● When the user sends a chat message, convert their message to a vector, search
report_embeddings for the most similar chunks, attach those chunks to the Claude
prompt as context
● Claude then answers using that context

Supabase table for embeddings
● Table: report_embeddings — columns: id, user_id, report_id, chunk_text (text),
embedding (vector(1536))
● Create an index: CREATE INDEX ON report_embeddings USING ivfflat (embedding
vector_cosine_ops)

What to ask the AI to build
● A floating chatbot widget component — visible on every page, opens as a slide-up panel
● API route /api/chat — takes { message: string, history: [{role, content}] }
● The route runs the vector search, builds the Claude prompt with context chunks, returns
the reply
● The chat history is stored in React state (not in the database — keep it simple)

## ⚠
## Constraint
The chatbot system prompt must include: 'You are a medical information assistant. You may only
discuss topics related to the user's uploaded medical reports and general health information. If asked
about anything outside of health and medicine, say: I can only help with health-related questions. If
asked for specific medical advice beyond what is in the reports, say: Please consult your doctor for
personalised advice.'

## ⚠
## Constraint
Never store chat history in Supabase for V1. The complexity of syncing history with the RAG context is
not worth it for a hackathon. Use useState only.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 13 of 18
## ✓
## Vibe Tip
Add a hardcoded quick-reply chip row above the chat input: buttons like 'Explain my latest report',
'What should I watch out for?', 'What tests are suggested?'. These make demos much smoother
because you are not typing live in front of judges.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 14 of 18
## Feature 8 — Family Health Graph
Build after: Feature 6 (dashboard must exist, profile must exist)

## ℹ
## Tools / Setup
Tools: React Flow (npm install @xyflow/react) for the bubble graph UI. No new accounts.

How family linking works
● User goes to /family and enters another user's email or phone number
● A family_links row is created (as designed in Feature 1)
● Both users must confirm — add a 'pending' status column to family_links and a
notification/banner for the linked user to accept

What to ask the AI to build
● A /family page using React Flow to display nodes
● The centre node is the current user — their profile photo or initials
● Each confirmed family member is a surrounding node connected by an edge
● Hovering a node shows a tooltip with their latest 3 parameter values (fetched from their
most recent report)
● Clicking a node opens a side panel showing their recovery roadmap (in family/passive
wording) and further tests
● An alert banner at the top if 2 or more family members share the same low/high
parameter: 'Multiple family members show low Vitamin D — you may also be at risk.'

## ⚠
## Constraint
Family members can only see each other's summary data — NOT the raw report PDF or full
parameter list. The API route must enforce this: only return overall_summary, top 3 parameters, and
roadmap. Full report access stays private.

## ⚠
## Constraint
React Flow nodes need explicit x/y positions. Tell the AI to arrange them in a circle around the centre
node using basic trigonometry (Math.cos / Math.sin with equal angle spacing). If you leave it to React
Flow's auto-layout it will look messy.

## ✓
## Vibe Tip
For the demo, manually create 2–3 test accounts linked as family members before the presentation.
Live family linking during a demo is risky.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 15 of 18
Feature 9 — AI Voice Call Agent
Build after: Features 2, 3, 4, 5 must all be complete. Build this LAST.

## ℹ
## Tools / Setup
Tools: Twilio (twilio.com — free trial gives ~$15 USD credit, enough for 30+ demo calls), Deepgram
for speech-to-text (deepgram.com — $200 free credit on signup), ElevenLabs for voice (same account
as Feature 3), Twilio Media Streams for real-time audio. Install: npm install twilio @deepgram/sdk

How the pipeline works — understand this before prompting
● User clicks 'Call me about this report' button
● Your app calls Twilio's REST API to place an outgoing call to the user's phone number
● Twilio connects the call and asks your server 'what should I do?' via a webhook HTTP
request to /api/twilio/voice
● Your server responds with TwiML (a simple XML format) telling Twilio to open a
MediaStream WebSocket to /api/twilio/stream
● Twilio streams live audio from the call to that WebSocket
● Your server pipes audio into Deepgram for real-time transcription
● When Deepgram returns a final transcript, your server sends it to Claude
● Claude's reply is sent to ElevenLabs to generate audio
● That audio is streamed back through the WebSocket to Twilio, which plays it to the caller

What to ask the AI to build
● API route /api/call/initiate — accepts { report_id, phone_number }, calls Twilio REST API
to place the call, passes the report's parsed_json and roadmap as context in session
storage or a temporary DB row
● API route /api/twilio/voice (GET/POST) — returns TwiML that opens a Connect > Stream
pointing to wss://yourdomain.com/api/twilio/stream
● WebSocket handler at /api/twilio/stream — handles Twilio's media stream protocol
(binary mulaw audio frames at 8kHz)
● The WebSocket must: buffer audio from Twilio → stream to Deepgram → on final
transcript → send to Claude → get reply → send to ElevenLabs → stream audio back to
## Twilio
● An opening monologue: when the call connects, Claude should immediately speak an
intro in Hindi explaining the report, before waiting for user input

## ⚠
## Constraint
Twilio Media Streams uses mulaw 8kHz audio format. Deepgram must be configured to receive
encoding: 'mulaw', sample_rate: 8000 — if you use the wrong format, transcription will be garbage.
ElevenLabs output must also be converted to mulaw 8kHz before sending back to Twilio. Tell the AI
this explicitly — it is the most common mistake.

## ⚠
## Constraint

MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 16 of 18
WebSockets do not work on Vercel's free tier for long-lived connections. For the hackathon demo, use
Railway (railway.app) or Render (render.com) to host the voice backend — both have free tiers that
support WebSockets. You can keep the rest of the app on Vercel.

## ⚠
## Constraint
Next.js App Router does not natively support WebSocket routes. The AI must create a separate
Express or Fastify server file (server.ts) at the root of the project that handles only the
/api/twilio/stream WebSocket endpoint. Do not try to put this in the Next.js app directory.

## ⚠
## Constraint
For the demo, hardcode a single test phone number and disable the 'Call me' button for other
numbers. This prevents accidental calls and saves credit.

## ✓
## Vibe Tip
Search GitHub for 'twilio openai realtime voice node' — Twilio published an official reference repo for
exactly this pipeline. Give the AI that repo's URL as a reference when prompting. It will produce much
better code than starting from scratch.
## ✓
## Vibe Tip
Test the call pipeline with a simple echo bot first: the bot just repeats back what you said. Once that
works, swap in the medical logic. Do not try to build the full medical call bot in one session.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 17 of 18
Feature 10 — IoT / Smartwatch Integration
Build after: Feature 6 (dashboard must exist to display the data)

## ℹ
## Tools / Setup
Tools: Google Fit REST API (console.cloud.google.com — enable Fitness API, create OAuth 2.0
credentials). No paid account needed. Apple HealthKit only works in native iOS apps — skip it for the
web version.

What to ask the AI to build
● A 'Connect Google Fit' button on the dashboard — clicking it starts Google OAuth flow
● After OAuth, your app receives an access token — store it encrypted in the user's profile
row in Supabase
● API route /api/iot/sync — uses the stored token to fetch from Google Fit: steps (daily),
heart rate (latest), sleep (last night)
● Display the data on the dashboard in a 'Live Stats' card: steps today, resting heart rate,
last sleep duration
● The roadmap generation in Feature 4 should also receive this IoT data — pass it into the
Claude prompt so it can say things like 'Your step count is low this week — try a 20-
minute walk'

## ⚠
## Constraint
Google OAuth tokens expire. The AI must implement token refresh using the refresh_token returned
during initial auth. If it skips this, the integration will stop working after 1 hour.

## ⚠
## Constraint
Google Fit API uses a data type + data source URL system that is confusing. The steps data type is
com.google.step_count.delta, heart rate is com.google.heart_rate.bpm. Give the AI these strings
exactly — it will otherwise hallucinate incorrect type names.

## ✓
## Vibe Tip
Make IoT completely optional in the UI. If the user has not connected a device, the 'Live Stats' section
simply does not render — it does not show an error or a prompt. This prevents the feature from
breaking the dashboard for users without wearables.


MediPal — Vibe-Coding Field Guide   |   Build order, tools, constraints, gotchas
Page 18 of 18
## Deployment & Demo Day

## Hosting
Main app (Next.js) Vercel — connect your GitHub repo, it deploys automatically on every push.
Free tier is fine.
Voice backend
(WebSocket server)
Railway.app or Render.com — deploy the separate server.ts file here. Set
environment variables in their dashboard.
Database Supabase — already hosted, nothing to do.
Domain Vercel gives you a free .vercel.app subdomain. Use this for the demo.

## Environment Variables
Set all .env.local variables in Vercel's project settings under Settings > Environment Variables.
Do the same in Railway/Render for the voice backend. The app will not work on the deployed
URL until you do this.

## Demo Day Checklist
● Create 3 test user accounts in advance — one main user, two family members
● Upload 3 sample reports for the main user (find free sample blood test PDFs online)
● Pre-link the family members in the database
● Pre-connect Google Fit with a test account that has some step data
● Test the full call flow with your own number 24 hours before the demo
● Have the app open on a device with good internet — do not rely on college WiFi for the
call
● Keep a screen recording of the call feature as a backup in case live demo connectivity
fails

## ⚠
## Constraint
The voice call requires your server to be reachable on a public URL. Localhost will not work. Make
sure the Railway/Render deployment is live before demo day and the Twilio webhook URL is set to
the Railway URL, not localhost.

Build in order. Test as you go. Ship the call feature last.