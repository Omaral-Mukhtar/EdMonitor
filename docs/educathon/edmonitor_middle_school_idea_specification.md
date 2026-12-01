# EdMonitor (Middle School Edition) — Concept & Pivot Specification

**Team Cherry · Alamein International University (AIU) · AI Educathon 2026**  
**Stage 1 Single Source of Truth** *(for App Pivot, Business Feasibility, Demo & Pitch Deck)*

---

## 1. Core Positioning
**EdMonitor** is a **parent-tailored, focus-first study studio, smart time-management planner, and syllabus-locked AI math tutor built specifically for Middle School students (Grades 7–9 / Egyptian Preparatory 1–3, ages 12–14).**

Middle school is the exact transition point where students receive their first smartphones, balance heavy school schedules with outside private lessons (*doroos*) and sports/activities, and begin using unconstrained AI chatbots as homework shortcuts—before building independent focus or time-management habits.

---

## 2. Target Audience (Users vs. Customers)
* **Primary End Users — Middle School Students (Grades 7–9 / Prep 1–3):** Need structured weekly study routines around school and activities, gentle distraction protection (especially ADHD/short-focus learners), positive peer motivation, and step-by-step math guidance that builds real exam mastery.
* **Primary Decision-Makers & Payers:**
  * **Parents (B2C):** Configure their child's learning profile, receive real-time distraction & study-time updates without invasive webcam spyware, and protect their family's tutoring budget.
  * **Private & International Preparatory Schools (B2B):** Sponsor campus-wide access to improve student study habits, parent engagement, and closed-book math outcomes.

---

## 3. Five Integrated Product Pillars

### Pillar 1 — Parent Input & Tailored Student Profile
A parent completes a quick setup profile that dynamically customizes the entire EdMonitor experience for their child:
* **Grade Level:** Grade 7 (Prep 1), Grade 8 (Prep 2), or Grade 9 (Prep 3).
* **Attention & Focus Profile:**
  * *Standard Mode:* $25\text{-minute}$ focus sprints with standard break reminders.
  * *ADHD / Short-Focus Mode:* $15\text{-minute}$ gentle sprints, softer nudges, and shorter AI explanation chunks.
* **Routine & Schedule Inputs:** Core subjects, school hours, outside private lessons (*doroos*), extracurricular activities (e.g., Football, Swimming, Art, Coding), and daily study-time target (e.g., $60\text{–}90\text{ min/day}$).
* **Child-Safe Parent Controls:**
  * Opt-in toggle for browser-local CV Focus Guard ($0$ video frames uploaded).
  * Toggle for live Parent Distraction & Study-Time Notifications.
  * Permission toggle for Collaborative Study Tables (*Allowed* vs. *Solo Silent Focus Only*).
  * Permission toggle for Room Leaderboard visibility (*Nickname Ranking* vs. *Personal Progress Only*).

**Live App Tailoring:** Updating the Parent Profile immediately updates the header badge (`Tailored for [Name] · Prep [1/2/3] · [15/25]m Sprints`), Focus Timer duration, weekly planner schedule, room permissions, leaderboard mode, and AI Whiteboard grade tone.

---

### Pillar 2 — Student Time Management Planner *(Replaces TA Scheduler)*
Reuses our atomic **conflict-blocking & smart open-slot recovery engine**—adapted from university TA booking to personal middle-school routine management:
* **4 Color-Coded Schedule Categories:**
  1. **School Classes** *(Blue)*
  2. **Outside Lessons / Tutoring (*Doroos*)** *(Amber)*
  3. **Extracurricular Activities** *(Green)*
  4. **EdMonitor Focus Study Blocks** *(Purple)*
* **Hard Conflict Guard + One-Click Free-Gap Recovery:** Trying to schedule a study block or outside lesson on top of school hours, sports practice, or another lesson triggers an immediate clash alert and suggests **one-click conflict-free study slots** inside the student's free windows.

---

### Pillar 3 — 3D Virtual Study Rooms + On-Device Focus Guard + Live Parent Alerts & Study-Time Tracking
* **3D Study Spaces:**
  * *Silent Focus Halls:* Distraction-free 3D study halls with server-blocked audio/video ($0$ WebRTC bandwidth).
  * *Collaborative Subject Tables:* $4\text{-seat}$ peer tables with audio-first LiveKit calls ($50\text{ kbps}$ Opus), optional peer video, and live text chat (gated by Parent Controls).
* **Child-Safe On-Device Computer Vision Guard:**
  * Runs TensorFlow.js `coco-ssd` (phone detection) and MediaPipe `Face Landmarker` (gaze/presence) **100% locally in the browser at $4\text{ FPS}$** with a gentle $3\text{-second}$ grace window.
  * Strictly opt-in; works seamlessly in manual timer mode without a webcam.
* **Distraction-Triggered Parent Notification & Study-Time Loop:**
  * The moment the local CV model detects a sustained distraction ($>3\text{ s}$ phone pickup or look-away) and pauses the focus timer, EdMonitor sends a **metadata-only notification to the parent** displaying:
    1. **Pause Reason** *(e.g., Phone detected / Away from desk)*
    2. **Current Session Focused Time** *(exact minutes and seconds studied before the pause)*
    3. **Total Focused Time Today vs. Daily Goal** *(e.g., $24\text{ min} / 90\text{ min}$ studied today)*
  * When the student completes or ends a study session, a **Session Study Summary** is logged to the Parent Live Monitor so parents always see exact verified time studied.
  * **Zero Child Surveillance Guarantee:** Only numeric/text metadata is transmitted—**$0$ video frames and $0$ screenshots ever leave the student's device**, and the student clearly sees when the supportive parent check-in is sent.

---

### Pillar 4 — Study Room Gamification: Live Focus Leaderboard
Turns solo middle-school studying into a motivating, healthy daily habit:
* **Positive-Only Room Ranking:** Inside the virtual study room, a collapsible leaderboard ranks seated peers (`#1`, `#2`, `#3` badges) by **Focused Minutes / Focus XP**, **Current Focus Streak**, and **Focus Score %**.
* **Live XP Progression:** Completing a focus sprint (`+25 XP`), sustaining focus milestones (`+10 XP`), or fixing a math concept `GAP` on the whiteboard (`+15 XP`) immediately advances the student's rank—while pausing on distraction halts XP growth.
* **Ethical Gamification Guardrails:**
  * Distraction counts and parent alerts are **never** shown to peers (zero public shaming).
  * Parents can switch the panel to **Personal Progress Only** (hiding peer comparisons for anxious learners).

---

### Pillar 5 — Middle School Syllabus-Locked 2-Phase Socratic AI Whiteboard
Preserves our verified 2-phase Socratic engine (`gemini-3.5-flash-lite` primary / `gemini-3.8-flash` fallback), strict Zod validation, and deterministic `mathjs` plotting—tailored to **Middle School (Prep 1–3 / Grades 7–9) Math**:
* **Phase 1 (`diagnose`):** Asks $3$ targeted diagnostic MCQs before explaining, tagging prerequisites as **`SOLID`** vs. **`GAP`**.
* **Phase 2 (`syllabus-locked`):** Guides the student step-by-step in age-appropriate language tailored to their Parent Profile while blocking out-of-grade shortcuts (e.g., blocking high-school calculus derivatives when finding a parabola's vertex in Prep 3—requiring $x = -b/(2a)$ or symmetry).
* **Deterministic `mathjs` Visual Plots (Zero Hallucinated Curves):**
  * **Grade 7 (Prep 1) — Linear Equations & Coordinates:** e.g., $y = 2x - 3$ (marking exact slope and intercepts).
  * **Grade 8 (Prep 2) — Systems of Linear Equations:** e.g., $y = 2x - 1$ and $y = -x + 5$ (marking exact intersection at $(2, 3)$).
  * **Grade 9 (Prep 3) — Quadratic Functions & Parabolas:** e.g., $y = x^2 - 4$ (marking exact vertex $(0, -4)$ and $x$-intercepts $(-2, 0)$ and $(2, 0)$).

---

## 4. Two Built-In Demo Personas (For the 3:00 PM Presentation)
1. **Youssef — Grade 9 (Prep 3) · Standard Focus:** $25\text{-min}$ sprints · $90\text{-min}$ daily goal · Math, Science & English · Football practice + Outside Math & Science lessons · Peer Tables, Leaderboard & Parent Alerts ON.
2. **Laila — Grade 7 (Prep 1) · ADHD / Short-Focus Support:** $15\text{-min}$ gentle sprints · $60\text{-min}$ daily goal · Math, Science & Arabic · Swimming + Art Club + Outside English lesson · Solo Silent Focus & Parent-Safe Mode ON.

---

## 5. Responsible AI & Child-Safety Architecture (Rubric Alignment)
* **Tool Transparency:** All models declared upfront (`gemini-3.5-flash-lite` primary, `gemini-3.8-flash` fallback, browser-local `coco-ssd` + MediaPipe `Face Landmarker`) with an updated AI-Use Declaration.
* **Verification & IP Rights:** Strict Zod schemas, AST-validated deterministic `mathjs` plotting, double SVG sanitization (`DOMPurify`), and open mathematical curriculum rules ($0$ copyrighted school textbooks/slides).
* **Child Data Privacy:** **$0$ video frames uploaded** (verifiable locally in browser DevTools); parent notifications transmit only session duration and pause metadata; strictly opt-in camera and parent-gated peer rooms.
* **Inclusion & Digital Sobriety:** ADHD-friendly $15\text{-min}$ sprints, camera-optional manual mode, $50\text{ kbps}$ audio-first tables, `gemini-3.5-flash-lite` routing ($63\%$ lower AI compute), deterministic SVGs (no heavy image-gen GPUs), and idle 3D auto-pause (`frameloop="never"`).