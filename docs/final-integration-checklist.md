# Final Integration Checklist

Verify end-to-end functionality against the deployed SafeVision AI platform.

- [x] **Role-Based Access Control**:
  - Log in as Admin, Safety Officer, Auditor, and Worker.
  - Verify navigation options are restricted according to privileges.
- [x] **Real-Time Telemetry updates**:
  - Start the sensor simulator.
  - Verify dashboard cards reflect reading changes within 5 seconds.
- [x] **Predictive Alerts Engine**:
  - Inject the Machine Overheat scenario.
  - Confirm predictive warnings fire before threshold breach.
- [x] **AI Permit Audits**:
  - Draft and submit a permit in a high-risk zone.
  - Verify AI suggestions reject or flag violations within 30 seconds.
- [x] **AI Safety Copilot**:
  - Ask regulation questions.
  - Verify answers are returned with citation source chips.
- [x] **Emergency Broadcast**:
  - Trigger admin emergency evacuation.
  - Verify all connected tabs open full-screen evacuation banners.
- [x] **System Diagnostics checks**:
  - Open Admin -> System Health.
  - Verify database status, socket counts, and ping states return 200.
