// ===== Documents: letterhead, payslip, letters, organisation chart =====
// Used by the website (team / letterhead pages) and the staff panel (printing).

const LOGO_SVG = `<svg viewBox="0 0 114 120" aria-hidden="true"><rect x="38" y="8" width="38" height="104" rx="11" fill="currentColor"/><rect x="6" y="38" width="102" height="40" rx="11" fill="currentColor"/><path class="lg-sw" d="M83 9c19 6 21 30 2 50C68 76 54 90 52 113c-6-20 3-36 20-52 16-15 22-35 11-52z" fill="#14b3c4"/><circle cx="54" cy="31" r="9.5" fill="#fff"/><path d="M17 54c14-5 33-5 47-11 7-3 13-8 17-14-3 12-12 21-22 28-10 7-16 17-19 31-1 6-2 12 0 19-8-13-8-29 0-41-6-6-13-9-23-12z" fill="#fff"/></svg>`;

function money(n) { return Number(n || 0).toLocaleString('en-PK'); }

// 72415 -> "Seventy-Two Thousand Four Hundred Fifteen Rupees Only"
function amountInWords(n) {
  n = Math.round(Number(n) || 0);
  if (n === 0) return 'Zero Rupees Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = x => x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? '-' + ones[x % 10] : '');
  const three = x => (x >= 100 ? ones[Math.floor(x / 100)] + ' Hundred' + (x % 100 ? ' ' : '') : '') + (x % 100 ? two(x % 100) : '');
  const parts = [];
  [[1e9, 'Billion'], [1e6, 'Million'], [1e3, 'Thousand']].forEach(([v, w]) => { if (n >= v) { parts.push(three(Math.floor(n / v)) + ' ' + w); n %= v; } });
  if (n) parts.push(three(n));
  return parts.join(' ') + ' Rupees Only';
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function periodLabel(p) { const [y, m] = p.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; }
function fyFor(p) { const [y, m] = p.split('-').map(Number); const s = m >= 7 ? y : y - 1; return `${s}-${String(s + 1).slice(2)}`; } // Pakistan FY: July–June
function longDate(d) { return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }

// ---------- letterhead ----------
// Letterhead design saved by staff (Letters → Letterhead design); falls back to the hospital's phone, email and address
function letterheadCfg() {
  const H = typeof HOSPITAL !== 'undefined' ? HOSPITAL : {};
  let c = H.letterhead || {};
  if (typeof c === 'string') { try { c = JSON.parse(c); } catch { c = {}; } }
  return { lines: Array.isArray(c.lines) && c.lines.length ? c.lines : [H.phone1, H.phone2, H.email, H.address].filter(Boolean),
    watermark: c.watermark !== false, bar: c.bar !== false, footer: c.footer || '', ref_format: c.ref_format || 'AMC/{YYYY}/{NNNN}' };
}
function letterheadHTML(content, opts = {}) {
  const H = typeof HOSPITAL !== 'undefined' ? HOSPITAL : {}, cfg = letterheadCfg();
  const contacts = cfg.lines.filter(Boolean);   // no website address unless staff add one
  const footer = opts.footer != null && opts.footer !== '' ? opts.footer : esc(cfg.footer);
  return `<div class="lh-page" data-no-tr>
    ${cfg.bar ? '<div class="lh-bar"></div>' : ''}
    ${cfg.watermark ? `<div class="lh-watermark">${LOGO_SVG}</div>` : ''}
    <header class="lh-head">
      <div class="lh-brand"><img class="lh-lockup" src="brand/logo-horizontal.svg" alt="${esc(H.legal_name || 'Ali Medical Complex')}">
        ${H.legal_name && H.legal_name !== 'Ali Medical Complex' ? `<div class="lh-name">${esc(H.legal_name)}</div>` : ''}</div>
      <ul class="lh-contact">${contacts.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
    </header>
    <main class="lh-body">${content}</main>
    ${footer ? `<footer class="lh-foot">${footer}</footer>` : ''}
  </div>`;
}
function verifyFooter(ref, code) {
  const H = typeof HOSPITAL !== 'undefined' ? HOSPITAL : {};
  const url = (H.website || 'https://alimedicalcomplex.health/').replace(/\/?$/, '/') + 'verify.html';
  return `${ref ? `Ref: <b>${esc(ref)}</b> · ` : ''}Verify this document at <b>${esc(url.replace(/^https?:\/\//, ''))}</b> using code <b>${esc(code || '— (draft) —')}</b>`;
}

// ---------- payslip ----------
// Layout follows the common Pakistani salary-slip format: details grid, then
// Pay & Allowances | Others Allowances | Deductions, then Gross Pay and Net Amount.
const OTHER_ALLOW = /medical|fuel|driver|dvr|conveyance|transport|arrear|overtime|big city|disl|other|incentive/i;
const PS_STD = {
  pay: [['Basic', /^basic/i], ['HRA', /hra|house/i], ['Utility', /utilit/i], ['Adhoc 15%', /adhoc|ad-hoc/i], ['Eid Bonus', /bonus/i]],
  oth: [['Fuel & Dvr Allowance', /fuel|dvr|driver/i], ['Medical Allowance', /medical/i], ['Disl/Big City Allce', /disl|big city/i], ['Arrears', /arrear/i], ['Others Add', /^others? add/i]],
  ded: [['Income Tax', /tax/i], ['Provident Fund', /provident|\bpf\b/i], ['Misc. Deduction', /misc/i], ['Adv/Loan', /adv|loan/i], ['Others Ded', /^others? ded/i], ['Incremental Difference', /increment/i]]
};
// Put lines into the sample's fixed rows (shown as 0 when empty); anything else is added below them
function psColumn(lines, std) {
  const used = new Set();
  const rows = std.map(([label, re]) => {
    const hits = lines.filter((x, k) => !used.has(k) && re.test(x.name) && used.add(k));
    return { name: label, amount: hits.reduce((t, x) => t + Number(x.amount || 0), 0) };
  });
  lines.forEach((x, k) => { if (!used.has(k)) rows.push({ name: x.name, amount: Number(x.amount || 0) }); });
  return rows;
}
function payslipHTML(s) {
  const d = s.data;
  const otherRe = new RegExp(PS_STD.oth.map(([, r]) => r.source).join('|') + '|conveyance|transport|overtime|incentive', 'i');
  const pay = psColumn(d.earnings.filter(x => !otherRe.test(x.name)), PS_STD.pay);
  const oth = psColumn(d.earnings.filter(x => otherRe.test(x.name)), PS_STD.oth);
  const ded = psColumn(d.deductions, PS_STD.ded);
  const rows = Math.max(pay.length, oth.length, ded.length);
  const n = x => x ? esc(x.name) : '', a = x => x ? String(Math.round(x.amount)) : '';
  let body = '';
  for (let i = 0; i < rows; i++) body += `<tr><td class="lbl">${n(pay[i])}</td><td class="amt i">${a(pay[i])}</td><td class="lbl">${n(oth[i])}</td><td class="amt">${a(oth[i])}</td><td class="lbl">${n(ded[i])}</td><td class="amt">${a(ded[i])}</td></tr>`;
  const stamp = s.status === 'void' ? '<span class="ps-stamp">VOID</span>' : s.status === 'draft' ? '<span class="ps-stamp">DRAFT</span>' : '';
  const [mon, yr] = String(d.period_label).split(' ');
  const title = `Salary Slip for the Month of ${esc(mon)}${d.title_note ? ' ' + esc(d.title_note) : ''}, ${esc(yr)}`;
  return `<div class="ps-page" data-no-tr>
    ${stamp}
    <div class="ps-logo"><img src="brand/logo-stacked.svg" alt="Ali Medical Complex"></div>
    <div class="ps-title">${title}</div>
    <table class="ps">
      <colgroup><col style="width:18%"><col style="width:10%"><col style="width:22%"><col style="width:12%"><col style="width:19%"><col style="width:19%"></colgroup>
      <tr><th rowspan="2" class="hd">Name and<br>Designation:</th><td rowspan="2" colspan="3" class="val">${esc(d.name)}${d.designation ? ', ' + esc(d.designation) : ''}</td><th class="hd">BPS:</th><td class="val">${esc(d.bps || '0')}</td></tr>
      <tr><th class="hd">Stage:</th><td class="val">${esc(d.stage || '0')}</td></tr>
      <tr><th class="hd">DOJ</th><td colspan="3" class="val">${d.join_date ? new Date(d.join_date + 'T00:00:00').toLocaleDateString('en-US') : ''}</td><th class="hd">Days:</th><td class="val">${d.days_attended ?? d.working_days ?? ''}</td></tr>
      <tr><th class="hd">Branch</th><td colspan="3" class="val">${esc(d.department || '')}</td><th class="hd">Emp. Code:</th><td class="val">${esc(d.emp_code)}</td></tr>
      <tr><th class="hd">A/C #</th><td colspan="5" class="acc">${esc(d.bank_account || '')}</td></tr>
      <tr class="cols"><th>Pay &amp; Allowances</th><th>Amount</th><th>Others Allowances</th><th>Amount</th><th>Deductions</th><th>Amount</th></tr>
      ${body}
      <tr class="tot"><th colspan="5">Gross Pay</th><td class="val">${Math.round(d.gross)}</td></tr>
      <tr class="tot"><th colspan="5">Net Amount</th><td class="val">${Math.round(d.net)}</td></tr>
      <tr><td colspan="6" class="blank"><span class="ps-note">This is a system-generated payslip and does not require a signature or stamp.</span>${s.verify_code ? `<span class="ps-verify">Verification code ${esc(s.verify_code)}</span>` : ''}</td></tr>
    </table>
  </div>`;
}

// ---------- letters ----------
const nl2p = t => esc(t || '').split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

function signatureBlock(d) {
  return `<div class="sig">
    <p>${esc(d.closing || 'Yours faithfully,')}</p>
    <div class="sign-line" style="margin-top:46px"></div>
    <b>${esc(d.sign_name || '')}</b><br>${esc(d.sign_title || '')}<br>${esc(d.employer || '')}
    ${d.sign_phone ? `<br>Telephone: ${esc(d.sign_phone)}` : ''}${d.sign_email ? `<br>Email: ${esc(d.sign_email)}` : ''}
  </div>`;
}

function generalLetterHTML(d, ref, code, status) {
  return letterheadHTML(`
    ${status === 'void' ? '<div class="doc-title"><span class="void">VOID</span></div>' : ''}
    <div class="ltr-top"><div>${d.to_name || d.to_lines ? `To<br><b>${esc(d.to_name || '')}</b><br>${esc(d.to_lines || '').replace(/\n/g, '<br>')}` : ''}</div>
      <div class="ltr-date">${ref ? `Ref: ${esc(ref)}<br>` : ''}<b>${longDate(d.date)}</b></div></div>
    ${d.subject ? `<p class="subj">Subject: ${esc(d.subject)}</p>` : ''}
    ${d.salutation ? `<p>${esc(d.salutation)}</p>` : ''}
    ${nl2p(d.body)}
    ${signatureBlock(d)}
  `);
}

// ---------- letter written in the rich text editor ----------
// Only safe formatting is kept (no scripts, no outside images or frames).
const RT_TAGS = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'SUB', 'SUP', 'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'HR', 'A', 'SPAN', 'DIV', 'FONT', 'BLOCKQUOTE']);
const RT_DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'IMG', 'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA', 'SELECT', 'VIDEO', 'AUDIO', 'TEMPLATE']);
const RT_STYLE = /^(text-align|color|background-color|font-size|font-weight|font-style|text-decoration|text-decoration-line|width|border|border-collapse|padding|margin-left|line-height|vertical-align)$/i;
function cleanHTML(html) {
  const t = document.createElement('template'); t.innerHTML = String(html || '');
  const walk = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 8) return n.remove();
    if (n.nodeType !== 1) return;
    if (RT_DROP.has(n.tagName)) return n.remove();
    walk(n);
    if (!RT_TAGS.has(n.tagName)) { n.replaceWith(...n.childNodes); return; }
    [...n.attributes].forEach(a => {
      const k = a.name.toLowerCase();
      if (k === 'style') {
        const keep = a.value.split(';').map(x => x.trim()).filter(x => { const [p, v = ''] = x.split(':'); return RT_STYLE.test((p || '').trim()) && !/url\(|expression|javascript/i.test(v); });
        keep.length ? n.setAttribute('style', keep.join('; ')) : n.removeAttribute('style');
      } else if (k === 'href' && n.tagName === 'A') { if (!/^(https?:|mailto:|tel:)/i.test(a.value.trim())) n.removeAttribute('href'); }
      else if ((k === 'colspan' || k === 'rowspan') && /^\d{1,2}$/.test(a.value)) {}
      else if (n.tagName === 'FONT' && (k === 'size' || k === 'color') && /^[#\w ]{1,20}$/.test(a.value)) {}
      else if (k === 'class' && /^(pg-break|subj|sig-block|lt-table)$/.test(a.value)) {}
      else n.removeAttribute(a.name);
    });
  });
  walk(t.content);
  return t.innerHTML;
}
const PAGE_BREAK = '<div class="pg-break"></div>';
// d.html = letter body; d.show_ref adds "Ref" and date at the top right of page 1
function letterheadLetterHTML(d, ref, status) {
  const pages = cleanHTML(d.html || '').split(/<div class="pg-break"><\/div>/);
  return pages.map((body, i) => letterheadHTML(`
    ${status === 'void' ? '<div class="doc-title"><span class="void">VOID</span></div>' : ''}
    ${i === 0 && d.show_ref !== false ? `<div class="ltr-top"><div></div><div class="ltr-date">${ref ? `Ref: ${esc(ref)}<br>` : ''}<b>${d.date ? longDate(d.date) : ''}</b></div></div>` : ''}
    <div class="rt-body">${body}</div>`)).join('');
}
// reference number from a format such as AMC/{YYYY}/{NNNN}: the next number not used yet
function nextRefNo(format, used, date) {
  const y = String(date || new Date().toISOString()).slice(0, 4), f = format || 'AMC/{YYYY}/{NNNN}';
  const taken = new Set((used || []).map(x => String(x).toLowerCase()));
  const make = n => f.replace(/\{YYYY\}/g, y).replace(/\{YY\}/g, y.slice(2)).replace(/\{(N+)\}/g, (m, ns) => String(n).padStart(ns.length, '0'));
  if (!/\{N+\}/.test(f)) return make(0);
  let n = 1; while (taken.has(make(n).toLowerCase()) && n < 100000) n++;
  return make(n);
}

function referenceLetterHTML(d, ref, code, status) {
  const duties = (d.duties || '').split('\n').map(x => x.trim()).filter(Boolean);
  return letterheadHTML(`
    ${status === 'void' ? '<div class="doc-title"><span class="void">VOID</span></div>' : ''}
    <div class="ltr-top"><div>To Whom It May Concern</div><div class="ltr-date">${ref ? `Ref: ${esc(ref)}<br>` : ''}<b>${longDate(d.date)}</b></div></div>
    <p class="subj">Re: Employment Verification for ${esc(d.employee_name)}</p>
    <p>This letter confirms that ${esc(d.employee_name)}${d.cnic ? `, holder of CNIC/Passport No. ${esc(d.cnic)},` : ''} ${d.end_date ? 'was' : 'is'} employed by ${esc(d.employer)} as ${esc(d.title)} from ${longDate(d.start_date)} to ${d.end_date ? longDate(d.end_date) : 'the present'}.
      The employment ${d.end_date ? 'was' : 'is'} ${esc(d.emp_type.toLowerCase())}, averaging ${esc(d.hours)} hours per week${d.salary ? `, and the employee ${d.end_date ? 'received' : 'receives'} a gross salary of PKR ${money(d.salary)} per ${esc(d.salary_per || 'month')}` : ''}.</p>
    <h4>Employment Details</h4>
    <table class="kv">
      <tr><th>Employer</th><td>${esc(d.employer)}</td></tr>
      <tr><th>Business address</th><td>${esc(d.address)}</td></tr>
      <tr><th>Employee</th><td>${esc(d.employee_name)}</td></tr>
      <tr><th>Official position title</th><td>${esc(d.title)}</td></tr>
      <tr><th>Employment period</th><td>${longDate(d.start_date)} to ${d.end_date ? longDate(d.end_date) : 'Present'}</td></tr>
      <tr><th>Hours and employment type</th><td>${esc(d.emp_type)}, ${esc(d.hours)} hours per week</td></tr>
      ${d.salary ? `<tr><th>Gross remuneration</th><td>PKR ${money(d.salary)} per ${esc(d.salary_per || 'month')}</td></tr>` : ''}
      ${d.supervisor ? `<tr><th>Immediate supervisor</th><td>${esc(d.supervisor)}</td></tr>` : ''}
      <tr><th>Referee</th><td>${esc([d.sign_name, d.sign_title, d.sign_phone, d.sign_email].filter(Boolean).join(', '))}</td></tr>
    </table>
    ${duties.length ? `<h4>Primary Duties and Responsibilities</h4><p>Throughout the above employment, ${esc(d.employee_name)} performed the following duties:</p>
      <ul class="duties">${duties.map(x => `<li>${esc(x.replace(/^[-•*]\s*/, ''))}</li>`).join('')}</ul>` : ''}
    ${d.supervisor || d.manages ? `<h4>Reporting and Organisational Structure</h4>
      <p>${d.supervisor ? `${esc(d.employee_name)} reported to ${esc(d.supervisor)}.` : ''}
      ${d.manages ? ` The employee managed or coordinated the following positions/functions: ${esc(d.manages)}.` : ''}
      ${d.clinical_lead ? ` ${esc(d.clinical_lead)} retained responsibility for clinical governance and professional clinical supervision.` : ''}
      ${d.attach_chart ? ' An organisation chart confirming these relationships is attached to this letter.' : ''}</p>` : ''}
    <h4>Confirmation</h4>
    <p>I confirm that the information in this letter is true and correct and is based on the employer's employment, payroll and operational records.
      ${duties.length ? `${esc(d.employee_name)} performed the duties described above during the stated period of employment.` : ''}</p>
    <p>Should further information be required, please contact me using the details below.</p>
    ${signatureBlock(d)}
  `);
}

// ---------- organisation chart ----------
// Laid out like the hospital's own chart: blue boxes with name and designation, joined by arrows.
// Each person has a layout for the people under them:
//   row    – side by side under a line (arrows down)
//   column – a list below them, fed from a line on the left (arrows right)
//   rail   – a row of boxes under a line that continues to a rail on the right; the rest hang off the rail (arrows left)
// "junction" entries draw lines only (no box). Lines are drawn after layout from the real box positions.
const GRP_LABEL = { leadership: 'Management', clinical: 'Clinical Services', allied: 'Allied Health', nursing: 'Nursing', admin: 'Administration & Finance', support: 'Support Services', group: '', junction: '', staff: '' };
const isPerson = p => p && p.grp !== 'group' && p.grp !== 'junction';

function orgTree(list) {
  const by = {}; list.forEach(p => (by[p.parent_id ?? 'root'] = by[p.parent_id ?? 'root'] || []).push(p));
  const ids = new Set(list.map(p => p.id));
  const roots = list.filter(p => p.parent_id == null || !ids.has(p.parent_id));
  const kids = p => (by[p.id] || []).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  return { roots, kids };
}
// one box: leaders show their designation above the name, everyone else below it
function ocBox(p, depth, small, isHead, g) {
  const gc = 'g-' + (g || p.grp || 'staff');
  if (p.grp === 'junction') return '';
  if (p.grp === 'group') return `<div class="ob grp lv2 ${gc}" data-oc="${p.id}"><b>${esc(p.name)}</b></div>`;
  const top = depth < 2 || /^head of/i.test(p.role || '');
  // colour by level: director, manager, heads of a team, everyone else
  const lv = depth === 0 ? 'lv0' : depth === 1 ? 'lv1' : isHead ? 'lv2' : 'lv3';
  const role = p.role ? `<span class="ob-r">${esc(p.role)}</span>` : '', q = p.qualification ? `<small>${esc(p.qualification)}</small>` : '';
  return `<div class="ob ${lv} ${gc} ${depth < 2 ? 'xl' : ''} ${top ? 'top' : ''} ${small ? 'sm' : ''}" data-oc="${p.id}">${top ? role : ''}<b>${esc(p.name)}</b>${top ? '' : role}${q}</div>`;
}
function ocKids(p, ch, kids, depth) {
  const lay = ['row', 'column', 'stack'].includes(p.layout) ? p.layout : 'column';
  const small = lay === 'row' && ch.length >= 3;
  const label = p.child_label ? `<div class="on-label" data-for="${p.id}">${esc(p.child_label)}</div>` : '';
  return `${label}<div class="on-kids k-${lay} ${label ? 'lbl' : ''}">${ch.map(c => ocNode(c, kids, depth + 1, small && !kids(c).length)).join('')}</div>`;
}
function ocNode(p, kids, depth = 0, small = false) {
  const ch = kids(p), box = ocBox(p, depth, small, ch.length > 0, p.grp === 'group' && ch[0] ? ch[0].grp : p.grp);
  if (!ch.length) return `<div class="on">${box}</div>`;
  if (p.layout === 'rail') {
    const [top, ...rest] = ch;
    const heads = top.grp === 'junction' ? kids(top) : [top];
    const items = rest.flatMap(r => r.grp === 'junction' ? kids(r) : [r]);
    const [first, ...others] = heads, n = Math.max(heads.length, 2);
    const fk = first ? kids(first) : [];
    return `<div class="on on-rail" data-rail="${p.id}">${box}<div class="rail-g" style="grid-template-columns:repeat(${n},auto)">
      ${first ? `<div class="rail-h first">${ocBox(first, depth + 1, false, fk.length > 0, first.grp === 'group' && fk[0] ? fk[0].grp : first.grp)}</div>` : ''}
      ${others.map(o => `<div class="rail-h">${ocNode(o, kids, depth + 1)}</div>`).join('')}
      <div class="rail-l">${fk.length ? ocKids(first, fk, kids, depth + 1) : ''}</div>
      <div class="rail-r" style="grid-column:2 / span ${n - 1}">${items.map(c => `<div class="rail-i">${ocNode(c, kids, depth + 1)}</div>`).join('')}</div>
    </div></div>`;
  }
  const lay = ['row', 'column', 'stack'].includes(p.layout) ? p.layout : 'column';
  return `<div class="on on-${lay}">${box}${ocKids(p, ch, kids, depth)}</div>`;
}
// Simple indented list (kept for anything that wants a text version)
function orgListHTML(list) {
  const { roots, kids } = orgTree(list);
  const li = p => { const ch = kids(p);
    const sub = ch.length ? `<ul class="oc-list">${ch.map(li).join('')}</ul>` : '';
    return p.grp === 'junction' ? ch.map(li).join('') : `<li><b>${esc(p.name)}</b>${p.role ? ` – ${esc(p.role)}` : ''}${sub}</li>`; };
  return `<ul class="oc-list oc-root">${roots.map(li).join('')}</ul>`;
}
const OC_DATA = [];
function orgChartHTML(list, opts = {}) {
  if (!list.length) return '<p class="muted">No team members to show yet.</p>';
  const { roots, kids } = orgTree(list), i = OC_DATA.push(list) - 1, head = roots.find(isPerson);
  const sign = opts.sign && head ? `<div class="oc-sign">${esc(head.name)}<br>${esc(head.role || '')}</div>` : '';
  const used = new Set(list.map(p => p.grp));
  const legend = opts.legend === false ? '' : `<div class="oc-key">${Object.entries(GRP_LABEL).filter(([k, v]) => v && used.has(k))
    .map(([k, v]) => `<span><i class="g-${k}"></i>${esc(v)}</span>`).join('')}</div>`;
  return `<div class="tree-fit ${opts.scroll ? 'scroll' : ''}" ${opts.minZoom ? `data-minz="${opts.minZoom}"` : ''}><div class="tree" data-no-tr data-oc-set="${i}">${roots.map(r => ocNode(r, kids)).join('')}<div class="oc-foot">${sign}${legend}</div></div></div>`;
}
// Draw the connecting lines and arrows from where the boxes actually ended up
function ocDraw(tree) {
  const list = OC_DATA[tree.dataset.ocSet]; if (!list) return;
  tree.querySelectorAll(':scope > svg.oc-lines').forEach(s => s.remove());
  const { roots, kids } = orgTree(list);
  const T = tree.getBoundingClientRect(); if (!T.width) return;
  const z = T.width / tree.offsetWidth || 1;
  const box = el => { const r = el.getBoundingClientRect(), l = (r.left - T.left) / z, t = (r.top - T.top) / z, w = r.width / z, h = r.height / z;
    return { l, t, r: l + w, b: t + h, cx: l + w / 2, cy: t + h / 2 }; };
  const R = id => { const el = tree.querySelector(`[data-oc="${id}"]`); return el ? box(el) : null; };
  const d = [], tips = [], entry = new Map();
  const L = (x1, y1, x2, y2) => d.push(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
  const A = (x, y, dir) => tips.push(dir === 'd' ? `${x - 5},${y - 9} ${x + 5},${y - 9} ${x},${y}` : dir === 'r' ? `${x - 9},${y - 5} ${x - 9},${y + 5} ${x},${y}` : `${x + 9},${y - 5} ${x + 9},${y + 5} ${x},${y}`);
  const topOf = c => { if (c.grp !== 'junction') { const r = R(c.id); return r && { x: r.cx, y: r.t }; } return entry.get(c.id); };
  function rail(p, ch) {
    const [top, ...rest] = ch;
    const heads = (top.grp === 'junction' ? kids(top) : [top]).map(c => R(c.id)).filter(Boolean);
    const items = rest.flatMap(r => r.grp === 'junction' ? kids(r) : [r]).map(c => R(c.id)).filter(Boolean);
    if (!heads.length) return;
    const el = tree.querySelector(`[data-rail="${p.id}"] > .rail-g`), g = el ? box(el) : null;
    const y = Math.min(...heads.map(r => r.t)) - 15, x = Math.max(...heads.concat(items).map(r => r.r), g ? g.r - 10 : 0) + 4;
    L(Math.min(...heads.map(r => r.cx)), y, x, y);
    heads.forEach(r => { L(r.cx, y, r.cx, r.t); A(r.cx, r.t, 'd'); });
    if (items.length) { L(x, y, x, items[items.length - 1].cy); items.forEach(r => { L(x, r.cy, r.r, r.cy); A(r.r, r.cy, 'l'); }); }
    entry.set(p.id, { x: (Math.max(...heads.map(r => r.cx)) + x) / 2, y });
  }
  function draw(p) {
    const ch = kids(p);
    if (p.layout === 'rail') { ch.forEach(c => c.grp === 'junction' ? kids(c).forEach(draw) : draw(c)); if (ch.length) rail(p, ch); return; }
    ch.forEach(draw);
    if (!ch.length) return;
    const pr = p.grp === 'junction' ? null : R(p.id);
    const lab = tree.querySelector(`.on-label[data-for="${p.id}"]`);
    if (p.layout === 'row') {
      const ts = ch.map(topOf).filter(Boolean); if (!ts.length) return;
      const y = Math.min(...ts.map(t => t.y)) - 15, xs = ts.map(t => t.x);
      if (pr) { L(pr.cx, pr.b, pr.cx, y); xs.push(pr.cx); }
      if (Math.max(...xs) - Math.min(...xs) > 1) L(Math.min(...xs), y, Math.max(...xs), y);
      ts.forEach(t => { L(t.x, y, t.x, t.y); A(t.x, t.y, 'd'); });
      if (!pr) entry.set(p.id, { x: (Math.min(...xs) + Math.max(...xs)) / 2, y });
      if (lab && pr) { lab.style.left = (pr.cx - lab.offsetWidth - 6) + 'px'; lab.style.top = (pr.b + 3) + 'px'; }
      return;
    }
    const rs = ch.map(c => R(c.id)).filter(Boolean); if (!rs.length) return;
    const x = Math.min(...rs.map(r => r.l)) - 16, last = rs[rs.length - 1].cy;
    if (pr && x < pr.l) { L(pr.l, pr.cy, x, pr.cy); L(x, pr.cy, x, last); } else L(x, pr ? pr.b : rs[0].cy, x, last);
    rs.forEach(r => { L(x, r.cy, r.l, r.cy); A(r.l, r.cy, 'r'); });
    if (!pr) entry.set(p.id, { x, y: rs[0].t });
    if (lab && pr) { lab.style.left = (x + 6) + 'px'; lab.style.top = (pr.b + 2) + 'px'; }
  }
  roots.forEach(draw);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'oc-lines'); svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', tree.scrollWidth); svg.setAttribute('height', tree.scrollHeight);
  svg.innerHTML = `<path d="${d.join('')}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>${tips.map(t => `<polygon points="${t}" fill="currentColor"/>`).join('')}`;
  tree.prepend(svg);
}
// Draw the lines, then shrink the chart so it fits its container (and a height limit, if set)
function fitOrgChart(root = document) {
  root.querySelectorAll('.tree-fit').forEach(w => {
    const t = w.firstElementChild; if (!t) return;
    t.style.zoom = 1;
    ocDraw(t);
    const need = t.scrollWidth, have = w.clientWidth; if (!have) return;
    let z = need > have ? have / need : 1;
    const maxH = Number(w.dataset.maxh || 0);
    if (maxH && t.scrollHeight * z > maxH) z = maxH / t.scrollHeight;
    z = Math.max(z, Number(w.dataset.minz || 0));
    t.style.zoom = z.toFixed(3);
  });
}
window.addEventListener('resize', () => fitOrgChart());
if (document.fonts) document.fonts.ready.then(() => fitOrgChart());
// People a person manages: their own reports, looking through connectors and team headings
function directReports(team, id) {
  const out = [];
  const walk = pid => team.filter(t => t.parent_id === pid).sort((a, b) => a.sort_order - b.sort_order).forEach(t => t.grp === 'junction' ? walk(t.id) : out.push(t));
  walk(id); return out;
}
// The person someone reports to, skipping connectors and team headings
function managerOf(team, person) {
  let p = team.find(t => t.id === person.parent_id);
  while (p && !isPerson(p)) p = team.find(t => t.id === p.parent_id);
  return p || null;
}
