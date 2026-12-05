# Ali Medical Complex – Website & Appointment System

Website for Ali Medical Complex, Chungi No. 1, Suraj Miani Road, Multan, with online appointment booking and a staff panel.

**Live site:** https://alimedicalcomplex.health/
**Staff panel:** https://alimedicalcomplex.health/admin.html

Runs completely free: the pages are hosted on GitHub Pages and bookings are stored in Supabase (free plan).

## Pages
| Page | What it does |
|---|---|
| `index.html` | Home: quick actions, specialties, doctors, why us, patient reviews |
| `about.html` | About the hospital, values, facilities |
| `team.html` | Organisation chart, drawn like the hospital's own chart; prints on one A4 landscape page |
| `letterhead.html` | Blank printable A4 letterhead (print or save as PDF) |
| `doctors.html` | All doctors with search, specialty filter and "available today" |
| `doctor.html?id=N` | Doctor profile: qualifications, weekly timetable, leave dates, reviews, book/call/share |
| `services.html` | Each specialty, conditions treated and its doctors |
| `book.html` | 3-step booking with live free slots; confirmation with add-to-calendar, WhatsApp share and print |
| `my-booking.html` | Check status, cancel, book again, and rate the visit once completed |
| `faq.html` | Searchable FAQs |
| `contact.html` | Phone, WhatsApp, map, directions and a message form |
| `admin.html` | Staff panel (see below) |
| `404.html` | Page-not-found page |

## Staff panel
- **Dashboard:** today, pending, upcoming, new messages, reviews waiting; bookings-per-day chart; this month by doctor and by status.
- **Appointments:** date range, doctor, status and search filters; quick ranges; change status; WhatsApp the patient; export CSV (opens in Excel); print.
- **Doctors & Leave:** add/edit doctors, fees, weekly timings, slot length, hide/show; add leave days (booking is blocked those days and patients to call are flagged).
- **Enquiries:** messages from the contact form; reply on WhatsApp; mark read/replied; delete.
- **Reviews:** approve or hide patient reviews before they show on the site.
- **Settings:** announcement banner, phone numbers, WhatsApp number, email, Facebook, OPD text; booking alerts; change password.

## One person, one record (linked sections)
Each person is typed once. A box on the **Org Chart** can be linked to a **doctor profile** (Doctors → Edit → "Person on the org chart") and to a **payroll record** (Payroll → Employees → Edit → "Person on the org chart").
- Change a name on the chart, the doctor profile or the employee record and the other two change with it. Designations stay in step between the chart and payroll; photos between the chart and the doctor profile.
- Draft payslips pick up the new name and designation straight away. Issued payslips and letters never change.
- The default letter signatory follows the person at the top of the chart.
- The Org Chart tab shows a live preview, which records each person is linked to, and a one-page print button.

## Main doctor
Staff panel → Settings → **Main doctor** (currently Dr. Laraib Malik). The main doctor is listed first everywhere, carries a "★ Main Doctor" badge, and is chosen by default on the Book page, the home-page quick booking, and the staff panel's doctor lists. A link to a specific doctor (book.html?doctor=N) still opens that doctor.

## Payroll, payslips and letters (staff panel, separate payroll password)
- **Back-dated payslips (e.g. June 2023 to last month):**
  1. Payroll → Employees: enter each person's joining date (and leaving date if they left), current salary and allowances. If pay changed, set "Current salary applies from" and add the older pay under **Salary history** with the month it started.
  2. Payroll → Payslips: choose **From** and **To** months and click **Create drafts for these months**. Each month uses the salary that applied then, that financial year's tax rates, and only people working that month. Months that already have a payslip are skipped (tick "Re-calculate drafts" to refresh existing drafts after correcting salaries).
  3. The **Payroll register** lists every month from June 2023 with drafts, issued, voided and net totals. Open a month to edit drafts, then **Issue all drafts** (or issue one by one). **Delete all drafts** clears a month's unissued drafts.
- **Tax rates by financial year:** Payroll → Tax & PF settings has a year selector. 2022-23 to 2025-26 are filled with the salaried slabs from each Finance Act; **2026-27 is a copy of 2025-26 until you enter the Finance Act 2026 rates**. Please verify each year.
- **Org Chart tab:** add, edit, move or hide people; who reports to whom. Shown on the website and used in reference letters.
- **Payroll → Employees:** employee code, designation, department, CNIC, joining/leaving date, bank account, basic salary, allowances, Provident Fund %, tax (from slabs, fixed, or none).
- **Payroll → Payslips:** pick a month, create drafts for all employees, edit lines (overtime, deductions, leave days), then **Issue**. Issued payslips are locked and get a verification code; correct mistakes by **Void** and creating a new one. Export CSV for the bank, print one or all.
- Each payslip shows: name, designation, organisation, financial year (July–June), salary period, gross income, allowances, withholding tax, Provident Fund contribution, net income and amount in words.
- **Payroll → Tax & PF settings:** yearly tax slabs (pre-filled with 2025-26 salaried rates; **check against the current Finance Act each July**), default PF %, change payroll password.
- **Letters:** "+ New letter on letterhead" opens the real letterhead page with a rich text editor (headings, bold/italic/underline, sizes, colours, alignment, lists, tables, lines, links, date, signature block, new page). "+ Employment reference letter" fills from employee records and the org chart.
  - Every letter is saved in the register and can be **edited, printed, copied or deleted** at any time.
  - The **reference number** is suggested from the format in Letterhead design (default `AMC/{YYYY}/{NNNN}`) and can be changed to anything; the same number cannot be used twice.
  - **Letterhead design** (Letters tab): contact lines, optional footer text, blue bar, faint logo and the reference number format. Saved and used by every letter and the blank letterhead page.
  - Letters no longer print a "Verify this document" line.

## Logo and colours
The logo is a blue cross with a person figure, a teal swoosh and a heartbeat line, with the name in navy and teal and the tagline "Care you can trust • Multan". Files are in `brand/`: horizontal and stacked versions (SVG and PNG), white versions for dark backgrounds, the icon on its own, and `og-image.png` (the picture shown when the link is shared). Browser and app icons: `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`. The earlier teal shield logo is kept in `brand/shield-logo/`.

Site colours (top of `styles.css`): navy `#0d2b5c`, blue `#1257b8`, teal accent `#14b3c4`.

## Photos, gallery and design
- **Profile photos:** Staff panel → Doctors (Edit) or Org Chart (Edit) → choose a photo. It is cropped square and resized automatically. Until a photo is added, an illustrated avatar is shown.
- **Gallery:** Staff panel → Settings → Website photo gallery (up to 24 real photos of the hospital). Shown on the Home and About pages, with a full-screen viewer.
- **Charts:** weekly timetable (Home), team by department and weekly OPD hours by service (About), hours per day (doctor profiles), all built from live data.
- **Provisional timings:** the starter timetable is marked provisional; the notice text is in Staff panel → Settings. Clear it once real timings are entered.

## Urdu version
Every public page has an **English / اردو** button (top right). Urdu switches the layout to right-to-left with an Urdu (Nastaliq) font and remembers the choice on that device. Translations live in `i18n.js`: to change a wording, edit the Urdu text next to its English sentence. Doctor names, qualifications and bios entered in the staff panel are shown as typed. The staff panel stays in English.

## Booking alerts for staff
- **Live alerts:** while the staff panel is open, new bookings and messages play a sound, show a notification and update the counts (checked every 30 seconds).
- **Telegram alerts (free):** staff panel → Settings → Telegram alerts. Create a bot with @BotFather, paste its token, press Start in the bot (or add it to a staff group), click *Find my chat*, Save, Send test. New bookings, cancellations, messages and reviews then arrive on staff phones even when the panel is closed.

## Other features
- Floating WhatsApp button, announcement banner, mobile-friendly menu.
- Search-engine friendly: page descriptions, Google hospital/FAQ data, `sitemap.xml`.
- Can be added to a phone's home screen with its own icon.
- Spam limits: 3 upcoming bookings and 3 messages per day per phone number; reviews only after a completed visit, and only shown after approval.

## How it works
- Plain HTML, CSS and JavaScript, no build step. Edit a file, push to `main`, and GitHub Pages updates the site in about a minute.
- Data lives in Supabase in a private `amc` schema that is not reachable directly from the internet. The site only calls the `amc_*` database functions (`amc_doctors`, `amc_slots`, `amc_book`, `amc_lookup`, `amc_cancel`, and the password-protected `amc_admin_*` functions).
- The Supabase URL and publishable key are in `common.js`. The publishable key is designed to be public.
- Staff login: 10 wrong attempts lock that device out for 15 minutes; sessions last 12 hours.

## Editing content
- Doctors, fees and timings: staff panel → Doctors (no code needed).
- Phone numbers, WhatsApp, announcement: staff panel → Settings.
- Hospital name and address: top of `common.js`. The letterhead shows phone numbers, email and address only (no website address); issued documents still carry the verification link in their footer. `404.html` assumes the site lives at `/AliComplex/`; change its `<base>` tag if you move to your own domain.
- Colours: CSS variables at the top of `styles.css`.

## Note on Supabase free plan
Free Supabase projects pause after about a week with no activity. Regular bookings keep it active; if it ever pauses, restore it from the Supabase dashboard.

## Domain
The site is hosted free on GitHub Pages and served at **https://alimedicalcomplex.health** (domain registered at Namecheap).
- Namecheap → Domain List → Manage → Advanced DNS: four A records for `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) and a CNAME for `www` → `muhammadhaiderabbas.github.io.`
- GitHub → repo Settings → Pages: custom domain `alimedicalcomplex.health` (kept in the `CNAME` file), **Enforce HTTPS** on.
- The old address `muhammadhaiderabbas.github.io/AliComplex/` redirects to the domain.
- `./set-domain.sh newdomain.com` updates built-in links if the domain ever changes.

## December 2026 changes
- Payslips show only Name and Designation and Employee Code (no BPS, Stage, joining date, days, branch or account number) and no verification code. Issued payslips can still be edited; Void cancels one.
- The public "Verify a Document" page has been removed.
- The main doctor (Dr. Laraib Malik) has no online booking slots; her profile shows "Call to Book".
- Dr. Nouman Mughal is listed as Consultant (Head of Clinical Services), and Pediatrics is no longer listed as a service. Add it back in `common.js` (SPECIALTIES) if a pediatrician joins.
