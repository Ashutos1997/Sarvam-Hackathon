"""Pre-cached zero-credit demo presets matching Niptara's Paper design & research docs."""

SAMPLES = [
    {
        "id": "insurance-rejection",
        "tag": "HEALTH INSURANCE",
        "tone": "dispute",
        "meta": "₹14,200",
        "title": "Claim rejection notice",
        "subtitle": "Waiting-period denial letter",
        "filename": "claim_denial_p1.pdf",
        "page_count": 1,
        "verdict": {
            "stamp_label": "Dispute this · 88%",
            "stamp_tone": "dispute",
            "recommended_mode": "dispute_reply",
            "urgency": 4,
            "due": "Due 3 Jan",
            "category": "Insurance",
            "headline": "₹14,200 was denied for a waiting-period clause — you can dispute this in writing.",
            "source_header": {
                "org": "STAR CARE HEALTH",
                "dept": "Claims Settlement & Adjudication Desk",
                "date": "20 Dec 2026",
                "meta_lines": [
                    "CLAIM NO: SC-2026-884120",
                    "POLICY NO: HL-9023-4418",
                ],
                "subject": "Subject: Partial Repudiation of Hospitalisation Claim",
                "body_before": "Dear Policyholder, we have reviewed your reimbursement request for hospitalisation expenses amounting to ₹42,800 submitted on 08 December 2026.",
                "highlight_label": "MATCHED CITATION · LINE 4",
                "highlight_text": "An amount of ₹14,200 stands declined under Clause 4.1 (24-month waiting period for specified ailments) as per policy schedule.",
                "body_after": "The admissible balance of ₹28,600 has been approved for NEFT transfer. Any representation against this deduction must be submitted in writing within 14 days (latest by 03 January 2027).",
                "footer_lines": [
                    "Grievance Desk: grievance@starcarehealth.in",
                    "Policy active continuously since: March 2021 (69 months)",
                ],
            },
            "extracted_markdown": (
                "# STAR CARE HEALTH\n\n"
                "**Claim No:** SC-2026-884120 | **Policy No:** HL-9023-4418\n\n"
                "Reimbursement claimed: **₹42,800** (08 Dec 2026)\n"
                "- Approved balance: **₹28,600** (NEFT)\n"
                "- Declined amount: **₹14,200** — Clause 4.1 (24-month waiting period)\n"
                "- Written appeal window: **14 days (by 03 Jan 2027)**\n"
                "- Policy active since: **March 2021 (69 continuous months)**\n"
                "- Grievance Email: `grievance@starcarehealth.in`"
            ),
            "summary": [
                {
                    "text": "₹28,600 is approved; only ₹14,200 is held under Clause 4.1.",
                    "cite": "Line 4",
                    "cite_tone": "dispute",
                },
                {
                    "text": "Your policy is 69 months old — past IRDAI's 5-year moratorium rule.",
                    "cite": "Mar 2021",
                    "cite_tone": "neutral",
                },
                {
                    "text": "Written appeal deadline is 03 Jan 2027 — skip phone support.",
                    "cite": "14 days",
                    "cite_tone": "action",
                },
            ],
            "checklist": [
                {
                    "id": "c1",
                    "label": "Confirm policy renewal history (March 2021–2026)",
                    "done": True,
                },
                {
                    "id": "c2",
                    "label": "Email Grievance Officer citing the 60-month moratorium",
                    "done": False,
                },
                {
                    "id": "c3",
                    "label": "Save ticket ID — escalate to Bima Bharosa if unresolved in 15 days",
                    "done": False,
                },
            ],
            "escalation": "Grievance Officer → Bima Bharosa (IRDAI) → Insurance Ombudsman",
            "replies": {
                "polite": (
                    "Hello Grievance Team,\n\n"
                    "Thank you for approving ₹28,600 toward Claim SC-2026-884120 (Policy HL-9023-4418). "
                    "I noticed ₹14,200 was deducted under Clause 4.1. Since this policy has been active "
                    "continuously since March 2021 (69 months), could you please reconsider the deduction "
                    "and share a written breakdown before 3 January 2027?\n\nThanks & regards,\n[Your Name]"
                ),
                "firm": (
                    "Dear Grievance Officer, regarding Claim SC-2026-884120 under Policy HL-9023-4418, "
                    "₹14,200 was declined under Clause 4.1. As my policy has completed 69 continuous months "
                    "since March 2021, kindly review under IRDAI's 5-year moratorium norms by 3 January 2027."
                ),
                "whatsapp": (
                    "Hi, need a quick written review on Claim SC-2026-884120 (Policy HL-9023-4418). "
                    "₹14,200 was held under Clause 4.1 even though the policy has run 69 months since Mar 2021. "
                    "Please share the grievance ticket ID so we can resolve this before 3 Jan."
                ),
            },
            "recipient_email": "grievance@starcarehealth.in",
            "reply_subject": "Written Review Request — Claim SC-2026-884120 (Policy HL-9023-4418)",
            "parents_hi": {
                "status_pill": "अभी pay मत कीजिए",
                "what_it_is": "यह आपके health insurance का letter है। उन्होंने ₹14,200 का claim waiting period कह कर रोका है।",
                "next_steps": [
                    "घबराने की बात नहीं है — आपकी policy 5 साल से ज़्यादा पुरानी है, इस पर appeal हो सकती है।",
                    "हमने email draft तैयार कर दिया है। पहले यह message अपने बेटे या बेटी को forward कर दीजिए।",
                ],
                "voice_script": (
                    "नमस्ते, यह आपके health insurance का letter है। उन्होंने ₹14,200 का claim waiting period कह कर रोका है। "
                    "<happy>घबराने की बात नहीं है, इस पर appeal हो सकती है।</happy> "
                    "अभी खुद कुछ pay मत कीजिए; हमने email draft तैयार कर दिया है, पहले यह message अपने बेटे या बेटी को forward कर दीजिए।"
                ),
            },
            "prism_raw": {
                "action_required": 0.94,
                "financial_risk": 0.88,
                "hard_deadline": 0.96,
                "urgency": 3.4,
                "category": "insurance_claim",
                "recommended_mode": "dispute_reply",
            },
        },
    },
    {
        "id": "credit-card-fee",
        "tag": "CREDIT CARD",
        "tone": "action",
        "meta": "₹1,450",
        "title": "Penalty & fee statement",
        "subtitle": "Late fee after failed auto-debit",
        "filename": "card_statement_nov.pdf",
        "page_count": 1,
        "verdict": {
            "stamp_label": "Dispute this · 81%",
            "stamp_tone": "action",
            "recommended_mode": "dispute_reply",
            "urgency": 3,
            "due": "Due 5 Jan",
            "category": "Credit card",
            "headline": "₹1,450 late fee + GST hit after an auto-debit glitch — reversible under RBI rules.",
            "source_header": {
                "org": "APEX BANK CARDS",
                "dept": "Monthly Card Statement Notice",
                "date": "22 Dec 2026",
                "meta_lines": ["CARD ENDING: •••• 4821", "STMT CYCLE: Nov–Dec 2026"],
                "subject": "Subject: Late Payment Fee & Finance Charges Applied",
                "body_before": "Your NACH auto-debit scheduled for 15 Dec 2026 could not be processed due to a clearing bank timeout.",
                "highlight_label": "MATCHED CITATION · LINE 6",
                "highlight_text": "Late Payment Fee: ₹1,200 + GST ₹216 + Finance Interest ₹34 (Total ₹1,450) added to minimum amount due.",
                "body_after": "Please clear the total due before 05 January 2027 to avoid reporting to credit bureaus or further monthly interest.",
                "footer_lines": [
                    "Nodal Desk: nodalofficer@apexbank.in",
                    "Account standing: 0 late payments in last 18 months",
                ],
            },
            "extracted_markdown": (
                "# APEX BANK CARDS\n\n"
                "- Auto-debit failure cause: **clearing bank timeout (15 Dec 2026)**\n"
                "- Charges levied: **₹1,200 late fee + ₹216 GST + ₹34 interest = ₹1,450**\n"
                "- Next due date: **05 January 2027**\n"
                "- Past record: **0 missed payments in 18 months**"
            ),
            "summary": [
                {
                    "text": "The delay came from a bank clearing timeout, not insufficient balance.",
                    "cite": "15 Dec",
                    "cite_tone": "neutral",
                },
                {
                    "text": "RBI rules bar late fees caused by bank or system-end failures.",
                    "cite": "Line 6",
                    "cite_tone": "action",
                },
                {
                    "text": "Email the Nodal Officer before 05 Jan to protect your CIBIL score.",
                    "cite": "05 Jan",
                    "cite_tone": "dispute",
                },
            ],
            "checklist": [
                {"id": "c1", "label": "Screenshot sufficient account balance on 15 Dec 2026", "done": False},
                {"id": "c2", "label": "Email Nodal Officer requesting full ₹1,450 reversal", "done": False},
                {"id": "c3", "label": "Pay only the undisputed principal before 5 Jan", "done": False},
            ],
            "escalation": "Bank Nodal Officer → Principal Nodal Officer → RBI Ombudsman",
            "replies": {
                "polite": (
                    "Hello Nodal Desk,\n\nI have maintained a clean repayment record on card •••• 4821. "
                    "The 15 Dec NACH auto-debit failed due to a clearing timeout, triggering ₹1,450 in fees. "
                    "Kindly waive the fee, GST, and interest.\n\nRegards,\n[Your Name]"
                ),
                "firm": (
                    "Dear Nodal Officer, on card •••• 4821, ₹1,450 (late fee + GST + interest) was levied after a "
                    "bank-end auto-debit timeout on 15 December 2026. Under RBI credit card directions, please reverse "
                    "these charges and confirm no bureau impact by 5 January 2027."
                ),
                "whatsapp": (
                    "Hi, card •••• 4821 got charged ₹1,450 late fee after a bank auto-debit glitch on 15 Dec. "
                    "Requesting full waiver + confirmation before 5 Jan so credit score isn't affected."
                ),
            },
            "recipient_email": "nodalofficer@apexbank.in",
            "reply_subject": "Fee Reversal Request — Auto-Debit Failure (Card •••• 4821)",
            "parents_hi": {
                "status_pill": "Wait — fee waive होगी",
                "what_it_is": "यह credit card का bill notice है। Bank की technical गलती की वजह से ₹1,450 late fee लग गई है।",
                "next_steps": [
                    "RBI नियम के हिसाब से bank को यह charge वापस करना पड़ता है।",
                    "अभी late fee मत भरिए — पहले Nodal Officer को हमारा तैयार email भेज दीजिए।",
                ],
                "voice_script": (
                    "नमस्ते, यह credit card का bill notice है। Bank की technical गलती की वजह से ₹1,450 late fee लगी है। "
                    "<happy>चिंता मत कीजिए, यह charge waive हो सकता है।</happy> "
                    "अभी late fee मत भरिए, पहले तैयार email bank को भेज दीजिए।"
                ),
            },
            "prism_raw": {
                "action_required": 0.91,
                "financial_risk": 0.81,
                "hard_deadline": 0.89,
                "urgency": 2.6,
                "category": "bank_notice",
                "recommended_mode": "dispute_reply",
            },
        },
    },
    {
        "id": "hindi-rwa-circular",
        "tag": "HINDI RWA",
        "tone": "settled",
        "meta": "FYI",
        "title": "Maintenance circular",
        "subtitle": "Society notice in Devanagari",
        "filename": "rwa_circular_dec.jpg",
        "page_count": 1,
        "verdict": {
            "stamp_label": "FYI only · 93%",
            "stamp_tone": "settled",
            "recommended_mode": "read_and_ignore",
            "urgency": 1,
            "due": "Due 10 Jan",
            "category": "RWA circular",
            "headline": "Routine society maintenance update — no penalty right now, pay normally by 10 January.",
            "source_header": {
                "org": "सूर्योदय रेज़िडेंट्स एसोसिएशन",
                "dept": "सामान्य सूचना · ब्लॉक A एवं B",
                "date": "21 Dec 2026",
                "meta_lines": ["सूचना क्र.: RWA-2026-114"],
                "subject": "विषय: जनवरी 2027 रखरखाव शुल्क एवं लिफ्ट मरम्मत",
                "body_before": "सभी निवासियों को सूचित किया जाता है कि 28 दिसंबर को सुबह 10 से दोपहर 2 बजे तक लिफ्ट संख्या 2 की नियमित जांच होगी।",
                "highlight_label": "MATCHED CITATION · LINE 3",
                "highlight_text": "मासिक रखरखाव शुल्क ₹3,200 पहले की तरह 10 जनवरी 2027 तक जमा करें। किसी अतिरिक्त शुल्क की घोषणा नहीं की गई है।",
                "body_after": "कृपया भुगतान की रसीद सोसाइटी कार्यालय के WhatsApp नंबर पर साझा करें।",
                "footer_lines": ["सचिव, सूर्योदय RWA · block-ab@suryodayrwa.in"],
            },
            "extracted_markdown": (
                "# सूर्योदय रेज़िडेंट्स एसोसिएशन\n\n"
                "- सूचना क्र.: **RWA-2026-114**\n"
                "- लिफ्ट संख्या 2 जांच: **28 दिसंबर, सुबह 10 से दोपहर 2 बजे**\n"
                "- मासिक शुल्क: **₹3,200** (कोई अतिरिक्त शुल्क नहीं)\n"
                "- अंतिम तिथि: **10 जनवरी 2027**"
            ),
            "summary": [
                {
                    "text": "Lift #2 will undergo routine maintenance on 28 Dec (10 AM – 2 PM).",
                    "cite": "28 Dec",
                    "cite_tone": "neutral",
                },
                {
                    "text": "Monthly maintenance stays ₹3,200 with zero new penalty or surcharge.",
                    "cite": "Line 3",
                    "cite_tone": "settled",
                },
                {
                    "text": "Pay normally by 10 Jan 2027 and drop the receipt on WhatsApp.",
                    "cite": "10 Jan",
                    "cite_tone": "neutral",
                },
            ],
            "checklist": [
                {"id": "c1", "label": "Note Lift #2 maintenance window (28 Dec, 10 AM–2 PM)", "done": True},
                {"id": "c2", "label": "Pay regular ₹3,200 maintenance by 10 Jan 2027", "done": False},
            ],
            "escalation": "",
            "replies": {
                "polite": "Hello RWA Office, received the January maintenance circular. I'll pay ₹3,200 before 10 January and share the receipt.",
                "firm": "Noted circular RWA-2026-114. Payment of ₹3,200 will be completed prior to 10 January 2027.",
                "whatsapp": "Hi, sharing the receipt for ₹3,200 January maintenance (Circular RWA-2026-114). Thanks!",
            },
            "recipient_email": "block-ab@suryodayrwa.in",
            "reply_subject": "Maintenance Receipt — Flat [No.] (RWA-2026-114)",
            "parents_hi": {
                "status_pill": "कोई घबराने की बात नहीं",
                "what_it_is": "यह सोसाइटी की सामान्य सूचना है। ₹3,200 महीना maintenance पहले जैसा ही है, कोई extra fine नहीं है।",
                "next_steps": [
                    "28 दिसंबर को सुबह 10 से 2 बजे तक lift नंबर 2 बंद रहेगी।",
                    "10 जनवरी 2027 तक normal payment करके receipt WhatsApp पर भेज दीजिए।",
                ],
                "voice_script": (
                    "नमस्ते, <happy>कोई घबराने की बात नहीं है।</happy> यह सोसाइटी की सामान्य सूचना है। "
                    "₹3,200 maintenance पहले जैसा ही है, और 28 दिसंबर को सुबह 10 से 2 बजे तक lift नंबर 2 बंद रहेगी। "
                    "आराम से 10 जनवरी तक payment कर दीजिए।"
                ),
            },
            "prism_raw": {
                "action_required": 0.28,
                "financial_risk": 0.12,
                "hard_deadline": 0.72,
                "urgency": 0.9,
                "category": "rwa_circular",
                "recommended_mode": "read_and_ignore",
            },
        },
    },
    {
        "id": "rent-deposit-deduction",
        "tag": "RENT DEPOSIT",
        "tone": "neutral",
        "meta": "₹18,000",
        "title": "Deduction breakdown",
        "subtitle": "Painting & wear-and-tear claim",
        "filename": "exit_deposit_note.jpg",
        "page_count": 1,
        "verdict": {
            "stamp_label": "Dispute this · 79%",
            "stamp_tone": "dispute",
            "recommended_mode": "dispute_reply",
            "urgency": 3,
            "due": "No deadline",
            "category": "Rent deposit",
            "headline": "₹18,000 held for painting & normal wear — ask for itemized bills before agreeing.",
            "source_header": {
                "org": "MOVE-OUT SETTLEMENT NOTE",
                "dept": "Flat 402 · Indiranagar, Bengaluru",
                "date": "23 Dec 2026",
                "meta_lines": ["SECURITY DEPOSIT HELD: ₹1,00,000"],
                "subject": "Subject: Proposed Deductions Before Refund",
                "body_before": "Following your exit inspection on 22 December 2026, the following deductions are proposed:",
                "highlight_label": "MATCHED CITATION · LINE 5",
                "highlight_text": "Full interior repainting ₹14,000 + deep cleaning ₹4,000 = ₹18,000 total deduction. Net refund: ₹82,000.",
                "body_after": "Please confirm your UPI/account details to initiate the ₹82,000 balance transfer.",
                "footer_lines": ["No contractor invoices or move-in comparison attached."],
            },
            "extracted_markdown": (
                "# MOVE-OUT SETTLEMENT NOTE\n\n"
                "- Total deposit: **₹1,00,000**\n"
                "- Proposed painting deduction: **₹14,000** (no invoice attached)\n"
                "- Deep cleaning: **₹4,000**\n"
                "- Total proposed deduction: **₹18,000**\n"
                "- Refund offered: **₹82,000**"
            ),
            "summary": [
                {
                    "text": "Landlord proposes deducting ₹18,000 for painting and cleaning.",
                    "cite": "Line 5",
                    "cite_tone": "dispute",
                },
                {
                    "text": "No itemized contractor bills or damage photos are attached.",
                    "cite": "No bills",
                    "cite_tone": "neutral",
                },
                {
                    "text": "Normal wear-and-tear isn't automatically deductible without a signed exit clause.",
                    "cite": "Lease check",
                    "cite_tone": "action",
                },
            ],
            "checklist": [
                {"id": "c1", "label": "Check Leave & License agreement for a mandatory repaint clause", "done": False},
                {"id": "c2", "label": "Pull timestamped move-in and move-out wall photos", "done": False},
                {"id": "c3", "label": "Send written request for itemized invoices before accepting ₹82,000", "done": False},
            ],
            "escalation": "Written itemized bill request → Society / mediation → Consumer forum",
            "replies": {
                "polite": (
                    "Hi [Landlord Name], thanks for sharing the exit note. Before we close the refund, "
                    "could you please share the contractor quotes/invoices for ₹14,000 painting and ₹4,000 cleaning "
                    "so I can review against our agreement?"
                ),
                "firm": (
                    "Hello [Landlord Name], regarding the ₹18,000 deduction from my ₹1,00,000 deposit, "
                    "please share itemized GST invoices and point to the specific lease clause covering normal wear "
                    "and tear. Until reviewed, kindly release the undisputed ₹82,000 balance."
                ),
                "whatsapp": (
                    "Hi, saw the ₹18,000 deduction note. Can you share the actual painting/cleaning bills "
                    "and release the undisputed ₹82,000 meanwhile? Happy to close this cleanly this week."
                ),
            },
            "recipient_email": "",
            "reply_subject": "Security Deposit Refund — Flat 402 Exit Settlement",
            "parents_hi": {
                "status_pill": "Bills पहले मांगिए",
                "what_it_is": "यह मकान मालिक का deposit settlement note है। ₹1,00,000 में से ₹18,000 painting के नाम पर काट रहे हैं।",
                "next_steps": [
                    "बिना असली bill देखे ₹18,000 की कटौती मत मानिए।",
                    "हमने polite message तैयार किया है — पहले उन्हें bills भेजने को बोलिए।",
                ],
                "voice_script": (
                    "नमस्ते, यह मकान मालिक का deposit letter है। वे ₹1,00,000 में से ₹18,000 painting के काट रहे हैं। "
                    "अभी मानने की ज़रूरत नहीं है — पहले उनसे असली bills और agreement की शर्त मांग लीजिए। हमने message तैयार कर दिया है।"
                ),
            },
            "prism_raw": {
                "action_required": 0.86,
                "financial_risk": 0.79,
                "hard_deadline": 0.22,
                "urgency": 2.4,
                "category": "lease_property",
                "recommended_mode": "dispute_reply",
            },
        },
    },
]

SAMPLE_MAP = {s["id"]: s for s in SAMPLES}
