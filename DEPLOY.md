# Deploy and practice

After merging, open Settings → Pages → Deploy from a branch → main → / (root) → Save.
Expected URL https://tools-maker-art.github.io/architecture-lab/
No build or API key required. Locally run python3 -m http.server 8000.

Six original Domain 1 cases at two minutes each. The optional clock runs through explanations and backgrounding. It warns without locking you out. Retry replaces the answer. Copy for chat copies the scenario for manual pasting into a conversation. Diagrams are scripted examples, not live infrastructure.

GA4 uses the tools-site ID G-D07X3PS2ET automatically over HTTPS. Previous explicit opt-outs remain respected. Check Realtime for page_view, lab_open, lab_case_start, lab_commit and lab_complete. Filter custom events by lab=architecture_lab. All custom events include domain_id. For completion rates compare distinct users with lab_complete against lab_open in the same period. Completion fires on the final outstanding submission, including after retries. Attempts include case_id, correct_count (0 or 1) and time_spent_ms (visible time on that visit until submission, restarted on navigation or reload). Register time_spent_ms as a GA4 custom metric for reports. No answer text or clipboard data is sent in these events.

Full mock target for later development is 60 cases across domains in 120 minutes.

