# SafeVision AI Timed Demo Script (6 Minutes)

A step-by-step rehearsed script to walk judges through SafeVision's core capabilities.

---

### ⏱️ 0:00 - 0:30 | Dashboard Intro
- **Action**: Open the deployed web app. Log in as a Safety Officer.
- **Narrative**: *"Welcome to SafeVision AI, a predictive industrial safety platform. Here on the dashboard, we see a live view of the factory plant state. The top KPI row aggregates active alerts and open permits, while our dynamic RiskMeter displays a real-time risk score. Notice the mini sensor grid is actively receiving updates."*

### ⏱️ 0:30 - 1:00 | Sensor Telemetry Overheat
- **Action**: Click **Sensors** in sidebar. In a separate tab, open **Admin Panel** and select the **Simulator** tab. Click **Inject Scenario** for "MACHINE_OVERHEAT".
- **Narrative**: *"We'll navigate to the Sensor view. I'm going to simulate a machine overheat condition. In real time, we see the temperature reading start to climb on the BoilerRoom sensor card."*

### ⏱️ 1:00 - 1:30 | Predictive Alerts
- **Action**: Look at the notification bell badge incrementing. Click **Alerts** page.
- **Narrative**: *"Notice the notification bell alerts us instantly. Our Predictive Alert engine analyzed the temperature trend line and generated an alert warning us that a threshold breach is projected in 5 minutes, *before* the hardware threshold is actually crossed."*

### ⏱️ 1:30 - 2:00 | Factory Heatmap
- **Action**: Click **Heatmap** page. Point to the orange BoilerRoom zone.
- **Narrative**: *"On the factory Heatmap, we see the BoilerRoom zone has dynamically turned orange, reflecting the elevated risk. Clicking on it opens a detail drawer showing the specific active alerts and telemetry readings."*

### ⏱️ 2:00 - 2:30 | Computer Vision Violations
- **Action**: In Admin Panel, click **System Health** and trigger the CV mockup feed. Open **Alerts** page to show the PPE violation alert with its uploaded image screenshot.
- **Narrative**: *"SafeVision also processes CCTV video. When a worker enters a restricted zone or neglects required safety gear, our YOLOv8 model flags it. An alert is generated containing annotated video frames and dispatched to officers."*

### ⏱️ 2:30 - 3:30 | AI Permit Verification
- **Action**: Click **Permits** -> **New Permit**. Select **BoilerRoom** (the zone with active overheat/gas alerts) and **Hot Work** type. Submit the draft. Show the resulting compliance review page.
- **Narrative**: *"Now we'll submit a permit for Hot Work in that same BoilerRoom. Upon submission, SafeVision runs an automatic RAG audit of the permit checklist against OSHA regulation documents. Because there is an active gas alert in that zone, the AI suggests REJECT_SUGGESTED with clear regulatory citations."*

### ⏱️ 3:30 - 4:00 | Safety Copilot Chat
- **Action**: Click **Safety Copilot** page. Type: *"What are the PPE rules for confined space entry?"* and show answer with source citations.
- **Narrative**: *"If safety officers need clarification, they can chat with our AI Copilot. Queries are grounded directly in our ingested regulations index, ensuring zero hallucinations."*

### ⏱️ 4:00 - 4:30 | Incidents & PDF Reports
- **Action**: Click **Incidents**. Open a closed incident and click **Export PDF**. Show the generated root cause analysis PDF.
- **Narrative**: *"When incidents occur, SafeVision generates AI-driven summaries and exports comprehensive reports including timelines and root cause analysis."*

### ⏱️ 4:30 - 5:00 | Admin Audits & Logs
- **Action**: Click **Admin** -> **Audit Log**. Point to recent actions.
- **Narrative**: *"Every administrative action—role changes, threshold modifications, permit approvals—is logged in our immutable audit trail for full transparency."*

### ⏱️ 5:00 - 5:30 | Emergency Broadcast
- **Action**: In Admin Panel, trigger an **Emergency Broadcast** with custom confirmation text. Verify all logged-in tabs receive the full-screen alert overlay.
- **Narrative**: *"In critical emergencies, admins can dispatch a full-screen broadcast that bypasses all standard alerts to evacuate the plant immediately."*

### ⏱️ 5:30 - 6:00 | Scenario Resolution
- **Action**: Show RiskMeter score falling back to low/green values. Close with architecture slide.
- **Narrative**: *"As the simulator stabilizes, the risk score drops, returning the plant to a safe operational baseline. Thank you."*
