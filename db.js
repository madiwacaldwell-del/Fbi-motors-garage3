const FbiMotorsDB = (() => {
    const STORAGE_KEY = 'fbi_motors_complete_db_v5';

    const garageProfile = {
        garageName: 'F. B. I Motors Premium Garage',
        address: '1030 Chitowa Rd, Budiriro',
        whatsappDisplay: '0780766912',
        whatsappIntl: '263780766912',
        facebookUrl: 'https://www.facebook.com/FBImotorsandlogistics',
        workshopHours: 'Mon – Sat, 7:00 AM – 7:00 PM',
        carParkHours: 'Open 24 Hours, 7 Days a Week',
        totalParkingSpaces: 70,
        vipReservedBays: 15
    };

    const vipBenefitsCatalog = [
        {
            code: 'VIP-BAY',
            title: 'Priority Express Bay',
            detail: 'Skip the walk-in queue for urgent diagnostics & repairs at 1030 Chitowa Rd.'
        },
        {
            code: 'VIP-SCAN',
            title: 'Free OBD-II Diagnostic Scan',
            detail: 'Complimentary engine & electrical fault code scan on every workshop visit.'
        },
        {
            code: 'VIP-PARK',
            title: 'Reserved Front-Row Parking (Bays B-01 to B-15)',
            detail: '24/7 security in Budiriro + 20% off monthly passes ($16/mo instead of $20/mo).'
        },
        {
            code: 'VIP-WASH',
            title: 'Free Monthly Express Wash',
            detail: '1 free express wash every month + every 5th full valet detailing free.'
        },
        {
            code: 'VIP-LABOR',
            title: '10% Off Repair Labor',
            detail: 'Automatic VIP discount on suspension, brake, servicing & electrical work.'
        },
        {
            code: 'VIP-RESCUE',
            title: 'Budiriro Roadside & Jump-Start Assist',
            detail: 'Priority dispatch via WhatsApp (0780766912) for flat tires, jump-starts & breakdowns.'
        }
    ];

    const defaultAds = [
        {
            id: 'AD-101',
            businessName: 'Budiriro Auto Spares & Batteries',
            tagline: 'Genuine brake pads, filters, oil & heavy-duty car batteries near Chitowa Rd.',
            contactPhone: '0780766912',
            tier: 'Home Featured Banner ($15/week)',
            status: 'Active',
            createdAt: new Date().toISOString()
        },
        {
            id: 'AD-102',
            businessName: 'Chitowa Tyre & Wheel Alignment',
            tagline: 'Puncture repairs, wheel balancing & quality used/new tyres in Budiriro.',
            contactPhone: '0780766912',
            tier: 'Directory Spotlight ($10/week)',
            status: 'Active',
            createdAt: new Date().toISOString()
        }
    ];

    const defaultParkingBays = Array.from({ length: 70 }, (_, i) => ({
        bayNumber: `B-${String(i + 1).padStart(2, '0')}`,
        isVip: i < 15,
        status: 'Available'
    }));

    const defaultData = {
        garageProfile,
        vipBenefitsCatalog,
        customers: [],
        activeSession: null,
        serviceRequests: [],
        vipPerkClaims: [],
        repairJobs: [],
        parkingBays: defaultParkingBays,
        parkingSessions: [],
        carWashJobs: [],
        cleanupEvents: [
            {
                id: 'CLN-001',
                date: 'Every Saturday',
                time: '07:30 AM – 10:00 AM',
                location: '1030 Chitowa Rd & Budiriro Storm Drains',
                bagsCollected: 150
            }
        ],
        cleanupEntries: [],
        adListings: defaultAds
    };

    function cloneDefaults() {
        if (typeof structuredClone === 'function') {
            return structuredClone(defaultData);
        }
        return JSON.parse(JSON.stringify(defaultData));
    }

    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const fresh = cloneDefaults();
                localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
                return fresh;
            }
            const parsed = JSON.parse(raw);
            return {
                ...cloneDefaults(),
                ...parsed,
                garageProfile,
                vipBenefitsCatalog
            };
        } catch (err) {
            console.error('FbiMotorsDB load error:', err);
            return cloneDefaults();
        }
    }

    function save(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    async function hashPassword(password) {
        if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
            const encoder = new TextEncoder();
            const buffer = await crypto.subtle.digest('SHA-256', encoder.encode(password));
            return Array.from(new Uint8Array(buffer))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
        }
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            hash = ((hash << 5) - hash) + password.charCodeAt(i);
            hash |= 0;
        }
        return 'fb_' + Math.abs(hash).toString(16);
    }

    function makeId(prefix) {
        return `${prefix}-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`;
    }

    return {
        getGarageProfile() {
            return { ...garageProfile };
        },

        getVipBenefits() {
            return vipBenefitsCatalog.slice();
        },

        resizeImageFile(file, maxSize = 240) {
            return new Promise((resolve) => {
                if (!file) {
                    resolve('');
                    return;
                }
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = new Image();
                    img.onload = () => {
                        const canvas = document.createElement('canvas');
                        let w = img.width;
                        let h = img.height;
                        if (w > h) {
                            if (w > maxSize) {
                                h = Math.round((h * maxSize) / w);
                                w = maxSize;
                            }
                        } else if (h > maxSize) {
                            w = Math.round((w * maxSize) / h);
                            h = maxSize;
                        }
                        canvas.width = w;
                        canvas.height = h;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(img, 0, 0, w, h);
                        resolve(canvas.toDataURL('image/jpeg', 0.8));
                    };
                    img.onerror = () => resolve('');
                    img.src = ev.target.result;
                };
                reader.onerror = () => resolve('');
                reader.readAsDataURL(file);
            });
        },

        async registerAccount({ fullName, username, phoneWhatsapp, vehicleDetails, profilePic = '', accountType = 'VIP Member', password }) {
            const db = load();
            const cleanName = (fullName || '').trim();
            const cleanUsername = (username || '').trim().toLowerCase();
            const cleanPhone = (phoneWhatsapp || '').trim();

            if (!cleanName) return { ok: false, message: 'Please enter your full name.' };
            if (!cleanUsername || cleanUsername.length < 3) {
                return { ok: false, message: 'Please choose a username of at least 3 characters.' };
            }
            if (!cleanPhone) return { ok: false, message: 'Please enter a phone or WhatsApp number.' };

            if (db.customers.some(c => c.username && c.username.toLowerCase() === cleanUsername)) {
                return { ok: false, message: 'That username is already taken. Try another username.' };
            }
            if (db.customers.some(c => c.phoneWhatsapp === cleanPhone)) {
                return { ok: false, message: 'An account with this phone/WhatsApp number already exists.' };
            }

            const passwordHash = await hashPassword(password);
            const customer = {
                id: makeId('FBI'),
                fullName: cleanName,
                username: cleanUsername,
                phoneWhatsapp: cleanPhone,
                vehicleDetails: (vehicleDetails || '').trim(),
                profilePic: profilePic || '',
                accountType,
                verified: true,
                passwordHash,
                createdAt: new Date().toISOString()
            };

            db.customers.push(customer);
            db.activeSession = {
                mode: 'member',
                customer: {
                    id: customer.id,
                    fullName: customer.fullName,
                    username: customer.username,
                    phoneWhatsapp: customer.phoneWhatsapp,
                    vehicleDetails: customer.vehicleDetails,
                    profilePic: customer.profilePic,
                    accountType: customer.accountType,
                    verified: true
                }
            };
            save(db);

            return {
                ok: true,
                message: `Verification successful! Welcome, ${customer.fullName} (@${customer.username}).`,
                session: db.activeSession
            };
        },

        async loginAccount({ identifier, password }) {
            const db = load();
            const cleanId = (identifier || '').trim().toLowerCase();
            const passwordHash = await hashPassword(password);

            const customer = db.customers.find(
                c =>
                    (c.phoneWhatsapp.toLowerCase() === cleanId ||
                        (c.username && c.username.toLowerCase() === cleanId)) &&
                    c.passwordHash === passwordHash
            );

            if (!customer) {
                return {
                    ok: false,
                    message: 'Invalid username/number or password. Please check your details or create an account.'
                };
            }

            db.activeSession = {
                mode: 'member',
                customer: {
                    id: customer.id,
                    fullName: customer.fullName,
                    username: customer.username || '',
                    phoneWhatsapp: customer.phoneWhatsapp,
                    vehicleDetails: customer.vehicleDetails,
                    profilePic: customer.profilePic || '',
                    accountType: customer.accountType,
                    verified: true
                }
            };
            save(db);

            return {
                ok: true,
                message: `Verification successful! Welcome back, ${customer.fullName}.`,
                session: db.activeSession
            };
        },

        updateMemberProfilePic(newDataUrl) {
            const db = load();
            if (!db.activeSession || db.activeSession.mode !== 'member') return null;

            const memberId = db.activeSession.customer.id;
            const customer = db.customers.find(c => c.id === memberId);
            if (customer) {
                customer.profilePic = newDataUrl;
            }
            db.activeSession.customer.profilePic = newDataUrl;
            save(db);
            return db.activeSession;
        },

        continueAsGuest() {
            const db = load();
            db.activeSession = {
                mode: 'guest',
                customer: {
                    id: 'GUEST',
                    fullName: 'Guest Visitor',
                    username: '',
                    phoneWhatsapp: '',
                    vehicleDetails: '',
                    profilePic: '',
                    accountType: 'Guest (Limited Access)',
                    verified: false
                }
            };
            save(db);
            return db.activeSession;
        },

        logout() {
            const db = load();
            db.activeSession = null;
            save(db);
        },

        getSession() {
            return load().activeSession;
        },

        isVerifiedMember() {
            const session = this.getSession();
            return Boolean(session && session.mode === 'member' && session.customer && session.customer.verified);
        },

        addBusinessAd({ businessName, tagline, contactPhone, tier = 'Home Featured Banner ($15/week)' }) {
            const db = load();
            const ad = {
                id: makeId('AD'),
                businessName: (businessName || '').trim(),
                tagline: (tagline || '').trim(),
                contactPhone: (contactPhone || '').trim(),
                tier,
                status: 'Active',
                createdAt: new Date().toISOString()
            };
            db.adListings.push(ad);
            save(db);
            return ad;
        },

        deleteBusinessAd(adId) {
            const db = load();
            db.adListings = db.adListings.filter(a => a.id !== adId);
            save(db);
        },

        claimVipPerk({ perkTitle, notes = '' }) {
            if (!this.isVerifiedMember()) {
                return { ok: false, message: 'VIP benefits are only available to verified VIP members.' };
            }

            const db = load();
            const member = db.activeSession.customer;
            const claim = {
                id: makeId('VIP'),
                customerId: member.id,
                username: member.username || '',
                customerName: member.fullName,
                phoneWhatsapp: member.phoneWhatsapp,
                perkTitle: perkTitle.trim(),
                notes: (notes || '').trim(),
                status: 'Approved / Active',
                createdAt: new Date().toISOString()
            };

            db.vipPerkClaims.push(claim);
            db.serviceRequests.push({
                id: claim.id,
                customerId: member.id,
                customerName: `${member.fullName} [VIP]`,
                phoneWhatsapp: member.phoneWhatsapp,
                serviceType: 'vip-perk',
                notes: `${claim.perkTitle}${claim.notes ? ' — ' + claim.notes : ''}`,
                status: 'VIP Priority',
                createdAt: claim.createdAt
            });

            if (perkTitle.toLowerCase().includes('wash')) {
                db.carWashJobs.push({
                    id: makeId('WSH'),
                    requestId: claim.id,
                    customerName: member.fullName,
                    phoneWhatsapp: member.phoneWhatsapp,
                    packageType: 'VIP Free Monthly Express Wash',
                    status: 'Queued',
                    createdAt: claim.createdAt
                });
            }

            save(db);
            return {
                ok: true,
                message: `VIP Benefit Activated (#${claim.id}): ${claim.perkTitle}.`,
                claim
            };
        },

        addServiceRequest({ customerName, phoneWhatsapp, serviceType, notes = '' }) {
            const db = load();
            const session = db.activeSession;
            const isMember = session && session.mode === 'member';

            const record = {
                id: makeId('REQ'),
                customerId: isMember ? session.customer.id : 'GUEST',
                customerName: (customerName || '').trim(),
                phoneWhatsapp: (phoneWhatsapp || '').trim(),
                serviceType,
                notes: (notes || '').trim(),
                status: isMember ? 'Pending (Member)' : 'Pending',
                createdAt: new Date().toISOString()
            };

            db.serviceRequests.push(record);

            if (serviceType === 'repair') {
                db.repairJobs.push({
                    id: makeId('REP'),
                    requestId: record.id,
                    customerName: record.customerName,
                    phoneWhatsapp: record.phoneWhatsapp,
                    vehicle: session?.customer?.vehicleDetails || 'Not specified',
                    faultDescription: record.notes || 'Requested via website',
                    discountPercent: isMember ? 10 : 0,
                    quoteAmount: 0,
                    status: 'Awaiting Inspection',
                    createdAt: record.createdAt
                });
            } else if (serviceType === 'wash') {
                db.carWashJobs.push({
                    id: makeId('WSH'),
                    requestId: record.id,
                    customerName: record.customerName,
                    phoneWhatsapp: record.phoneWhatsapp,
                    packageType: record.notes || 'Express / Full Wash',
                    status: 'Queued',
                    createdAt: record.createdAt
                });
            } else if (serviceType === 'volunteer') {
                db.cleanupEntries.push({
                    id: makeId('CLN'),
                    participantName: record.customerName,
                    phoneWhatsapp: record.phoneWhatsapp,
                    entryType: 'Volunteer',
                    notes: record.notes,
                    createdAt: record.createdAt
                });
            }

            save(db);
            return record;
        },

        updateRequestStatus(requestId, newStatus) {
            const db = load();
            const item = db.serviceRequests.find(r => r.id === requestId);
            if (item) {
                item.status = newStatus;
                save(db);
            }
            return item;
        },

        deleteRequest(requestId) {
            const db = load();
            db.serviceRequests = db.serviceRequests.filter(r => r.id !== requestId);
            save(db);
        },

        checkInCarPark({ regPlate, passType = 'Daily ($1/12h)', customerName = '' }) {
            const db = load();
            const isVipPass = passType.toLowerCase().includes('vip');
            const freeBay =
                (isVipPass ? db.parkingBays.find(b => b.isVip && b.status === 'Available') : null) ||
                db.parkingBays.find(b => b.status === 'Available');

            if (!freeBay) {
                return { ok: false, message: 'All 70 parking bays are currently occupied.' };
            }

            freeBay.status = 'Occupied';
            const session = {
                id: makeId('PRK'),
                bayNumber: freeBay.bayNumber,
                isVipBay: freeBay.isVip,
                regPlate: (regPlate || '').trim().toUpperCase(),
                customerName: (customerName || '').trim() || 'Walk-in Driver',
                passType,
                checkInAt: new Date().toISOString(),
                checkOutAt: null,
                status: 'Parked'
            };

            db.parkingSessions.push(session);
            save(db);
            return { ok: true, session };
        },

        checkOutCarPark(sessionId) {
            const db = load();
            const session = db.parkingSessions.find(s => s.id === sessionId);
            if (!session) return null;

            session.checkOutAt = new Date().toISOString();
            session.status = 'Checked Out';
            const bay = db.parkingBays.find(b => b.bayNumber === session.bayNumber);
            if (bay) bay.status = 'Available';
            save(db);
            return session;
        },

        addCleanupEntry({ participantName, phoneWhatsapp, entryType = 'Volunteer', notes = '' }) {
            const db = load();
            const entry = {
                id: makeId('CLN'),
                participantName: (participantName || '').trim(),
                phoneWhatsapp: (phoneWhatsapp || '').trim(),
                entryType,
                notes: (notes || '').trim(),
                createdAt: new Date().toISOString()
            };
            db.cleanupEntries.push(entry);
            save(db);
            return entry;
        },

        getAllData() {
            return load();
        },

        exportBackup() {
            return JSON.stringify(load(), null, 2);
        }
    };
})();
