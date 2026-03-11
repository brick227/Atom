const appData = {
  priorityActions: [
    { text: 'Review 3 elevated accounts without documented revalidation.', severity: 'critical' },
    { text: 'Upload updated configuration baseline for workstation standard build.', severity: 'medium' },
    { text: 'Close POA&M-017 after verifying endpoint patch success.', severity: 'low' }
  ],
  frameworks: [
    { name: 'CMMC Level 2', score: 87, status: 'On Track' },
    { name: 'NIST 800-171', score: 89, status: 'Aligned' },
    { name: 'Internal Secure Build', score: 81, status: 'Watch' }
  ],
  domains: [
    { name: 'Access Control', value: 91 },
    { name: 'Configuration Mgmt', value: 65 },
    { name: 'Identification & Auth', value: 88 },
    { name: 'System Integrity', value: 84 },
    { name: 'Audit & Accountability', value: 93 }
  ],
  events: [
    ['Patch window exceeded on 5 endpoints', 'SI.L2-3.14.1', 'High', 'Open'],
    ['MFA enrollment mismatch detected', 'IA.L2-3.5.3', 'Medium', 'In Review'],
    ['Stale admin access review evidence', 'AC.L2-3.1.5', 'High', 'Assigned'],
    ['Backup validation passed', 'CP.L2-3.8.9', 'Low', 'Closed']
  ],
  controls: [
    ['AC.L2-3.1.1', 'AC', 'Limit system access to authorized users', 'IAM Team', 'Met', '12 files'],
    ['AC.L2-3.1.5', 'AC', 'Employ least privilege', 'Cyber Ops', 'Partial', '6 files'],
    ['CM.L2-3.4.1', 'CM', 'Establish baseline configurations', 'Endpoint Eng', 'Gap', '2 files'],
    ['IA.L2-3.5.3', 'IA', 'Use MFA for privileged access', 'IAM Team', 'Met', '8 files'],
    ['SI.L2-3.14.1', 'SI', 'Identify and manage flaws', 'Vuln Mgmt', 'Partial', '9 files']
  ],
  assessment: [
    ['3.1.5[a] Least privilege reviewed', 'Hybrid AD', 'J. Carter', '2026-03-14', 'In Progress'],
    ['3.4.1[a] Baseline documented', 'Endpoint Fleet', 'M. Lopez', '2026-03-16', 'Pending'],
    ['3.5.3[b] MFA enforced for admins', 'Entra ID', 'S. White', '2026-03-11', 'Ready'],
    ['3.14.1[c] Patches applied timely', 'Windows Server', 'R. Hall', '2026-03-12', 'Evidence Needed']
  ],
  monitoring: [
    ['Tenable / ACAS', '5 high vulnerabilities > 30 days', 'SI.L2-3.14.1', '15 min', 'Alert'],
    ['Entra ID', '2 privileged accounts missing review tag', 'AC.L2-3.1.5', '1 hr', 'Watch'],
    ['Intune', 'Baseline drift on workstation image', 'CM.L2-3.4.1', '25 min', 'Alert'],
    ['ServiceNow', 'POA&M closure workflow healthy', 'CA Process', '5 min', 'OK']
  ],
  integrations: [
    ['Tenable / ACAS', 'Vulnerability', '10 min ago', 'Connected'],
    ['Microsoft Defender', 'EDR', '4 min ago', 'Connected'],
    ['Entra ID', 'Identity', '8 min ago', 'Connected'],
    ['ServiceNow', 'Workflow', '28 min ago', 'Degraded']
  ],
  docs: [
    ['Access Review Q1 2026.pdf', 'AC.L2-3.1.5', 'Cyber Ops', 'SHA-256', 'Verified'],
    ['Workstation Baseline v4.docx', 'CM.L2-3.4.1', 'Endpoint Eng', 'SHA-256', 'Review Due'],
    ['MFA Configuration Export.xlsx', 'IA.L2-3.5.3', 'IAM Team', 'SHA-256', 'Verified'],
    ['Patch Exception Memo.msg', 'SI.L2-3.14.1', 'Vuln Mgmt', 'SHA-256', 'Pending']
  ]
};

const views = document.querySelectorAll('.view');
const navItems = document.querySelectorAll('.nav-item');
const viewMeta = {
  cockpit: ['Cockpit', 'Executive snapshot of enterprise compliance posture'],
  controls: ['Control Library', 'Filter and review control implementation details'],
  assessment: ['Assessment', 'Objective scoring and evidence workflow'],
  monitoring: ['Monitoring', 'Continuous control health and telemetry'],
  integrations: ['Integrations', 'Connected systems and sync posture'],
  docs: ['Documentation Library', 'Evidence vault and integrity tracking'],
  roadmap: ['Roadmap', 'Version 2 delivery path and product evolution']
};

function setView(id) {
  views.forEach(v => v.classList.toggle('active', v.id === id));
  navItems.forEach(btn => btn.classList.toggle('active', btn.dataset.view === id));
  document.getElementById('view-title').textContent = viewMeta[id][0];
  document.getElementById('view-subtitle').textContent = viewMeta[id][1];
}
navItems.forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.view)));
document.querySelectorAll('[data-view-link]').forEach(btn => btn.addEventListener('click', () => setView(btn.dataset.viewLink)));

function pillClass(status) {
  const s = status.toLowerCase();
  if (['met', 'connected', 'verified', 'ok', 'closed', 'aligned', 'on track'].includes(s)) return 'good';
  if (['partial', 'pending', 'in progress', 'in review', 'watch', 'review due', 'degraded', 'assigned', 'ready'].includes(s)) return 'warn';
  return 'bad';
}
function statusCell(text) {
  const cls = pillClass(text);
  return `<span class="pill ${cls}">${text}</span>`;
}

function renderList() {
  document.getElementById('priority-actions').innerHTML = appData.priorityActions.map(a =>
    `<li class="sev-${a.severity}"><strong>${a.severity.toUpperCase()}</strong><div>${a.text}</div></li>`).join('');

  document.getElementById('framework-snapshot').innerHTML = appData.frameworks.map(f =>
    `<div class="stack-row"><strong>${f.name}</strong><span>${f.score}%</span>${statusCell(f.status)}</div>`).join('');

  document.getElementById('domain-health').innerHTML = appData.domains.map(d =>
    `<div class="bar-row"><div><span>${d.name}</span><strong>${d.value}%</strong></div><div class="bar"><span style="width:${d.value}%"></span></div></div>`).join('');

  const fillRows = (id, rows, transform) => {
    document.getElementById(id).innerHTML = rows.map(r => `<tr>${transform(r)}</tr>`).join('');
  };

  fillRows('event-table', appData.events, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${statusCell(r[3])}</td>`);
  fillRows('controls-table', appData.controls, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${statusCell(r[4])}</td><td>${r[5]}</td>`);
  fillRows('assessment-table', appData.assessment, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${statusCell(r[4])}</td>`);
  fillRows('monitoring-table', appData.monitoring, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${statusCell(r[4])}</td>`);
  fillRows('integration-table', appData.integrations, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${statusCell(r[3])}</td>`);
  fillRows('docs-table', appData.docs, r => `<td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${statusCell(r[4])}</td>`);
}
renderList();

const search = document.getElementById('search');
search.addEventListener('input', (e) => {
  const term = e.target.value.toLowerCase();
  const rows = document.querySelectorAll('tbody tr');
  rows.forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(term) ? '' : 'none';
  });
});
