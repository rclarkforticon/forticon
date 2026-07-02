# HubSpot Setup — Discovery Dashboard

This form submits directly from the browser to HubSpot's public Forms Submission API — no backend server involved. Before it will work, you need to do two things in HubSpot: **(1) create the custom Contact properties**, then **(2) create a Form** that uses them. This takes about 20–30 minutes.

Your Portal ID (already in the code): `6515005`

---

## 1. Create the custom Contact properties

Go to **Settings → Properties → Contact properties → Create property** and create each of the following. Group them under a new property group called "Discovery Questionnaire" to keep things tidy.

| Internal Name | Label | Field Type | Options (value → label) |
|---|---|---|---|
| `contact_role` | Your Role | Dropdown select | `property_manager`→Property Manager, `regional_property_manager`→Regional Property Manager, `hoa_board_member`→HOA Board Member, `owner`→Owner, `facilities_director`→Facilities Director, `other`→Other |
| `preferred_contact_method` | Preferred Contact Method | Dropdown select | `email`→Email, `phone`→Phone Call, `text`→Text, `in_person`→In Person |
| `contractor_priorities` | Contractor Priorities | Multiple checkboxes | `price`→Price, `quality`→Quality of work, `communication`→Communication, `minimizing_disruption`→Minimizing tenant disruption, `warranty_reliability`→Warranty/reliability, `speed`→Speed of completion |
| `contractor_priorities_other` | Contractor Priorities — Notes | Single-line text | — |
| `relationship_type` | Relationship Type | Dropdown select | `one_time`→One-time project, `long_term_partnership`→Long-term partnership, `not_sure`→Not sure yet |
| `property_address` | Property Name & Address | Single-line text | — |
| `work_type_needed` | Work Type Needed | Multiple checkboxes | `asphalt_paving`→Asphalt Paving, `concrete`→Concrete, `ada_improvements`→ADA Improvements, `seal_coating`→Seal Coating, `striping`→Striping, `not_sure`→Not sure, need assessment |
| `decision_timeline` | Decision Timeline | Dropdown select | `asap_30_days`→ASAP (30 days), `1_3_months`→1–3 months, `3_6_months`→3–6 months, `6_plus_months`→6+ months, `just_exploring`→Just exploring |
| `decision_makers` | Decision Makers | Dropdown select | `just_me`→Just me, `my_team`→My team, `hoa_board_approval`→HOA/Board approval required, `owner_approval`→Owner approval required |
| `decision_makers_other` | Decision Makers — Notes | Single-line text | — |
| `prior_work_history` | Prior Work History | Dropdown select | `yes_recently`→Yes, recently, `yes_a_while_ago`→Yes, a while ago, `no_first_time`→No, first time |
| `prior_work_details` | Prior Work Details | Multi-line text | — |
| `other_bids` | Other Bids | Dropdown select | `yes_have_some`→Yes, have some, `yes_planning_to`→Yes, planning to, `no`→No, `not_sure`→Not sure |
| `property_occupancy` | Property Occupancy | Dropdown select | `fully_occupied`→Fully occupied, `mostly_occupied`→Mostly occupied, `under_renovation`→Under renovation, `vacant_low_occupancy`→Vacant/low occupancy |
| `project_concerns` | Project Concerns | Multiple checkboxes | `business_disruption`→Business/tenant disruption, `safety_traffic_control`→Safety & traffic control, `budget`→Staying on budget, `timeline`→Timeline/scheduling, `long_term_durability`→Long-term durability, `ada_compliance`→ADA compliance |
| `project_concerns_other` | Project Concerns — Notes | Single-line text | — |
| `additional_notes` | Additional Notes | Multi-line text | — |

The standard fields (Full Name → First/Last Name, Company, Email, Phone) already exist in HubSpot — no need to create those.

**Tip:** When you get to the "Options" step for a dropdown/checkbox property, the left value is the **internal value** — type it exactly as shown (lowercase, underscores). The label is what your team sees in HubSpot; it can be worded however you like.

---

## 2. Create the Form

1. Go to **Marketing → Forms → Create form** (choose a "Regular" form, not a pop-up).
2. Add every field from the table above, plus: First Name, Last Name, Email, Phone Number, Company Name.
3. Set these as **required** in the form builder to match the site's required fields: First Name, Last Name, Email, Phone Number, Company Name, `contact_role`, `preferred_contact_method`, `property_address`, `work_type_needed`, `decision_timeline`, `decision_makers`.
4. Under **Options → Notifications**, add `info@forticon.com` as a recipient so your team gets emailed on every submission. This is native HubSpot behavior — no extra email service needed.
5. Publish the form (it doesn't need to be embedded anywhere with HubSpot's own embed code — the dashboard site submits to it directly via the API).
6. Open the form, go to its URL or embed code, and copy the **Form GUID** — a string like `a1b2c3d4-e5f6-7890-abcd-1234567890ab`. It's in the URL (`.../forms/editor/<FORM_GUID>/edit`) or in the embed snippet HubSpot shows you.

---

## 3. Wire it into the site

Open [`assets/js/main.js`](assets/js/main.js) and update the top of the file:

```js
var HUBSPOT_PORTAL_ID = "6515005"; // already correct
var HUBSPOT_FORM_GUID = "REPLACE_WITH_YOUR_FORM_GUID"; // paste the GUID from step 2.6
```

Save, redeploy (see `DEPLOY.md`), and submit a real test entry from the live site to confirm it lands in HubSpot as a Contact and the notification email arrives at info@forticon.com.

---

## Notes / limitations

- This uses HubSpot's public Forms Submission API, which is designed for exactly this (custom-coded forms). No API key or private app token is exposed in the browser.
- If you ever want submissions to also create a **Deal** automatically, that needs a HubSpot workflow: Settings → Automation → Workflows → "Contact-based" → trigger "became a member of [this form's list]" → action "Create deal." That's a follow-up enhancement, not required for launch.
