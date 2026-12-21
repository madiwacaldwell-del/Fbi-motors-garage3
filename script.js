:root {
    --bg-void: #07090f;
    --bg-elevated: rgba(14, 18, 30, 0.86);
    --glass-border: rgba(56, 189, 248, 0.22);
    --accent-red: #ff1e38;
    --accent-gold: #ffd54f;
    --accent-cyan: #38bdf8;
    --accent-mint: #34d399;
    --accent-green-btn: #16a34a;
    --accent-green-hover: #15803d;
    --accent-blue-btn: #2563eb;
    --accent-blue-hover: #1d4ed8;
    --text-main: #f8fafc;
    --text-muted: #94a3b8;
    --radius-squircle: 22px;

    /* Topic-matched image layers (swap local paths like ./assets/wash.jpg for 100% offline use) */
    --img-garage-bg: url("https://images.unsplash.com/photo-1530046339160-ce3e530c7d2f?auto=format&fit=crop&w=1600&q=80");
    --img-repair-bg: url("https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1400&q=80");
    --img-park-bg: url("https://images.unsplash.com/photo-1506521781763-4d35a4633a9c?auto=format&fit=crop&w=1400&q=80");
    --img-wash-bg: url("https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=1400&q=80");
    --img-spotlight-bg: url("https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80");

    --tech-grid-svg: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 160'%3E%3Cg fill='none' stroke='rgba(56,189,248,0.11)' stroke-width='1'%3E%3Cpath d='M0 40 H160 M0 80 H160 M0 120 H160 M40 0 V160 M80 0 V160 M120 0 V160'/%3E%3Ccircle cx='40' cy='40' r='2.5' fill='rgba(56,189,248,0.28)'/%3E%3Ccircle cx='120' cy='80' r='2.5' fill='rgba(255,213,79,0.28)'/%3E%3Ccircle cx='80' cy='120' r='2.5' fill='rgba(255,30,56,0.32)'/%3E%3Cpath d='M40 40 L80 80 L120 80' stroke='rgba(56,189,248,0.16)'/%3E%3C/g%3E%3C/svg%3E");
    --tech-radar-svg: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 360'%3E%3Cg fill='none' stroke='rgba(56,189,248,0.16)' stroke-width='1.5'%3E%3Ccircle cx='480' cy='190' r='130' stroke-dasharray='6 6'/%3E%3Ccircle cx='480' cy='190' r='85'/%3E%3Ccircle cx='480' cy='190' r='40'/%3E%3Cpath d='M350 190 H610 M480 60 V320' stroke='rgba(255,213,79,0.12)'/%3E%3C/g%3E%3C/svg%3E");
}

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 100%; min-height: 100%; }

body {
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    background-color: var(--bg-void);
    color: var(--text-main);
    min-height: 100dvh;
    padding-top: 6.5rem;
    padding-bottom: 5.5rem;
    overflow-x: hidden;
    position: relative;
}

.page-bg-backdrop {
    position: fixed;
    inset: 0;
    z-index: -2;
    background-image:
        radial-gradient(circle at 14% 16%, rgba(255, 30, 56, 0.22), transparent 40%),
        radial-gradient(circle at 86% 14%, rgba(56, 189, 248, 0.22), transparent 42%),
        linear-gradient(180deg, rgba(7, 9, 15, 0.42) 0%, rgba(7, 9, 15, 0.52) 55%, rgba(7, 9, 15, 0.62) 100%),
        var(--tech-grid-svg),
        var(--custom-page-bg, var(--img-garage-bg));
    background-size: auto, auto, cover, 160px 160px, cover;
    background-position: center, center, center, top left, center;
    background-repeat: no-repeat, no-repeat, no-repeat, repeat, no-repeat;
    pointer-events: none;
}

.hidden-content { display: none !important; }

@keyframes softBlinkAlert {
    0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(255, 213, 79, 0.65); }
    50% { opacity: 0.35; box-shadow: 0 0 18px rgba(255, 213, 79, 0.2); }
}
@keyframes floatDriftA {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-6px) rotate(0.4deg); }
}
@keyframes floatDriftB {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(6px) rotate(-0.4deg); }
}

.blink-alert { animation: softBlinkAlert 1.6s ease-in-out infinite; }
.drift-a { animation: floatDriftA 5.5s ease-in-out infinite; }
.drift-b { animation: floatDriftB 6.5s ease-in-out infinite; }

.moving-card-mode .bento-tile {
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease;
}
.moving-card-mode .bento-tile:hover {
    transform: translateY(-6px) scale(1.012);
    border-color: rgba(56, 189, 248, 0.55);
}

.glass-header {
    position: sticky;
    top: 0.6rem;
    z-index: 300;
    max-width: 1220px;
    margin: 0 auto 1rem;
    padding: 0.85rem 1.05rem;
    border-radius: 24px;
    background-image:
        linear-gradient(120deg, rgba(12, 16, 28, 0.94), rgba(18, 26, 44, 0.9)),
        var(--tech-grid-svg);
    background-size: cover, 120px 120px;
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--glass-border);
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.52);
    overflow: visible;
}

.header-top-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.6rem;
    margin-bottom: 0.65rem;
    overflow: visible;
}

.header-left-cluster {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    min-width: 0;
}

.brand-mark {
    font-size: 1.2rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    white-space: nowrap;
    background: linear-gradient(90deg, #ffffff, var(--accent-cyan), var(--accent-gold), var(--accent-red));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.identity-status-box {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.28rem;
    min-height: 76px;
    max-width: 112px;
    padding: 0.55rem 0.6rem;
    border-radius: 18px;
    background-image:
        linear-gradient(160deg, rgba(255, 255, 255, 0.12), rgba(56, 189, 248, 0.1)),
        var(--tech-grid-svg);
    background-size: cover, 96px 96px;
    border: 1px solid rgba(56, 189, 248, 0.36);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
    cursor: pointer;
    flex-shrink: 0;
    text-align: center;
}
.identity-status-box:hover { border-color: rgba(255, 213, 79, 0.65); }

.profile-top-row {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.32rem;
}

.profile-pic-frame {
    position: relative;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    overflow: hidden;
    border: 2px solid var(--accent-gold);
    background: rgba(255, 213, 79, 0.16);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}
.profile-pic-frame img { width: 100%; height: 100%; object-fit: cover; }
.profile-initial { font-size: 0.85rem; font-weight: 800; color: var(--accent-gold); }

.profile-meta-stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    line-height: 1.15;
    max-width: 96px;
}
.name-tag-text {
    font-size: 0.78rem;
    font-weight: 800;
    color: var(--text-main);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 94px;
}
.role-subtag {
    font-size: 0.64rem;
    font-weight: 600;
    color: var(--text-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 94px;
}

.net-indicator-dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    display: inline-block;
    flex-shrink: 0;
    background-color: #22c55e;
    box-shadow: 0 0 8px #22c55e;
    transition: background-color 0.25s ease, box-shadow 0.25s ease;
}
.net-indicator-dot.is-offline { background-color: #ef4444; box-shadow: 0 0 8px #ef4444; }

.chip-btn {
    padding: 0.68rem 1.05rem;
    border-radius: 999px;
    font-size: 0.84rem;
    font-weight: 800;
    letter-spacing: 0.02em;
    white-space: nowrap;
    flex-shrink: 0;
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: linear-gradient(135deg, var(--accent-red), #9f1239);
    color: #ffffff;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
}
.chip-btn:hover { filter: brightness(1.08); }

.bottom-right-logout {
    position: fixed;
    right: 1rem;
    bottom: 1rem;
    z-index: 250;
    padding: 0.72rem 1.1rem;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: linear-gradient(135deg, var(--accent-red), #9f1239);
    color: #ffffff;
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 0.02em;
    cursor: pointer;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
}
.bottom-right-logout:hover { filter: brightness(1.08); }

.nav, .nav-row { overflow: visible; }
.nav-row {
    list-style: none;
    display: flex;
    flex-direction: row;
    flex-wrap: nowrap;
    align-items: flex-start;
    gap: 0.45rem;
    width: max-content;
    min-width: 100%;
}

.service-col-stack {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.26rem;
    flex-shrink: 0;
    overflow: visible;
    transform: none !important;
    animation: none !important;
}
.under-service-symbols {
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 0.26rem;
    flex-shrink: 0;
    transform: none !important;
    animation: none !important;
}

.mini-symbol-btn {
    position: relative;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.64rem;
    font-weight: 900;
    cursor: pointer;
    line-height: 1;
    flex-shrink: 0;
    transform: none !important;
    animation: none !important;
}
.mini-symbol-btn.is-on {
    background: rgba(22, 163, 74, 0.24);
    border: 1.5px solid #22c55e;
    color: #4ade80;
    box-shadow: 0 0 8px rgba(34, 197, 94, 0.28);
}
.mini-symbol-btn.is-off {
    background: rgba(239, 68, 68, 0.22);
    border: 1.5px solid #ef4444;
    color: #f87171;
    box-shadow: 0 0 8px rgba(239, 68, 68, 0.25);
}

.dropdown { position: relative; flex-shrink: 0; overflow: visible; }
.dropdown-btn {
    padding: 0.66rem 0.95rem;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    background: linear-gradient(135deg, var(--accent-red), #9f1239);
    color: #ffffff;
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 0.02em;
    white-space: nowrap;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
}
.dropdown-btn:hover { filter: brightness(1.08); }
.dropdown-btn.vip-btn {
    border-color: rgba(255, 213, 79, 0.65);
    background: linear-gradient(135deg, #be123c, #7f1d1d);
    color: var(--accent-gold);
}
.dropdown-menu {
    display: none;
    position: absolute;
    top: calc(100% + 0.5rem);
    left: 0;
    min-width: 235px;
    list-style: none;
    background-image:
        linear-gradient(160deg, rgba(12, 16, 28, 0.99), rgba(20, 28, 46, 0.99)),
        var(--tech-grid-svg);
    background-size: cover, 110px 110px;
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid rgba(56, 189, 248, 0.45);
    border-radius: 16px;
    padding: 0.45rem;
    z-index: 550;
    box-shadow: 0 18px 42px rgba(0, 0, 0, 0.78);
}
.dropdown.open .dropdown-menu { display: block; }
.dropdown-menu a {
    display: block;
    padding: 0.56rem 0.78rem;
    border-radius: 10px;
    color: var(--text-main);
    text-decoration: none;
    font-size: 0.84rem;
    font-weight: 600;
}
.dropdown-menu a:hover { background: rgba(56, 189, 248, 0.18); color: var(--accent-gold); }

.auth-gate-screen {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    display: flex;
    align-items: stretch;
    justify-content: center;
    padding: 0;
    overflow-y: auto;
    z-index: 9999;
    background: transparent;
}

.glass-card {
    background: var(--bg-elevated);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-squircle);
    padding: 1.35rem;
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
    position: relative;
    overflow: hidden;
}

.auth-gate-card {
    width: 100%;
    min-height: 100%;
    border-radius: 0;
    border: none;
    border-top: 5px solid var(--accent-red);
    text-align: center;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 1.75rem 1.25rem;
    background-image:
        linear-gradient(155deg, rgba(10, 14, 24, 0.88), rgba(255, 30, 56, 0.2)),
        var(--tech-grid-svg),
        var(--img-garage-bg);
    background-size: cover, 120px 120px, cover;
    background-position: center, top left, center;
}

@media (min-width: 600px) {
    .auth-gate-screen { align-items: center; padding: 1.5rem; }
    .auth-gate-card {
        max-width: 450px;
        min-height: auto;
        border: 1px solid var(--glass-border);
        border-top: 5px solid var(--accent-red);
        border-radius: var(--radius-squircle);
    }
}

.gate-top-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-bottom: 0.65rem;
}

.lang-cycle-btn {
    padding: 0.45rem 0.85rem;
    border-radius: 999px;
    border: 1px solid rgba(56, 189, 248, 0.55);
    background: rgba(15, 23, 42, 0.9);
    color: var(--accent-gold);
    font-size: 0.78rem;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
}
.lang-cycle-btn:hover { border-color: var(--accent-gold); }

.auth-tabs { display: flex; gap: 0.5rem; margin: 1rem 0; }
.auth-tab {
    flex: 1;
    padding: 0.6rem;
    border-radius: 14px;
    border: 1px solid var(--glass-border);
    background: rgba(15, 23, 42, 0.72);
    color: var(--text-muted);
    font-weight: 700;
    cursor: pointer;
}
.auth-tab.active {
    background: linear-gradient(135deg, var(--accent-red), #b91c1c);
    color: #fff;
    border-color: transparent;
}

.form-stack { display: flex; flex-direction: column; gap: 0.65rem; }

input, select, textarea {
    width: 100%;
    padding: 0.7rem 0.85rem;
    border-radius: 14px;
    border: 1px solid rgba(56, 189, 248, 0.22);
    background-image: linear-gradient(180deg, rgba(9, 13, 24, 0.88), rgba(14, 20, 36, 0.88)), var(--tech-grid-svg);
    background-size: cover, 96px 96px;
    color: var(--text-main);
    font-size: 0.9rem;
    font-family: inherit;
}
textarea { min-height: 76px; resize: vertical; }

.btn-primary {
    padding: 0.75rem 1rem;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, var(--accent-red), #be123c);
    color: #fff;
    font-weight: 700;
    font-size: 0.92rem;
    cursor: pointer;
    width: 100%;
}

.btn-small {
    padding: 0.35rem 0.65rem;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(15, 23, 42, 0.88);
    color: #fff;
    font-size: 0.75rem;
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
}
.btn-small.gold { background: var(--accent-gold); color: #090d16; border-color: var(--accent-gold); }

.service-action-row { margin-top: 0.9rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.6rem; }

.btn-service-book-green {
    padding: 0.65rem 1.15rem;
    border-radius: 14px;
    border: 1px solid rgba(74, 222, 128, 0.45);
    background: linear-gradient(135deg, var(--accent-green-btn), var(--accent-green-hover));
    color: #ffffff;
    font-weight: 800;
    font-size: 0.88rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    box-shadow: 0 8px 20px rgba(22, 163, 74, 0.3);
}
.btn-service-map-blue {
    padding: 0.65rem 1.15rem;
    border-radius: 14px;
    border: 1px solid rgba(147, 197, 253, 0.48);
    background: linear-gradient(135deg, var(--accent-blue-btn), var(--accent-blue-hover));
    color: #ffffff;
    font-weight: 800;
    font-size: 0.88rem;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    box-shadow: 0 8px 20px rgba(37, 99, 235, 0.32);
}

.inline-service-booking-box {
    margin-top: 0.9rem;
    padding: 1rem;
    border-radius: 18px;
    background-image: linear-gradient(145deg, rgba(16, 185, 129, 0.12), rgba(10, 16, 28, 0.92)), var(--tech-grid-svg);
    background-size: cover, 110px 110px;
    border: 1px solid rgba(52, 211, 153, 0.42);
}

.btn-ghost {
    padding: 0.68rem 1rem;
    border-radius: 14px;
    border: 1px solid var(--glass-border);
    background: rgba(15, 23, 42, 0.72);
    color: var(--text-main);
    font-weight: 700;
    cursor: pointer;
    width: 100%;
}

.container-max { max-width: 1220px; margin: 0 auto; padding: 0 1rem; }
.bento-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 1rem; margin-top: 0.85rem; }

.bento-tile {
    background-color: var(--bg-elevated);
    background-image: linear-gradient(155deg, rgba(13, 17, 29, 0.84), rgba(19, 27, 45, 0.78)), var(--tech-grid-svg);
    background-size: cover, 128px 128px;
    background-position: center, top left;
    backdrop-filter: blur(16px);
    border: 1px solid var(--glass-border);
    border-radius: var(--radius-squircle);
    padding: 1.2rem;
    position: relative;
    overflow: hidden;
}

.tile-pic-hero {
    background-image: linear-gradient(115deg, rgba(8, 12, 22, 0.88) 22%, rgba(255, 30, 56, 0.22) 100%), var(--tech-radar-svg), var(--img-garage-bg);
    background-size: cover, cover, cover;
    background-position: center, right center, center;
}
.tile-pic-telemetry {
    background-image: linear-gradient(150deg, rgba(10, 16, 30, 0.88), rgba(56, 189, 248, 0.2)), var(--tech-radar-svg), var(--tech-grid-svg);
    background-size: cover, cover, 104px 104px;
    background-position: center, bottom right, top left;
}
.tile-pic-spotlight {
    background-image: linear-gradient(135deg, rgba(12, 16, 28, 0.86), rgba(255, 213, 79, 0.16)), var(--tech-grid-svg), var(--img-spotlight-bg);
    background-size: cover, 112px 112px, cover;
    background-position: center, top left, center;
}
.tile-pic-quick {
    background-image: linear-gradient(135deg, rgba(10, 18, 28, 0.86), rgba(52, 211, 153, 0.16)), var(--tech-radar-svg), var(--tech-grid-svg);
    background-size: cover, cover, 112px 112px;
}
.tile-pic-comments {
    background-image: linear-gradient(145deg, rgba(11, 15, 26, 0.88), rgba(56, 189, 248, 0.12)), var(--tech-grid-svg);
    background-size: cover, 140px 140px;
}
.tile-pic-repair {
    background-image: linear-gradient(115deg, rgba(9, 13, 24, 0.88) 32%, rgba(255, 30, 56, 0.2) 100%), var(--tech-grid-svg), var(--img-repair-bg);
    background-size: cover, 120px 120px, cover;
    background-position: center, top left, center;
}
.tile-pic-park {
    background-image: linear-gradient(125deg, rgba(9, 15, 28, 0.86) 32%, rgba(56, 189, 248, 0.2) 100%), var(--tech-radar-svg), var(--img-park-bg);
    background-size: cover, cover, cover;
    background-position: center, right center, center;
}
.tile-pic-wash {
    background-image: linear-gradient(115deg, rgba(9, 16, 28, 0.84) 28%, rgba(52, 211, 153, 0.22) 100%), var(--tech-grid-svg), var(--img-wash-bg);
    background-size: cover, 120px 120px, cover;
    background-position: center, top left, center;
}

.span-8 { grid-column: span 8; }
.span-6 { grid-column: span 6; }
.span-4 { grid-column: span 4; }
.span-12 { grid-column: span 12; }
@media (max-width: 900px) { .span-8, .span-6, .span-4 { grid-column: span 12; } }

.hero-kicker {
    display: inline-block;
    padding: 0.25rem 0.65rem;
    border-radius: 999px;
    font-size: 0.72rem;
    font-weight: 800;
    text-transform: uppercase;
    background: rgba(56, 189, 248, 0.16);
    color: var(--accent-cyan);
    margin-bottom: 0.55rem;
}
.hero-title {
    font-size: clamp(1.65rem, 3.6vw, 2.55rem);
    line-height: 1.08;
    font-weight: 900;
    letter-spacing: -0.03em;
    margin-bottom: 0.5rem;
}

.alert-banner {
    margin-top: 0.75rem;
    padding: 0.65rem 0.9rem;
    border-radius: 16px;
    background-image: linear-gradient(90deg, rgba(255, 213, 79, 0.16), rgba(56, 189, 248, 0.1));
    border: 1px solid rgba(255, 213, 79, 0.65);
    color: var(--accent-gold);
    font-size: 0.82rem;
    font-weight: 700;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
}

.bundle-notice {
    margin-top: 0.6rem;
    padding: 0.65rem 0.9rem;
    border-radius: 14px;
    background: rgba(255, 30, 56, 0.14);
    border: 1px solid rgba(255, 213, 79, 0.55);
    color: #fef08a;
    font-size: 0.8rem;
    font-weight: 700;
    line-height: 1.4;
}

.kpi-num { font-size: 1.8rem; font-weight: 900; color: var(--accent-gold); margin-top: 0.2rem; }
.tile-tag { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; color: var(--accent-cyan); }
.tile-title { font-size: 1.08rem; font-weight: 800; margin: 0.25rem 0 0.45rem; }

.comment-item {
    padding: 0.8rem 0.95rem;
    border-radius: 16px;
    background-image: linear-gradient(135deg, rgba(15, 23, 42, 0.82), rgba(255, 255, 255, 0.04)), var(--tech-grid-svg);
    background-size: cover, 96px 96px;
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-left: 4px solid var(--accent-mint);
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 0.65rem;
    flex-wrap: wrap;
}
.comment-item.vip-review { border-left-color: var(--accent-gold); }
.comment-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; font-size: 0.82rem; margin-bottom: 0.3rem; }
.comment-rating { color: var(--accent-gold); font-weight: 800; }

.pill-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.45rem;
    padding: 0.5rem 0.9rem;
    border-radius: 999px;
    text-decoration: none;
    font-size: 0.8rem;
    font-weight: 700;
    margin-right: 0.4rem;
    margin-top: 0.5rem;
}
.wa-link { background: #25d366; color: #09130d; }
.fb-link { background: #1877f2; color: #fff; }
.fb-logo-icon { width: 16px; height: 16px; flex-shrink: 0; fill: currentColor; }

.sub-nav { display: flex; gap: 0.5rem; margin-top: 1rem; }
.sub-nav button {
    padding: 0.5rem 0.85rem;
    border-radius: 12px;
    border: 1px solid var(--glass-border);
    background: rgba(15, 23, 42, 0.82);
    color: var(--text-main);
    font-weight: 700;
    cursor: pointer;
}

.bay-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 0.45rem; margin-top: 0.75rem; }
.bay-box { padding: 0.5rem 0.25rem; border-radius: 12px; text-align: center; font-size: 0.74rem; font-weight: 700; cursor: pointer; }
.bay-free { background: rgba(16, 185, 129, 0.2); color: #a7f3d0; border: 1px solid rgba(16, 185, 129, 0.4); }
.bay-vip { background: rgba(255, 213, 79, 0.18); color: var(--accent-gold); border: 1px solid rgba(255, 213, 79, 0.5); }
.bay-occ { background: rgba(255, 30, 56, 0.35); color: #fff; border: 1px solid var(--accent-red); }
.bay-hold { background: rgba(56, 189, 248, 0.2); color: #bae6fd; border: 1px dashed rgba(56, 189, 248, 0.65); }

.duty-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    padding: 0.8rem 1rem;
    border-radius: 18px;
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(56, 189, 248, 0.35);
    margin-bottom: 0.9rem;
}
.duty-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.35rem 0.7rem;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 800;
    background: rgba(34, 197, 94, 0.16);
    color: #4ade80;
    border: 1px solid rgba(34, 197, 94, 0.45);
}
.duty-pill.off { background: rgba(239, 68, 68, 0.16); color: #f87171; border-color: rgba(239, 68, 68, 0.45); }

.ledger-toolbar { display: flex; flex-wrap: wrap; gap: 0.45rem; margin: 0.75rem 0; }
.ledger-toolbar button {
    padding: 0.45rem 0.75rem;
    border-radius: 12px;
    border: 1px solid var(--glass-border);
    background: rgba(15, 23, 42, 0.85);
    color: var(--text-main);
    font-size: 0.78rem;
    font-weight: 700;
    cursor: pointer;
}
.ledger-toolbar button.active { background: linear-gradient(135deg, var(--accent-red), #be123c); border-color: transparent; }

.book-ledger-wrap {
    width: 100%;
    overflow-x: auto;
    border-radius: 16px;
    border: 1px solid rgba(56, 189, 248, 0.25);
    background: rgba(7, 10, 18, 0.92);
}
.book-ledger { width: 100%; border-collapse: collapse; font-size: 0.8rem; min-width: 760px; }
.book-ledger th, .book-ledger td { padding: 0.58rem 0.65rem; border-bottom: 1px solid rgba(148, 163, 184, 0.16); text-align: left; vertical-align: middle; }
.book-ledger th { position: sticky; top: 0; background: #10182b; color: var(--accent-gold); font-size: 0.73rem; text-transform: uppercase; letter-spacing: 0.04em; }

.dept-tag { padding: 0.18rem 0.5rem; border-radius: 999px; font-size: 0.7rem; font-weight: 800; white-space: nowrap; }
.dept-park { background: rgba(56, 189, 248, 0.2); color: #7dd3fc; }
.dept-wash { background: rgba(52, 211, 153, 0.2); color: #6ee7b7; }
.dept-repair { background: rgba(255, 213, 79, 0.2); color: #fde047; }

.bg-photo-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    margin-top: 0.85rem;
}
