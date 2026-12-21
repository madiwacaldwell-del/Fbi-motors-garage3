/* SINGLE-FILE DATABASE LAYER (FbiMotorsDB) */
const FbiMotorsDB = (() => {
    const DB_KEY = 'fbi_motors_single_db_v1';
    const ECOCASH_NUMBER = '0780766912';

    function buildDefaultBays() {
        const bays = [];
        for (let i = 1; i <= 70; i++) {
            bays.push({ bayNumber: 'B-' + String(i).padStart(2, '0'), isVip: i <= 15 });
        }
        return bays;
    }

    function hashPass(str) {
        let h = 0;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h = ((h << 5) - h) + s.charCodeAt(i);
            h |= 0;
        }
        return 'off_' + Math.abs(h).toString(16);
    }

    function getDefaultState() {
        return {
            customers: [
                {
                    id: 'VIP-001',
                    fullName: 'Gangster Driver',
                    username: 'gangster',
                    phoneWhatsapp: '0780766912',
                    vehicleDetails: 'Toyota Wish — AHH 0222',
                    profilePic: null,
                    passwordHash: 'fbi123'
                }
            ],
            activeSession: null,
            parkingBays: buildDefaultBays(),
            parkingSessions: [
                { id: 'PK-101', bayNumber: 'B-01', regPlate: 'AHH 0222', passType: 'VIP Bundle ($16/mo • No Rollover)', status: 'Parked', checkedInAt: new Date().toISOString() }
            ],
            regulars: [
                {
                    id: 'REG-01',
                    plate: 'AHH 0222',
                    driver: 'Gangster Driver',
                    passType: 'VIP Bundle ($16/mo • No Rollover)',
                    preferredBay: 'B-01',
                    awayUntil: null,
                    absenceNote: '',
                    bundle: {
                        useItOrLoseIt: true,
                        rollover: false,
                        startedAt: new Date().toISOString(),
                        expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
                    }
                }
            ],
            serviceRequests: [
                { id: 'REQ-201', customerName: 'Tinashe M.', phoneWhatsapp: '0780766912', serviceType: 'repair', notes: 'Brake inspection & OBD scan', status: 'Open', createdAt: new Date().toISOString() }
            ],
            adListings: [
                { id: 'AD-1', businessName: 'Budiriro Auto Spares', tagline: 'Genuine brake pads, filters & suspension parts', contactPhone: '0780766912', tier: 'Home Featured Banner ($15/week)' },
                { id: 'AD-2', businessName: 'Chitowa Tyre & Alignment', tagline: 'Wheel balancing & tyre repairs near 1030 Chitowa Rd', contactPhone: '0780766912', tier: 'Directory Spotlight ($10/week)' }
            ],
            customerComments: [
                {
                    id: 'CMT-1',
                    author: 'Tinashe M. (Budiriro 4)',
                    service: 'Customer Treatment & Staff',
                    rating: '5/5 ★ VIP Treatment',
                    text: 'They treated me like family from the gate—explained the brake fault clearly without guessing or overcharging.',
                    date: 'Recent Visit'
                },
                {
                    id: 'CMT-2',
                    author: 'Rudo K. (Kombi Operator)',
                    service: '24/7 Secure Car Park',
                    rating: '5/5 ★ Honest & Fast',
                    text: 'Leaving my vehicle overnight on Chitowa Rd used to stress me out. F. B. I Motors keeps it safe and organized.',
                    date: 'Recent Visit'
                },
                {
                    id: 'CMT-3',
                    author: 'Blessing N. (Budiriro)',
                    service: 'Express & Full Car Wash',
                    rating: '4/5 ★ Solid Value',
                    text: 'Clean wash, neat interior vacuum, and friendly crew even during busy weekend rushes.',
                    date: 'Recent Visit'
                }
            ],
            ecocashPayments: []
        };
    }

    function loadDb() {
        try {
            const raw = localStorage.getItem(DB_KEY);
            if (!raw) {
                const init = getDefaultState();
                localStorage.setItem(DB_KEY, JSON.stringify(init));
                return init;
            }
            const parsed = { ...getDefaultState(), ...JSON.parse(raw) };
            if (!Array.isArray(parsed.parkingBays) || parsed.parkingBays.length !== 70) {
                parsed.parkingBays = buildDefaultBays();
            }
            return parsed;
        } catch {
            return getDefaultState();
        }
    }

    function saveDb(db) { localStorage.setItem(DB_KEY, JSON.stringify(db)); }

    async function resizeImageFile(file, maxSize = 240) {
        if (!file) return null;
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(img.width * scale));
                    canvas.height = Math.max(1, Math.round(img.height * scale));
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', 0.82));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    function getAllData() { return loadDb(); }
    function getSession() { return loadDb().activeSession; }

    function setSessionMode(mode = 'guest') {
        const db = loadDb();
        db.activeSession = { mode, customer: null };
        saveDb(db);
        return db.activeSession;
    }

    function logout() {
        const db = loadDb();
        db.activeSession = null;
        saveDb(db);
    }

    async function loginAccount({ identifier, password }) {
        const db = loadDb();
        const idClean = (identifier || '').trim().toLowerCase();
        const match = db.customers.find(c =>
            (c.username && c.username.toLowerCase() === idClean) ||
            (c.phoneWhatsapp && c.phoneWhatsapp.toLowerCase() === idClean)
        );
        if (!match || match.passwordHash !== password) {
            return { ok: false, message: 'Account not found or wrong password. Try gangster / fbi123 or Join VIP.' };
        }
        db.activeSession = { mode: 'member', customer: match };
        saveDb(db);
        return { ok: true, session: db.activeSession };
    }

    async function registerAccount({ fullName, username, phoneWhatsapp, vehicleDetails, profilePic, password }) {
        const db = loadDb();
        const cleanUser = (username || '').trim().toLowerCase().replace(/^@+/, '');
        if (db.customers.some(c => c.username.toLowerCase() === cleanUser)) {
            return { ok: false, message: 'That username is already taken.' };
        }
        const customer = {
            id: 'VIP-' + String(Math.floor(100 + Math.random() * 900)),
            fullName: (fullName || '').trim(),
            username: cleanUser || 'vip_member',
            phoneWhatsapp: (phoneWhatsapp || '').trim(),
            vehicleDetails: (vehicleDetails || '').trim(),
            profilePic: profilePic || null,
            passwordHash: password
        };
        db.customers.push(customer);
        db.activeSession = { mode: 'member', customer };
        saveDb(db);
        return { ok: true, session: db.activeSession };
    }

    function addServiceRequest({ customerName, phoneWhatsapp, serviceType, notes }) {
        const db = loadDb();
        const rec = {
            id: 'REQ-' + String(Math.floor(100 + Math.random() * 900)),
            customerName: (customerName || '').trim(),
            phoneWhatsapp: (phoneWhatsapp || '').trim(),
            serviceType,
            notes: (notes || '').trim(),
            status: 'Open',
            createdAt: new Date().toISOString()
        };
        db.serviceRequests.unshift(rec);
        saveDb(db);
        return rec;
    }

    function deleteServiceRequest(id) {
        const db = loadDb();
        db.serviceRequests = db.serviceRequests.filter(r => r.id !== id);
        saveDb(db);
    }

    function addBusinessAd({ businessName, tagline, contactPhone, tier }) {
        const db = loadDb();
        const ad = {
            id: 'AD-' + String(Math.floor(10 + Math.random() * 90)),
            businessName: (businessName || '').trim(),
            tagline: (tagline || '').trim(),
            contactPhone: (contactPhone || '').trim(),
            tier
        };
        db.adListings.push(ad);
        saveDb(db);
        return ad;
    }

    function deleteBusinessAd(id) {
        const db = loadDb();
        db.adListings = db.adListings.filter(a => a.id !== id);
        saveDb(db);
    }

    function addCustomerComment({ author, service, rating, text }) {
        const db = loadDb();
        const cmt = {
            id: 'CMT-' + Date.now().toString().slice(-4),
            author: (author || '').trim(),
            service,
            rating,
            text: (text || '').trim(),
            date: new Date().toLocaleDateString()
        };
        db.customerComments.unshift(cmt);
        saveDb(db);
        return cmt;
    }

    function activateMonthlyBundle(plate, passType, days = 30) {
        const db = loadDb();
        const r = db.regulars.find(x => x.plate === plate);
        if (!r) return;
        const now = Date.now();
        if (passType) r.passType = passType;
        r.bundle = {
            useItOrLoseIt: true,
            rollover: false,
            startedAt: new Date(now).toISOString(),
            expiresAt: new Date(now + days * 86400000).toISOString()
        };
        saveDb(db);
    }

    function getBundleStatus(regular) {
        const b = regular && regular.bundle;
        if (!b || !b.expiresAt) return { active: false, label: 'No Bundle' };
        const msLeft = new Date(b.expiresAt).getTime() - Date.now();
        if (msLeft <= 0) return { active: false, label: 'EXPIRED (No Rollover)' };
        const daysLeft = Math.ceil(msLeft / 86400000);
        return { active: true, label: `Bundle • ${daysLeft}d left (No Rollover)` };
    }

    function setRegularAway(plate, days = 1, note = '') {
        const db = loadDb();
        const r = db.regulars.find(x => x.plate === plate);
        if (!r) return;
        r.awayUntil = new Date(Date.now() + days * 86400000).toISOString();
        r.absenceNote = note || `Away ${days}d (No Rollover)`;
        saveDb(db);
    }

    function clearRegularAway(plate) {
        const db = loadDb();
        const r = db.regulars.find(x => x.plate === plate);
        if (!r) return;
        r.awayUntil = null;
        r.absenceNote = '';
        saveDb(db);
    }

    function saveRegular({ plate, driver, passType, preferredBay = '' }) {
        const db = loadDb();
        const cleanPlate = (plate || '').trim().toUpperCase();
        if (!cleanPlate) return;
        const isBundle = (passType || '').includes('Monthly') || (passType || '').includes('VIP');
        const bundle = isBundle ? {
            useItOrLoseIt: true,
            rollover: false,
            startedAt: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
        } : null;

        const existing = db.regulars.find(r => r.plate === cleanPlate);
        if (existing) {
            existing.driver = (driver || existing.driver).trim();
            existing.passType = passType || existing.passType;
            existing.preferredBay = (preferredBay || existing.preferredBay || '').trim().toUpperCase();
            if (bundle) existing.bundle = bundle;
        } else {
            db.regulars.push({
                id: 'REG-' + Date.now().toString().slice(-4),
                plate: cleanPlate,
                driver: (driver || 'Regular').trim(),
                passType,
                preferredBay: (preferredBay || '').trim().toUpperCase(),
                awayUntil: null,
                absenceNote: '',
                bundle
            });
        }
        saveDb(db);
    }

    function deleteRegular(plate) {
        const db = loadDb();
        db.regulars = db.regulars.filter(r => r.plate !== plate);
        saveDb(db);
    }

    function checkInCarPark({ regPlate, passType, preferredBay = null }) {
        const db = loadDb();
        const cleanPlate = (regPlate || '').trim().toUpperCase();
        const isVip = (passType || '').toUpperCase().includes('VIP');
        const occupiedBays = new Set(
            db.parkingSessions.filter(s => s.status === 'Parked').map(s => s.bayNumber)
        );

        const reg = db.regulars.find(r => r.plate === cleanPlate);
        const awayDays = reg && reg.awayUntil ? (new Date(reg.awayUntil).getTime() - Date.now()) / 86400000 : 0;
        const holdPreferred = !(awayDays >= 5);

        const bay =
            (preferredBay ? db.parkingBays.find(b => b.bayNumber === preferredBay && !occupiedBays.has(b.bayNumber)) : null) ||
            (holdPreferred && reg && reg.preferredBay ? db.parkingBays.find(b => b.bayNumber === reg.preferredBay && !occupiedBays.has(b.bayNumber)) : null) ||
            db.parkingBays.find(b => !occupiedBays.has(b.bayNumber) && (isVip ? b.isVip : !b.isVip)) ||
            db.parkingBays.find(b => !occupiedBays.has(b.bayNumber));

        if (!bay) return { ok: false, message: 'All 70 parking bays are currently occupied.' };

        if (reg && reg.awayUntil) {
            reg.awayUntil = null;
            reg.absenceNote = '';
        }

        db.parkingSessions.push({
            id: 'PK-' + String(Math.floor(100 + Math.random() * 900)),
            bayNumber: bay.bayNumber,
            regPlate: cleanPlate,
            passType,
            status: 'Parked',
            checkedInAt: new Date().toISOString()
        });
        saveDb(db);
        return { ok: true, bayNumber: bay.bayNumber };
    }

    function checkOutBay(sessionId) {
        const db = loadDb();
        const s = db.parkingSessions.find(x => x.id === sessionId);
        if (s) s.status = 'Checked Out';
        saveDb(db);
    }

    function addEcoCashPayment({ payerName, amount, currency, txRef }) {
        const db = loadDb();
        const rec = {
            id: 'ECO-' + String(Math.floor(100 + Math.random() * 900)),
            ecocashNumber: ECOCASH_NUMBER,
            payerName: (payerName || '').trim(),
            amount: Number(amount).toFixed(2),
            currency,
            txRef: (txRef || '').trim().toUpperCase(),
            createdAt: new Date().toLocaleString()
        };
        db.ecocashPayments.unshift(rec);
        saveDb(db);
        return rec;
    }

    return {
        ECOCASH_NUMBER,
        hashPass,
        getAllData,
        getSession,
        setSessionMode,
        logout,
        loginAccount,
        registerAccount,
        resizeImageFile,
        addServiceRequest,
        deleteServiceRequest,
        addBusinessAd,
        deleteBusinessAd,
        addCustomerComment,
        activateMonthlyBundle,
        getBundleStatus,
        setRegularAway,
        clearRegularAway,
        saveRegular,
        deleteRegular,
        checkInCarPark,
        checkOutBay,
        addEcoCashPayment
    };
})();

const ADMIN_PIN_HASH = FbiMotorsDB.hashPass('1030');
const KEEP_LOGGED_KEY = 'fbi_keep_logged_in';
const MY_WHATSAPP_NUMBER = '263780766912';

/* CUSTOM FULL-PAGE BACKGROUND PHOTO */
const PAGE_BG_KEY = 'fbi_custom_page_bg_v1';
function applySavedPageBg() {
    const saved = localStorage.getItem(PAGE_BG_KEY);
    const layer = document.getElementById('garage-bg-layer');
    if (!layer) return;
    if (saved) {
        layer.style.setProperty('--custom-page-bg', `url("${saved}")`);
    } else {
        layer.style.removeProperty('--custom-page-bg');
    }
}
function setPageBgStatus(msg) {
    document.querySelectorAll('.page-bg-status').forEach(el => { el.textContent = msg; });
}
document.querySelectorAll('.page-bg-upload').forEach(input => {
    input.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const dataUrl = await FbiMotorsDB.resizeImageFile(file, 1280);
        if (!dataUrl) return;
        try {
            localStorage.setItem(PAGE_BG_KEY, dataUrl);
            applySavedPageBg();
            setPageBgStatus('Background updated (saved offline).');
        } catch {
            setPageBgStatus('Image too large for offline storage—try a smaller photo.');
        }
    });
});
document.querySelectorAll('.page-bg-reset').forEach(btn => {
    btn.addEventListener('click', () => {
        localStorage.removeItem(PAGE_BG_KEY);
        applySavedPageBg();
        setPageBgStatus('Reset to garage default.');
    });
});
applySavedPageBg();

/* SINGLE-BUTTON LANGUAGE CYCLE ON LOGIN PAGE (en-US, en-GB, sn, nd) */
const LANG_KEY = 'fbi_lang_v1';
const LANG_ORDER = [
    { code: 'en-US', label: 'EN (US)' },
    { code: 'en-GB', label: 'EN (UK)' },
    { code: 'sn', label: 'ChiShona' },
    { code: 'nd', label: 'IsiNdebele' }
];
const I18N = {
    'en-US': {
        heroTitle: 'Precision Mechanics. 24/7 Parking. Spotless Detailing.',
        bundleNote: 'Monthly ($20/mo) & VIP ($16/mo) act as 30-day airtime-style bundles: unused days from a 1-day or 1-week absence expire with no rollover.'
    },
    'en-GB': {
        heroTitle: 'Precision Mechanics. 24/7 Parking. Spotless Detailing.',
        bundleNote: 'Monthly ($20/mo) & VIP ($16/mo) act as 30-day airtime-style bundles: unused days from a 1-day or 1-week absence expire with no rollover.'
    },
    'sn': {
        heroTitle: 'Kugadzirisa Mota. Kupaka 24/7. Kugeza Zvakachena.',
        bundleNote: 'Bundle remwedzi ($20) neVIP ($16) rinoshanda seairtime: mazuva 30 chete, ukasashandisa haapfuurire kumwedzi unotevera.'
    },
    'nd': {
        heroTitle: 'Ukulungisa Imota. Ukupaka 24/7. Ukugeza Okucacileyo.',
        bundleNote: 'I-bundle yenyanga ($20) leVIP ($16) injenge-airtime: insuku ezingu-30 kuphela, ungayisebenzisi iyaphela, akukho rollover.'
    }
};

function getSavedLangCode() {
    const saved = localStorage.getItem(LANG_KEY);
    return LANG_ORDER.some(x => x.code === saved) ? saved : 'en-US';
}

function applyLanguage() {
    const code = getSavedLangCode();
    const meta = LANG_ORDER.find(x => x.code === code) || LANG_ORDER[0];
    const btn = document.getElementById('login-lang-btn');
    if (btn) btn.textContent = `Lang: ${meta.label}`;

    const dict = I18N[code] || I18N['en-US'];
    const hero = document.querySelector('.hero-title');
    if (hero) hero.textContent = dict.heroTitle;
    const bundleNote = document.getElementById('park-bundle-note');
    if (bundleNote) bundleNote.textContent = dict.bundleNote;
}

document.getElementById('login-lang-btn')?.addEventListener('click', () => {
    const current = getSavedLangCode();
    const idx = LANG_ORDER.findIndex(x => x.code === current);
    const next = LANG_ORDER[(idx + 1) % LANG_ORDER.length];
    localStorage.setItem(LANG_KEY, next.code);
    applyLanguage();
});
applyLanguage();

/* 4-ADMIN DUTY CONSOLE & BOOK-STYLE LEDGER */
const DUTY_KEY = 'fbi_duty_console_v1';
const ADMIN_ROSTER = [
    { id: 'ADM-1', name: 'Admin 1', pin: '1101' },
    { id: 'ADM-2', name: 'Admin 2', pin: '1102' },
    { id: 'ADM-3', name: 'Admin 3', pin: '1103' },
    { id: 'ADM-4', name: 'Admin 4', pin: '1104' }
];
let activeLedgerFilter = 'all';

function loadDutyState() {
    try {
        return JSON.parse(localStorage.getItem(DUTY_KEY)) || { onDuty: null, shifts: [], ledger: [] };
    } catch {
        return { onDuty: null, shifts: [], ledger: [] };
    }
}
function saveDutyState(state) { localStorage.setItem(DUTY_KEY, JSON.stringify(state)); }
function formatTimeNow() { return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

function populateRosterSelect() {
    const sel = document.getElementById('duty-admin-select');
    if (!sel) return;
    sel.innerHTML = ADMIN_ROSTER.map(a => `<option value="${a.id}">${a.name} (${a.id})</option>`).join('');
}

function clockInAdmin() {
    const id = document.getElementById('duty-admin-select').value;
    const pin = document.getElementById('duty-admin-pin').value.trim();
    const admin = ADMIN_ROSTER.find(a => a.id === id);
    if (!admin || admin.pin !== pin) {
        alert('Invalid admin PIN for ' + (admin ? admin.name : id));
        return;
    }
    const st = loadDutyState();
    const nowIso = new Date().toISOString();
    if (st.onDuty && st.onDuty.id !== admin.id) {
        const prev = st.shifts.find(s => s.id === st.onDuty.shiftId && !s.clockOut);
        if (prev) prev.clockOut = nowIso;
    }
    const shiftId = 'SHF-' + Date.now().toString().slice(-5);
    st.onDuty = { id: admin.id, name: admin.name, shiftId, clockIn: nowIso };
    st.shifts.unshift({ shiftId, id: admin.id, name: admin.name, clockIn: nowIso, clockOut: null });
    saveDutyState(st);
    document.getElementById('duty-admin-pin').value = '';
    renderDutyConsole();
}

function clockOutAdmin() {
    const st = loadDutyState();
    if (!st.onDuty) return;
    const shift = st.shifts.find(s => s.shiftId === st.onDuty.shiftId);
    if (shift) shift.clockOut = new Date().toISOString();
    st.onDuty = null;
    saveDutyState(st);
    renderDutyConsole();
}

function appendOpsEntry({ dept, plate, detail, amount, status }) {
    const st = loadDutyState();
    const dutyName = st.onDuty ? st.onDuty.name : 'Unassigned';
    st.ledger.unshift({
        id: 'LOG-' + Date.now().toString().slice(-5),
        time: formatTimeNow(),
        operator: dutyName,
        dept,
        plate: plate.trim().toUpperCase(),
        detail: detail.trim(),
        amount: (amount || '-').trim(),
        status
    });
    saveDutyState(st);
    renderDutyConsole();
}

function toggleLedgerStatus(id) {
    const st = loadDutyState();
    const row = st.ledger.find(r => r.id === id);
    if (!row) return;
    row.status = row.status === 'Completed / Paid' ? 'In Progress' : 'Completed / Paid';
    saveDutyState(st);
    renderDutyConsole();
}

function renderDutyConsole() {
    const st = loadDutyState();
    const pill = document.getElementById('duty-status-pill');
    const meta = document.getElementById('duty-clock-meta');
    if (pill && meta) {
        if (st.onDuty) {
            pill.textContent = `ON DUTY: ${st.onDuty.name}`;
            pill.classList.remove('off');
            meta.textContent = `Clocked in at ${new Date(st.onDuty.clockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        } else {
            pill.textContent = 'OFF DUTY';
            pill.classList.add('off');
            meta.textContent = 'Clock in above so every bay, wash & repair log has your name';
        }
    }

    const query = (document.getElementById('ledger-search')?.value || '').trim().toLowerCase();
    const rows = st.ledger.filter(r => {
        const deptOk = activeLedgerFilter === 'all' || r.dept === activeLedgerFilter;
        const textOk = !query || `${r.plate} ${r.operator} ${r.detail} ${r.amount}`.toLowerCase().includes(query);
        return deptOk && textOk;
    });

    const tbody = document.getElementById('ops-book-tbody');
    if (tbody) {
        tbody.innerHTML = rows.length === 0
            ? '<tr><td colspan="8" style="color:var(--text-muted);">No log entries match this view.</td></tr>'
            : rows.map(r => {
                const badgeClass = r.dept === 'park' ? 'dept-park' : r.dept === 'wash' ? 'dept-wash' : 'dept-repair';
                const deptLabel = r.dept === 'park' ? 'Car Park' : r.dept === 'wash' ? 'Car Wash' : 'Repair';
                return `
                    <tr>
                        <td>${r.time}</td>
                        <td><strong>${r.operator}</strong></td>
                        <td><span class="dept-tag ${badgeClass}">${deptLabel}</span></td>
                        <td><strong>${r.plate}</strong></td>
                        <td>${r.detail}</td>
                        <td>${r.amount}</td>
                        <td>${r.status}</td>
                        <td><button type="button" class="btn-small" onclick="toggleLedgerStatus('${r.id}')">Toggle Done</button></td>
                    </tr>
                `;
            }).join('');
    }

    const shiftsEl = document.getElementById('duty-shifts-list');
    if (shiftsEl) {
        shiftsEl.innerHTML = st.shifts.slice(0, 8).map(s => {
            const inStr = new Date(s.clockIn).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
            const outStr = s.clockOut ? new Date(s.clockOut).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Active Now';
            return `<div class="comment-item" style="border-left-color:var(--accent-cyan);"><div><strong>${s.name}</strong> (${s.id}) &bull; In: ${inStr} &rarr; Out: ${outStr}</div></div>`;
        }).join('') || '<p style="color:var(--text-muted); font-size:0.82rem;">No shifts recorded yet.</p>';
    }
}

populateRosterSelect();
document.getElementById('duty-clock-in-btn')?.addEventListener('click', clockInAdmin);
document.getElementById('duty-clock-out-btn')?.addEventListener('click', clockOutAdmin);
document.getElementById('ledger-search')?.addEventListener('input', renderDutyConsole);

document.querySelectorAll('[data-ledger-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
        activeLedgerFilter = btn.getAttribute('data-ledger-filter');
        document.querySelectorAll('[data-ledger-filter]').forEach(b => b.classList.toggle('active', b === btn));
        renderDutyConsole();
    });
});

document.getElementById('fast-ops-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const st = loadDutyState();
    if (!st.onDuty && !confirm('No admin is clocked in. Save entry as Unassigned?')) return;

    const dept = document.getElementById('ops-dept').value;
    const plate = document.getElementById('ops-plate').value;
    const detail = document.getElementById('ops-detail').value;
    const amount = document.getElementById('ops-amount').value;
    const status = document.getElementById('ops-status').value;

    if (dept === 'park' && status.startsWith('Active')) {
        const preferredBay = /^B-\d{2}$/i.test(detail.trim()) ? detail.trim().toUpperCase() : null;
        FbiMotorsDB.checkInCarPark({
            regPlate: plate,
            passType: amount.includes('20') ? 'Monthly Bundle ($20/mo • No Rollover)' : amount.includes('16') ? 'VIP Bundle ($16/mo • No Rollover)' : 'Daily ($1/12h)',
            preferredBay
        });
        refreshViews();
    }

    appendOpsEntry({ dept, plate, detail, amount, status });
    e.target.reset();
});

/* AUTH, NAVIGATION & VIEWS */
function isAdminSession() { const s = FbiMotorsDB.getSession(); return !!(s && s.mode === 'admin'); }
function canAccessStaffConsole() { const s = FbiMotorsDB.getSession(); return !!(s && (s.mode === 'member' || s.mode === 'admin')); }

function renderComments() {
    const listEl = document.getElementById('customer-comments-list');
    if (!listEl) return;
    const comments = FbiMotorsDB.getAllData().customerComments || [];
    listEl.innerHTML = comments.map((c, idx) => `
        <div class="comment-item ${idx === 0 ? 'vip-review' : ''}">
            <div>
                <div class="comment-head">
                    <strong>${c.author} &bull; <span style="color:var(--accent-cyan);">${c.service}</span></strong>
                    <span class="comment-rating">${c.rating}</span>
                </div>
                <p style="font-size:0.88rem; color:var(--text-main);">${c.text}</p>
                <span style="font-size:0.72rem; color:var(--text-muted);">${c.date}</span>
            </div>
        </div>
    `).join('');
}

document.getElementById('customer-comment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    FbiMotorsDB.addCustomerComment({
        author: document.getElementById('comment-author').value,
        service: document.getElementById('comment-service').value,
        rating: document.getElementById('comment-rating').value,
        text: document.getElementById('comment-text').value
    });
    e.target.reset();
    renderComments();
});

let motionEnabled = true;
const motionBtn = document.getElementById('toggle-drift-btn');
function setMotionState(isOn) {
    motionEnabled = isOn;
    document.querySelectorAll('.drift-a, .drift-b').forEach(el => { el.style.animationPlayState = isOn ? 'running' : 'paused'; });
    motionBtn.innerHTML = isOn ? '&#10003;' : '&#8764;';
    motionBtn.classList.toggle('is-on', isOn);
    motionBtn.classList.toggle('is-off', !isOn);
    motionBtn.setAttribute('aria-pressed', String(isOn));
}
motionBtn.addEventListener('click', () => setMotionState(!motionEnabled));

let shuffleEnabled = true;
const shuffleBtn = document.getElementById('shuffle-tiles-btn');
function setShuffleState(isOn) {
    shuffleEnabled = isOn;
    shuffleBtn.innerHTML = isOn ? '&#10003;' : '&#8644;';
    shuffleBtn.classList.toggle('is-on', isOn);
    shuffleBtn.classList.toggle('is-off', !isOn);
    shuffleBtn.setAttribute('aria-pressed', String(isOn));
}
shuffleBtn.addEventListener('click', () => {
    const nextState = !shuffleEnabled;
    setShuffleState(nextState);
    if (!nextState) return;
    const grid = document.getElementById('bento-main-grid');
    const tiles = Array.from(grid.children);
    for (let i = tiles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        grid.appendChild(tiles[j]);
        tiles.splice(j, 1, tiles[i]);
    }
});

document.querySelectorAll('[data-toggle-booking]').forEach(btn => {
    btn.addEventListener('click', () => {
        const boxId = btn.getAttribute('data-toggle-booking');
        const targetBox = document.getElementById(boxId);
        document.querySelectorAll('.inline-service-booking-box').forEach(box => { if (box.id !== boxId) box.classList.add('hidden-content'); });
        targetBox.classList.toggle('hidden-content');
        prefillServiceForms();
    });
});

function prefillServiceForms() {
    const sess = FbiMotorsDB.getSession();
    if (sess && sess.mode === 'member' && sess.customer) {
        document.querySelectorAll('.service-specific-form').forEach(form => {
            const nameInput = form.querySelector('.svc-name');
            const phoneInput = form.querySelector('.svc-phone');
            if (nameInput && !nameInput.value) nameInput.value = sess.customer.fullName || '';
            if (phoneInput && !phoneInput.value) phoneInput.value = sess.customer.phoneWhatsapp || '';
        });
    }
}

document.querySelectorAll('.service-specific-form').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!canAccessStaffConsole()) {
            alert('Please login or create a VIP account first to book a service.');
            showLoginFirst();
            return;
        }
        const serviceKey = form.getAttribute('data-service-key');
        const serviceLabel = form.getAttribute('data-service-label');
        const name = form.querySelector('.svc-name').value;
        const phone = form.querySelector('.svc-phone').value;
        const passSelect = form.querySelector('.svc-pass');
        const notesInput = form.querySelector('.svc-notes');
        const combinedNotes = [passSelect ? `Option: ${passSelect.value}` : '', notesInput ? notesInput.value : ''].filter(Boolean).join(' | ');
        const rec = FbiMotorsDB.addServiceRequest({ customerName: name, phoneWhatsapp: phone, serviceType: serviceKey, notes: combinedNotes });
        form.querySelector('.svc-status').textContent = `Booked ${serviceLabel} (#${rec.id})! Saved to database.`;
        if (notesInput) notesInput.value = '';
        refreshViews();
    });
});

function updateEcoWhatsAppLink() {
    const payer = document.getElementById('eco-payer-name').value.trim() || 'Customer';
    const amt = document.getElementById('eco-amount').value.trim() || '0';
    const cur = document.getElementById('eco-currency').value;
    const ref = document.getElementById('eco-tx-ref').value.trim() || 'Pending Ref';
    const msg = encodeURIComponent(`EcoCash Payment Notice:\nPayer: ${payer}\nEcoCash Number: ${FbiMotorsDB.ECOCASH_NUMBER}\nAmount: ${cur} ${amt}\nRef: ${ref}`);
    document.getElementById('eco-wa-confirm-link').href = `https://wa.me/${MY_WHATSAPP_NUMBER}?text=${msg}`;
}

['eco-payer-name', 'eco-amount', 'eco-currency', 'eco-tx-ref'].forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('input', updateEcoWhatsAppLink);
    el.addEventListener('change', updateEcoWhatsAppLink);
});

document.getElementById('eco-copy-btn').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(FbiMotorsDB.ECOCASH_NUMBER);
        document.getElementById('eco-pay-status').textContent = `Copied EcoCash ${FbiMotorsDB.ECOCASH_NUMBER}. Dial *151# to pay.`;
    } catch {
        document.getElementById('eco-pay-status').textContent = `EcoCash Number: ${FbiMotorsDB.ECOCASH_NUMBER}`;
    }
});

document.getElementById('ecocash-payment-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const rec = FbiMotorsDB.addEcoCashPayment({
        payerName: document.getElementById('eco-payer-name').value,
        amount: document.getElementById('eco-amount').value,
        currency: document.getElementById('eco-currency').value,
        txRef: document.getElementById('eco-tx-ref').value
    });
    document.getElementById('eco-pay-status').textContent = `Saved ${rec.id}: ${rec.currency} ${rec.amount} to EcoCash ${rec.ecocashNumber} (Ref: ${rec.txRef}).`;
    updateEcoWhatsAppLink();
    refreshViews();
});

const authGate = document.getElementById('auth-gate');
const appShell = document.getElementById('app-shell');
const gateStatus = document.getElementById('gate-status');
const gateLoginForm = document.getElementById('gate-login-form');
const gateRegisterForm = document.getElementById('gate-register-form');

document.getElementById('tab-login').addEventListener('click', () => {
    document.getElementById('tab-login').classList.add('active');
    document.getElementById('tab-register').classList.remove('active');
    gateLoginForm.classList.remove('hidden-content');
    gateRegisterForm.classList.add('hidden-content');
});
document.getElementById('tab-register').addEventListener('click', () => {
    document.getElementById('tab-register').classList.add('active');
    document.getElementById('tab-login').classList.remove('active');
    gateRegisterForm.classList.remove('hidden-content');
    gateLoginForm.classList.add('hidden-content');
});

function showLoginFirst() {
    appShell.classList.add('hidden-content');
    authGate.classList.remove('hidden-content');
    gateStatus.textContent = '';
    applyLanguage();
}

function syncTopIdentityBox(session) {
    const badge = document.getElementById('session-badge');
    const subtag = document.getElementById('session-subtag');
    const avatarImg = document.getElementById('header-avatar-img');
    const avatarInitial = document.getElementById('header-avatar-initial');

    if (session && session.mode === 'admin') {
        badge.textContent = 'ADMIN'; subtag.textContent = 'Full Control';
        avatarImg.classList.add('hidden-content'); avatarInitial.textContent = 'A'; avatarInitial.classList.remove('hidden-content');
    } else if (session && session.mode === 'member' && session.customer) {
        badge.textContent = session.customer.username ? `@${session.customer.username}` : session.customer.fullName;
        subtag.textContent = session.customer.id || 'VIP Member';
        avatarInitial.textContent = (session.customer.fullName || 'V').charAt(0).toUpperCase();
        if (session.customer.profilePic) {
            avatarImg.src = session.customer.profilePic; avatarImg.classList.remove('hidden-content'); avatarInitial.classList.add('hidden-content');
        } else {
            avatarImg.classList.add('hidden-content'); avatarInitial.classList.remove('hidden-content');
        }
    } else {
        badge.textContent = 'Guest'; subtag.textContent = 'Visitor';
        avatarImg.classList.add('hidden-content'); avatarInitial.textContent = 'G'; avatarInitial.classList.remove('hidden-content');
    }
}

function enterHomePage(session) {
    authGate.classList.add('hidden-content');
    appShell.classList.remove('hidden-content');

    const notice = document.getElementById('access-notice');
    const vipNav = document.getElementById('vip-nav-dropdown');
    syncTopIdentityBox(session);

    if (session && session.mode === 'admin') {
        notice.textContent = 'ADMIN MODE: Full access to 4-admin duty book, 70-bay check-in/out, regulars, tickets, and ad removal.';
        vipNav.classList.remove('hidden-content');
    } else if (session && session.mode === 'member') {
        notice.textContent = 'Verified VIP Access: Open any service to book directly with its green button.';
        vipNav.classList.remove('hidden-content');
        prefillServiceForms();
    } else {
        notice.textContent = 'Guest Mode: Browse services & comments. Login or create a VIP account to book services.';
        vipNav.classList.add('hidden-content');
    }

    showHomeOnly();
    refreshViews();
    updateConnectivityMode();
}

function showHomeOnly() {
    document.getElementById('home').classList.remove('hidden-content');
    document.querySelectorAll('.page-section').forEach(s => s.classList.add('hidden-content'));
    document.querySelectorAll('.inline-service-booking-box').forEach(box => box.classList.add('hidden-content'));
    document.querySelectorAll('.bento-tile.hidden-content').forEach(c => c.classList.remove('hidden-content'));
    renderComments();
    applyLanguage();
}

function openSubView(sectionId, cardId) {
    document.getElementById('home').classList.add('hidden-content');
    document.querySelectorAll('.inline-service-booking-box').forEach(box => box.classList.add('hidden-content'));
    document.querySelectorAll('.page-section').forEach(s => s.classList.toggle('hidden-content', s.id !== sectionId));
    document.querySelectorAll(`#${sectionId} .bento-tile`).forEach(tile => tile.classList.toggle('hidden-content', cardId && tile.id !== cardId));
    refreshViews();
    applyLanguage();
}

gateLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const keepLoggedIn = document.getElementById('keep-logged-in').checked;
    const res = await FbiMotorsDB.loginAccount({ identifier: document.getElementById('gate-login-identifier').value, password: document.getElementById('gate-login-pass').value });
    if (!res.ok) { gateStatus.textContent = res.message; return; }
    localStorage.setItem(KEEP_LOGGED_KEY, keepLoggedIn ? 'true' : 'false');
    gateLoginForm.reset();
    enterHomePage(res.session);
});

gateRegisterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const picFile = document.getElementById('gate-reg-pic').files[0];
    const profilePic = await FbiMotorsDB.resizeImageFile(picFile, 240);
    const keepLoggedIn = document.getElementById('reg-keep-logged-in').checked;
    const res = await FbiMotorsDB.registerAccount({
        fullName: document.getElementById('gate-reg-name').value,
        username: document.getElementById('gate-reg-username').value,
        phoneWhatsapp: document.getElementById('gate-reg-phone').value,
        vehicleDetails: document.getElementById('gate-reg-vehicle').value,
        profilePic,
        password: document.getElementById('gate-reg-pass').value
    });
    if (!res.ok) { gateStatus.textContent = res.message; return; }
    localStorage.setItem(KEEP_LOGGED_KEY, keepLoggedIn ? 'true' : 'false');
    gateRegisterForm.reset();
    enterHomePage(res.session);
});

document.getElementById('continue-guest-btn').addEventListener('click', () => enterHomePage(FbiMotorsDB.setSessionMode('guest')));
document.getElementById('btn-admin-login').addEventListener('click', () => {
    const pin = prompt('Enter Admin PIN:');
    if (!pin) return;
    if (FbiMotorsDB.hashPass(pin.trim()) !== ADMIN_PIN_HASH) { gateStatus.textContent = 'Invalid Admin PIN.'; return; }
    gateStatus.textContent = '';
    enterHomePage(FbiMotorsDB.setSessionMode('admin'));
});

document.getElementById('switch-account-btn').addEventListener('click', () => {
    localStorage.removeItem(KEEP_LOGGED_KEY);
    FbiMotorsDB.logout();
    syncTopIdentityBox(null);
    showLoginFirst();
});

document.querySelectorAll('.dropdown-btn').forEach(btn => {
    if (btn.tagName === 'BUTTON') {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const parent = btn.closest('.dropdown');
            document.querySelectorAll('.dropdown').forEach(d => { if (d !== parent) d.classList.remove('open'); });
            parent.classList.toggle('open');
        });
    }
});

document.addEventListener('click', (e) => {
    document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'));
    const trigger = e.target.closest('[data-card]');
    if (trigger) {
        e.preventDefault();
        const needsStaff = trigger.getAttribute('data-requires-staff') === 'true';
        if (needsStaff && !canAccessStaffConsole()) {
            alert('Please login as VIP or Admin first to access your VIP profile & logs.');
            showLoginFirst();
            return;
        }
        openSubView(trigger.getAttribute('data-section'), trigger.getAttribute('data-card'));
    }
    if (e.target.closest('.home-btn')) showHomeOnly();
});

document.getElementById('business-ad-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const ad = FbiMotorsDB.addBusinessAd({
        businessName: document.getElementById('ad-biz-name').value,
        tagline: document.getElementById('ad-biz-tagline').value,
        contactPhone: document.getElementById('ad-biz-phone').value,
        tier: document.getElementById('ad-biz-tier').value
    });
    document.getElementById('ad-form-status').textContent = `Published Ad #${ad.id} for ${ad.businessName}!`;
    e.target.reset();
    refreshViews();
});

document.getElementById('carpark-checkin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const plate = document.getElementById('park-plate').value;
    const driver = document.getElementById('park-driver').value;
    const passType = document.getElementById('park-pass').value;
    const saveReg = document.getElementById('park-save-regular').checked;
    const res = FbiMotorsDB.checkInCarPark({ regPlate: plate, passType });
    if (!res.ok) return alert(res.message);
    if (saveReg) FbiMotorsDB.saveRegular({ plate, driver, passType, preferredBay: res.bayNumber });
    e.target.reset();
    refreshViews();
});

function quickCheckInRegular(plate) {
    const r = FbiMotorsDB.getAllData().regulars.find(x => x.plate === plate);
    if (!r) return;
    const res = FbiMotorsDB.checkInCarPark({ regPlate: r.plate, passType: r.passType, preferredBay: r.preferredBay || null });
    if (!res.ok) alert(res.message);
    refreshViews();
}

function tapBay(bayNumber) {
    const data = FbiMotorsDB.getAllData();
    const active = data.parkingSessions.find(s => s.bayNumber === bayNumber && s.status === 'Parked');
    if (active) {
        if (confirm(`Check out ${active.regPlate} from ${bayNumber}?`)) {
            FbiMotorsDB.checkOutBay(active.id);
            refreshViews();
        }
    } else {
        const plate = prompt(`Enter Vehicle Reg Plate for ${bayNumber}:`);
        if (plate && plate.trim()) {
            const isVip = parseInt(bayNumber.split('-')[1], 10) <= 15;
            FbiMotorsDB.checkInCarPark({
                regPlate: plate,
                passType: isVip ? 'VIP Bundle ($16/mo • No Rollover)' : 'Daily ($1/12h)',
                preferredBay: bayNumber
            });
            refreshViews();
        }
    }
}

function refreshViews() {
    const data = FbiMotorsDB.getAllData();
    const admin = isAdminSession();
    const activeParked = data.parkingSessions.filter(s => s.status === 'Parked');
    const openTickets = data.serviceRequests.filter(r => r.status !== 'Completed');

    document.getElementById('bento-kpi-park').textContent = `${activeParked.length} / 70 Bays`;
    document.getElementById('bento-kpi-tickets').textContent = `${openTickets.length} open service tickets`;

    const adsEl = document.getElementById('home-featured-ads');
    adsEl.innerHTML = (data.adListings || []).slice(-2).map(ad => `
        <div class="comment-item" style="border-left-color:var(--accent-cyan);">
            <div>
                <strong>${ad.businessName}</strong>
                <p style="font-size:0.84rem; color:var(--text-muted);">${ad.tagline}</p>
                <span style="font-size:0.75rem; color:var(--accent-gold);">Tel: ${ad.contactPhone}</span>
            </div>
        </div>
    `).join('');

    const adsManageEl = document.getElementById('ads-manage-list');
    if (adsManageEl) {
        adsManageEl.innerHTML = (data.adListings || []).map(ad => `
            <div class="comment-item" style="border-left-color:var(--accent-gold);">
                <div>
                    <strong>${ad.businessName}</strong> <span style="color:var(--accent-cyan); font-size:0.78rem;">(${ad.tier})</span>
                    <p style="font-size:0.82rem; color:var(--text-muted);">${ad.tagline} &bull; Tel: ${ad.contactPhone}</p>
                </div>
                ${admin ? `<button type="button" class="btn-small" onclick="FbiMotorsDB.deleteBusinessAd('${ad.id}'); refreshViews();">Remove</button>` : ''}
            </div>
        `).join('');
    }

    const ecoLogsEl = document.getElementById('recent-ecocash-logs');
    if (ecoLogsEl) {
        ecoLogsEl.innerHTML = (data.ecocashPayments || []).slice(0, 4).map(p => `
            <div class="comment-item" style="border-left-color:var(--accent-gold);">
                <div>
                    <strong>${p.id} &bull; ${p.currency} ${p.amount} &bull; Ref: ${p.txRef}</strong>
                    <p style="font-size:0.82rem; color:var(--text-muted);">Payer: ${p.payerName} &rarr; EcoCash ${p.ecocashNumber} (${p.createdAt})</p>
                </div>
            </div>
        `).join('');
    }

    const vipEl = document.getElementById('vip-profile-details');
    if (data.activeSession && data.activeSession.mode === 'member') {
        const m = data.activeSession.customer;
        vipEl.innerHTML = `<p><strong>ID:</strong> ${m.id} &bull; <strong>@${m.username}</strong> &bull; ${m.fullName} (${m.phoneWhatsapp})</p>`;
    } else if (admin) {
        vipEl.innerHTML = `<p><strong>ADMIN SESSION</strong> — Full garage management enabled.</p>`;
    }

    const regEl = document.getElementById('regulars-list');
    if (regEl) {
        const regs = data.regulars || [];
        regEl.innerHTML = regs.length === 0
            ? '<p style="color:var(--text-muted); font-size:0.84rem;">No regulars saved yet. Check in a car with the checkbox ticked.</p>'
            : regs.map(r => {
                const parked = activeParked.find(s => s.regPlate === r.plate);
                const isAway = r.awayUntil && new Date(r.awayUntil) > new Date();
                const bStatus = FbiMotorsDB.getBundleStatus(r);
                return `
                    <div class="comment-item" style="border-left-color:var(--accent-gold);">
                        <div>
                            <strong>${r.plate}</strong> — ${r.driver}
                            <span style="font-size:0.78rem; color:var(--accent-cyan);">(${r.passType}${r.preferredBay ? ' • ' + r.preferredBay : ''})</span>
                            <div style="font-size:0.74rem; color:var(--accent-gold); margin-top:0.2rem;">
                                ${bStatus.label}${isAway ? ` • ${r.absenceNote}` : ''}
                            </div>
                        </div>
                        <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                            ${parked
                                ? `<button type="button" class="btn-small" onclick="if(confirm('Check out ${r.plate}?')){FbiMotorsDB.checkOutBay('${parked.id}'); refreshViews();}">Check Out (${parked.bayNumber})</button>`
                                : `<button type="button" class="btn-small gold" onclick="quickCheckInRegular('${r.plate}')">Check In</button>`
                            }
                            ${isAway
                                ? `<button type="button" class="btn-small" onclick="FbiMotorsDB.clearRegularAway('${r.plate}'); refreshViews();">Back</button>`
                                : `<button type="button" class="btn-small" onclick="FbiMotorsDB.setRegularAway('${r.plate}', 7, 'Away 7d (No Rollover)'); refreshViews();">Away 7d</button>`
                            }
                            <button type="button" class="btn-small" onclick="FbiMotorsDB.activateMonthlyBundle('${r.plate}', '${r.passType}', 30); refreshViews();">Renew 30d</button>
                            ${admin ? `<button type="button" class="btn-small" onclick="FbiMotorsDB.deleteRegular('${r.plate}'); refreshViews();">Remove</button>` : ''}
                        </div>
                    </div>
                `;
            }).join('');
    }

    const bayGrid = document.getElementById('bay-grid');
    if (bayGrid) {
        const heldBays = new Set(
            (data.regulars || [])
                .filter(r => r.preferredBay && r.awayUntil && new Date(r.awayUntil) > new Date())
                .map(r => r.preferredBay)
        );
        bayGrid.innerHTML = data.parkingBays.map(b => {
            const p = activeParked.find(s => s.bayNumber === b.bayNumber);
            const cls = p ? 'bay-occ' : (heldBays.has(b.bayNumber) ? 'bay-hold' : (b.isVip ? 'bay-vip' : 'bay-free'));
            const sub = p ? p.regPlate : (heldBays.has(b.bayNumber) ? 'AWAY' : 'OPEN');
            return `<div class="bay-box ${cls}" onclick="tapBay('${b.bayNumber}')">${b.bayNumber}<br><small>${sub}</small></div>`;
        }).join('');
    }

    const reqList = document.getElementById('requests-list');
    if (reqList) {
        reqList.innerHTML = (data.serviceRequests || []).map(r => `
            <div class="comment-item" style="border-left-color:var(--accent-cyan);">
                <div>
                    <strong>#${r.id} — ${r.customerName}</strong> (${r.serviceType})
                    <p style="font-size:0.82rem; color:var(--text-muted);">${r.notes || ''} &bull; ${r.status}</p>
                </div>
                ${admin ? `<button type="button" class="btn-small" onclick="FbiMotorsDB.deleteServiceRequest('${r.id}'); refreshViews();">Delete</button>` : ''}
            </div>
        `).join('');
    }

    renderDutyConsole();
}

function updateConnectivityMode() {
    const online = navigator.onLine;
    document.querySelectorAll('.online-only').forEach(el => el.classList.toggle('hidden-content', !online));
    document.querySelectorAll('.offline-fallback').forEach(el => el.classList.toggle('hidden-content', online));
    const dot = document.getElementById('net-status-dot');
    const box = document.getElementById('top-identity-box');
    if (dot) dot.classList.toggle('is-offline', !online);
    if (box) box.title = online ? 'Status: Online' : 'Status: Offline';
}

window.addEventListener('online', updateConnectivityMode);
window.addEventListener('offline', updateConnectivityMode);
window.addEventListener('load', updateConnectivityMode);

renderComments();
const savedSession = FbiMotorsDB.getSession();
if (localStorage.getItem(KEEP_LOGGED_KEY) === 'true' && savedSession && (savedSession.mode === 'member' || savedSession.mode === 'admin')) {
    enterHomePage(savedSession);
} else {
    showLoginFirst();
}
