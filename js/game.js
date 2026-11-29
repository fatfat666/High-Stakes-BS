/* ============================================================================
   HIGH STAKES BS: CYBER-LEAGUE MANAGER (v0.9b)
   2-Lane MOBA Tactical Esports Management & Fraud Detection Engine
============================================================================ */

// --- EXPANDED WEB AUDIO SYNTHESIZER (NO EXTERNAL URLS) ---
const AudioEngine = {
    enabled: true,
    ctx: null,
    init() {
        if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playTone(freq, type = 'sine', dur = 0.12, vol = 0.08, slideTo = null) {
        if (!this.enabled) return;
        try {
            this.init();
            if (!this.ctx) return;
            if (this.ctx.state === 'suspended') this.ctx.resume();
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + dur);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + dur);
        } catch (e) {}
    },
    click() { this.playTone(620, 'triangle', 0.06, 0.06, 840); },
    targetLock() { this.playTone(440, 'square', 0.09, 0.06, 980); },
    capture() { this.playTone(523.25, 'sine', 0.22, 0.09, 783.99); },
    buzzer() { this.playTone(150, 'sawtooth', 0.35, 0.14, 95); },
    card() { this.playTone(380, 'triangle', 0.16, 0.08, 720); },
    laser() { this.playTone(880, 'sawtooth', 0.055, 0.025, 290); },
    towerDestroy() {
        this.playTone(140, 'sawtooth', 0.45, 0.14, 42);
        setTimeout(() => this.playTone(220, 'square', 0.3, 0.09, 65), 80);
    },
    minionWave() { this.playTone(330, 'triangle', 0.18, 0.05, 495); },
    ultimate() {
        this.playTone(392, 'sawtooth', 0.28, 0.11, 784);
        setTimeout(() => this.playTone(587.33, 'sine', 0.32, 0.10, 1174.66), 70);
    },
    heartbeat() {
        this.playTone(85, 'sine', 0.12, 0.12, 48);
        setTimeout(() => this.playTone(75, 'sine', 0.14, 0.10, 42), 140);
    }
};

// --- DIFFICULTY PRESETS ---
const DIFFICULTIES = {
    rookie: { label: 'Rookie Circuit', startCash: 35000, lives: 4, enemyScaleStep: 0.06, heatMult: 0.85 },
    pro: { label: 'Pro Division', startCash: 25000, lives: 3, enemyScaleStep: 0.085, heatMult: 1.0 },
    underground: { label: 'High-Stakes Underground', startCash: 18000, lives: 2, enemyScaleStep: 0.11, heatMult: 1.2 }
};

// --- CLASS DEFINITIONS & VECTOR ICON HELPERS ---
const CLASSES = {
    Vanguard: {
        name: 'Vanguard',
        role: 'Frontline Tank',
        ultName: 'Aegis Firewall',
        baseHp: 510,
        baseDmg: 25,
        range: 0.18,
        color: '#38bdf8',
        desc: 'High armor hull that absorbs heavy fire and anchors lane relays.'
    },
    Striker: {
        name: 'Striker',
        role: 'Agile Skirmisher',
        ultName: 'Phase Dash',
        baseHp: 320,
        baseDmg: 35,
        range: 0.23,
        color: '#34d399',
        desc: 'Fast lane flanker with rapid burst damage and high mobility.'
    },
    Sniper: {
        name: 'Sniper',
        role: 'Long-Range Marksman',
        ultName: 'Railgun Piercer',
        baseHp: 265,
        baseDmg: 58,
        range: 0.42,
        color: '#f472b6',
        desc: 'Fragile backline railgunner with massive critical strike potential.'
    },
    Tactician: {
        name: 'Tactician',
        role: 'Support & Nano-Medic',
        ultName: 'Nano-Overdrive',
        baseHp: 355,
        baseDmg: 23,
        range: 0.28,
        color: '#fbbf24',
        desc: 'Periodically emits healing pulses to nearby damaged teammates.'
    }
};

function getClassSvg(clsName, sizeClass = 'w-4 h-4') {
    if (clsName === 'Vanguard') {
        return `<svg class="${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"></polygon></svg>`;
    }
    if (clsName === 'Striker') {
        return `<svg class="${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 2 22 12 12 22 2 12 12 2"></polygon></svg>`;
    }
    if (clsName === 'Sniper') {
        return `<svg class="${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="12 3 22 20 2 20 12 3"></polygon></svg>`;
    }
    return `<svg class="${sizeClass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"></polygon></svg>`;
}

// --- 2-LANE MOBA MAP TEMPLATES (WITH CYBER-FOLIAGE STEALTH BUSHES) ---
const MOBA_MAPS = [
    {
        name: 'NEON RIFT (SIEGE TOWERS)',
        bgTint: '#060c18',
        gridColor: 'rgba(6, 182, 212, 0.07)',
        jungleBlocks: [
            { x: 0.14, y: 0.41, w: 0.11, h: 0.18 },
            { x: 0.33, y: 0.41, w: 0.13, h: 0.18 },
            { x: 0.54, y: 0.41, w: 0.13, h: 0.18 },
            { x: 0.75, y: 0.41, w: 0.11, h: 0.18 }
        ],
        bridges: [0.29, 0.50, 0.71],
        bushes: [
            { id: 'NR_TOP_L', lane: 'TOP', x: 0.38, y: 0.12, w: 0.06, h: 0.07 },
            { id: 'NR_TOP_R', lane: 'TOP', x: 0.56, y: 0.12, w: 0.06, h: 0.07 },
            { id: 'NR_BOT_L', lane: 'BOT', x: 0.38, y: 0.81, w: 0.06, h: 0.07 },
            { id: 'NR_BOT_R', lane: 'BOT', x: 0.56, y: 0.81, w: 0.06, h: 0.07 },
            { id: 'NR_MID_L', lane: 'MID', x: 0.265, y: 0.46, w: 0.05, h: 0.08 },
            { id: 'NR_MID_R', lane: 'MID', x: 0.685, y: 0.46, w: 0.05, h: 0.08 }
        ],
        covers: [
            { x: 0.25, y: 0.15, w: 0.022, h: 0.14 },
            { x: 0.728, y: 0.15, w: 0.022, h: 0.14 },
            { x: 0.25, y: 0.71, w: 0.022, h: 0.14 },
            { x: 0.728, y: 0.71, w: 0.022, h: 0.14 }
        ],
        towers: [
            { id: 'T1', code: 'ALLY TOP', lane: 'TOP', team: 1, x: 0.33, y: 0.23, hp: 900, maxHp: 900 },
            { id: 'T2', code: 'RIVAL TOP', lane: 'TOP', team: -1, x: 0.67, y: 0.23, hp: 900, maxHp: 900 },
            { id: 'T3', code: 'ALLY BOT', lane: 'BOT', team: 1, x: 0.33, y: 0.77, hp: 900, maxHp: 900 },
            { id: 'T4', code: 'RIVAL BOT', lane: 'BOT', team: -1, x: 0.67, y: 0.77, hp: 900, maxHp: 900 }
        ],
        speedPads: [
            { x: 0.29, y: 0.50, r: 0.042 },
            { x: 0.71, y: 0.50, r: 0.042 }
        ],
        medStations: [
            { x: 0.50, y: 0.23 },
            { x: 0.50, y: 0.50 },
            { x: 0.50, y: 0.77 }
        ]
    },
    {
        name: 'REACTOR CANYON (SIEGE TOWERS)',
        bgTint: '#06101d',
        gridColor: 'rgba(56, 189, 248, 0.08)',
        jungleBlocks: [
            { x: 0.16, y: 0.40, w: 0.16, h: 0.20 },
            { x: 0.41, y: 0.40, w: 0.18, h: 0.20 },
            { x: 0.68, y: 0.40, w: 0.16, h: 0.20 }
        ],
        bridges: [0.365, 0.635],
        bushes: [
            { id: 'RC_TOP_L', lane: 'TOP', x: 0.37, y: 0.12, w: 0.06, h: 0.07 },
            { id: 'RC_TOP_R', lane: 'TOP', x: 0.57, y: 0.12, w: 0.06, h: 0.07 },
            { id: 'RC_BOT_L', lane: 'BOT', x: 0.37, y: 0.81, w: 0.06, h: 0.07 },
            { id: 'RC_BOT_R', lane: 'BOT', x: 0.57, y: 0.81, w: 0.06, h: 0.07 },
            { id: 'RC_MID_L', lane: 'MID', x: 0.34, y: 0.46, w: 0.05, h: 0.08 },
            { id: 'RC_MID_R', lane: 'MID', x: 0.61, y: 0.46, w: 0.05, h: 0.08 }
        ],
        covers: [
            { x: 0.485, y: 0.14, w: 0.025, h: 0.15 },
            { x: 0.485, y: 0.71, w: 0.025, h: 0.15 }
        ],
        towers: [
            { id: 'T1', code: 'ALLY TOP', lane: 'TOP', team: 1, x: 0.31, y: 0.22, hp: 950, maxHp: 950 },
            { id: 'T2', code: 'RIVAL TOP', lane: 'TOP', team: -1, x: 0.69, y: 0.22, hp: 950, maxHp: 950 },
            { id: 'T3', code: 'ALLY BOT', lane: 'BOT', team: 1, x: 0.31, y: 0.78, hp: 950, maxHp: 950 },
            { id: 'T4', code: 'RIVAL BOT', lane: 'BOT', team: -1, x: 0.69, y: 0.78, hp: 950, maxHp: 950 }
        ],
        speedPads: [
            { x: 0.22, y: 0.23, r: 0.042 },
            { x: 0.22, y: 0.77, r: 0.042 }
        ],
        medStations: [
            { x: 0.50, y: 0.23 },
            { x: 0.50, y: 0.50 },
            { x: 0.50, y: 0.77 }
        ]
    }
];

// --- STRATEGY CARDS (STANDARD + REWORKED BLACK-MARKET COMMAND EXPLOITS) ---
const STANDARD_CARDS = [
    {
        id: 'sneak_up',
        name: 'SNEAK UP (Bush Ambush)',
        isIllegal: false,
        cost: 4400,
        desc: 'Orders selected unit (or lane pairs) to path into nearest Stealth Bush, hold fire & spring an Ambush Strike.',
        play: (st) => {
            const unitsToOrder = (st.selectedAllyIdx !== -1 && st.allies[st.selectedAllyIdx] && st.allies[st.selectedAllyIdx].hp > 0)
                ? [st.allies[st.selectedAllyIdx]]
                : st.allies.filter(a => a.hp > 0);

            if (unitsToOrder.length === 0 || !st.bushes || st.bushes.length === 0) return;

            unitsToOrder.forEach(u => {
                const laneBushes = st.bushes.filter(b => b.lane === u.assignedLane || b.lane === 'MID');
                const pool = laneBushes.length > 0 ? laneBushes : st.bushes;
                let bestBush = pool[0];
                let bestDist = 999;
                pool.forEach(b => {
                    const cx = b.x + b.w / 2;
                    const cy = b.y + b.h / 2;
                    const d = Math.hypot(cx - u.x, cy - u.y);
                    if (d < bestDist) { bestDist = d; bestBush = b; }
                });
                u.targetX = bestBush.x + bestBush.w / 2;
                u.targetY = bestBush.y + bestBush.h / 2;
                u.focusEnemyIdx = null;
                u.focusTowerId = null;
                u.holdFire = true;
                u.ambushMode = true;
                u.speedBoostTimer = Math.max(u.speedBoostTimer, 3.5);
            });
            logBattle(`[CMD] SNEAK UP: ${unitsToOrder.length === 1 ? unitsToOrder[0].name : 'Squad'} infiltrating Stealth Bush & holding fire for Ambush Strike (+35% Crit).`, 'text-emerald-400');
        }
    },
    {
        id: 'overclock_reflex',
        name: 'Overclock Reflexes',
        isIllegal: false,
        cost: 4200,
        desc: '+30% Fire Rate & Movement Speed for 8s. Generates moderate tiredness.',
        play: (st) => {
            st.buffs.overclock = 8.0;
            st.allies.forEach(a => { a.tiredness = Math.min(100, a.tiredness + 8); });
            logBattle('[CMD] Overclock Reflexes engaged: +30% squad tempo for 8s.', 'text-cyan-300');
        }
    },
    {
        id: 'nano_med_surge',
        name: 'Nano-Med Surge',
        isIllegal: false,
        cost: 4800,
        desc: 'Instantly restores +150 HP and removes 15% tiredness from all living allies.',
        play: (st) => {
            st.allies.forEach(a => {
                if (a.hp > 0) {
                    a.hp = Math.min(a.maxHp, a.hp + 150);
                    a.tiredness = Math.max(0, a.tiredness - 15);
                    spawnFloatingText(a.x, a.y - 0.03, '+150 HP', '#34d399');
                }
            });
            logBattle('[CMD] Nano-Med Surge deployed across squad.', 'text-emerald-400');
        }
    },
    {
        id: 'emp_smoke',
        name: 'EMP Smoke Screen',
        isIllegal: false,
        cost: 4500,
        desc: 'Scrambles rival optics: Enemy accuracy drops -40% for 7s.',
        play: (st) => {
            st.buffs.empSmoke = 7.0;
            logBattle('[CMD] EMP Smoke deployed! Rival targeting degraded for 7s.', 'text-amber-300');
        }
    },
    {
        id: 'siege_protocol',
        name: 'Siege Breaker Protocol',
        isIllegal: false,
        cost: 5200,
        desc: 'Allied units deal +50% damage to Rival Siege Towers & Core for 9s.',
        play: (st) => {
            st.buffs.siegeBreaker = 9.0;
            logBattle('[CMD] Siege Breaker active: +50% structure & core damage!', 'text-cyan-300');
        }
    },
    {
        id: 'rally_hype',
        name: 'Arena Crowd Rally',
        isIllegal: false,
        cost: 4000,
        desc: 'Boosts Morale +10% and grants +15% Critical Strike chance for 8s.',
        play: (st) => {
            gameState.morale = Math.min(100, gameState.morale + 10);
            st.buffs.critBoost = 8.0;
            updateHeaderHUD();
            logBattle('[CMD] Crowd Rally! Morale +10% and Crit Rate boosted.', 'text-amber-300');
        }
    },
    {
        id: 'aegis_matrix',
        name: 'Aegis Barrier Matrix',
        isIllegal: false,
        cost: 5000,
        desc: 'Grants a +135 HP energy overshield to every living ally.',
        play: (st) => {
            st.allies.forEach(a => {
                if (a.hp > 0) {
                    a.shield = (a.shield || 0) + 135;
                    spawnFloatingText(a.x, a.y - 0.03, '+135 SHIELD', '#38bdf8');
                }
            });
            logBattle('[CMD] Aegis Barrier Matrix active: +135 overshield.', 'text-cyan-300');
        }
    }
];

// --- REWORKED BLACK-MARKET "COMMAND" EXPLOITS (THE PROGRAMMER) ---
const ILLEGAL_CARDS = [
    {
        id: 'teleport_flank',
        name: 'TELEPORT_FLANK.EXE',
        isIllegal: true,
        cost: 7800,
        heatGain: 30,
        desc: 'ILLEGAL (+30% Heat): Warps your selected unit (or whole squad) behind the enemy backline in their lane.',
        play: (st) => {
            const unitsToWarp = (st.selectedAllyIdx !== -1 && st.allies[st.selectedAllyIdx] && st.allies[st.selectedAllyIdx].hp > 0)
                ? [st.allies[st.selectedAllyIdx]]
                : st.allies.filter(a => a.hp > 0);

            unitsToWarp.forEach((u, idx) => {
                const laneY = u.assignedLane === 'TOP' ? 0.20 : 0.80;
                const offsetY = (idx % 2 === 0 ? -0.04 : 0.04);
                spawnParticleBurst(u.x, u.y, '#f43f5e', 14);
                u.x = 0.83;
                u.y = Math.max(0.11, Math.min(0.89, laneY + offsetY));
                u.targetX = u.x;
                u.targetY = u.y;
                u.holdFire = false;
                u.ambushMode = false;
                spawnParticleBurst(u.x, u.y, '#a855f7', 18);
                spawnFloatingText(u.x, u.y - 0.04, 'WARP FLANK!', '#f43f5e');
            });
            logBattle(`[EXPLOIT] TELEPORT_FLANK.EXE executed! ${unitsToWarp.length === 1 ? unitsToWarp[0].name : 'Squad'} warped behind enemy backline.`, 'text-rose-400');
        }
    },
    {
        id: 'minion_hijack',
        name: 'MINION_HIJACK.SYS',
        isIllegal: true,
        cost: 7400,
        heatGain: 25,
        desc: 'ILLEGAL (+25% Heat): Converts all active enemy Cyber-Minions on the map to switch teams and attack their own Siege Towers.',
        play: (st) => {
            let converted = 0;
            st.minions.forEach(m => {
                if (m.team === -1 && m.hp > 0) {
                    m.team = 1;
                    m.hijacked = true;
                    spawnParticleBurst(m.x, m.y, '#06b6d4', 12);
                    spawnFloatingText(m.x, m.y - 0.03, 'HIJACKED!', '#22d3ee');
                    converted++;
                }
            });
            logBattle(`[EXPLOIT] MINION_HIJACK.SYS injected! ${converted} rival Cyber-Minions subverted to ally control.`, 'text-rose-400');
        }
    },
    {
        id: 'tower_spoof',
        name: 'TOWER_SPOOF.DLL',
        isIllegal: true,
        cost: 8200,
        heatGain: 35,
        desc: "ILLEGAL (+35% Heat): Masks your squad's ID packets so Rival Siege Towers and the Rival Core cannot target your players for 6.0s.",
        play: (st) => {
            st.buffs.towerSpoof = 6.0;
            st.allies.forEach(a => {
                if (a.hp > 0) {
                    spawnFloatingText(a.x, a.y - 0.035, 'ID SPOOFED', '#f472b6');
                }
            });
            logBattle('[EXPLOIT] TOWER_SPOOF.DLL active! Rival Siege Towers & Core blinded to ally signatures for 6.0s.', 'text-rose-400');
        }
    },
    {
        id: 'hive_mind_sync',
        name: 'HIVE_MIND_SYNC.BIN',
        isIllegal: true,
        cost: 7600,
        heatGain: 28,
        desc: 'ILLEGAL (+28% Heat): Forces all 4 allies to synchronize fire on the same target with zero attack delay while visibly spiking your APM waveform.',
        play: (st) => {
            st.buffs.hiveMindSync = 4.5;
            st.allies.forEach(a => {
                if (a.hp > 0) {
                    a.cooldown = 0;
                    a.holdFire = false;
                    spawnParticleBurst(a.x, a.y, '#f43f5e', 10);
                    spawnFloatingText(a.x, a.y - 0.035, 'HIVE SYNC!', '#fb7185');
                }
            });
            logBattle('[EXPLOIT] HIVE_MIND_SYNC.BIN executing! Zero-delay synchronized volley — APM telemetry spiking!', 'text-rose-400');
        }
    }
];

const ALL_CARDS_BY_ID = {};
[...STANDARD_CARDS, ...ILLEGAL_CARDS].forEach(c => ALL_CARDS_BY_ID[c.id] = c);

// --- CHEAT SIGNATURES FOR RIVAL TEAMS ---
const CHEAT_TYPES = [
    { id: 'aimbot', name: 'Sub-Tick Aimbot', clue: '100% headshots & sharp unnatural APM spikes' },
    { id: 'wallhack', name: 'Fog-of-War Wallhack', clue: 'Pre-firing through smoke & ignoring cover/bushes' },
    { id: 'lagswitch', name: 'Packet Lag-Switch', clue: 'Erratic packet integrity drops & micro-teleports' },
    { id: 'dmgmod', name: 'Firmware Damage Mod', clue: 'Abnormal burst output & high weapon heat signature' }
];

// --- RIVAL COACH PERSONAS ---
const RIVAL_PERSONAS = [
    {
        id: 'pusher',
        title: 'AGGRESSIVE PUSHER',
        desc: 'Rushes lane Siege Towers early with coordinated wave pushes.',
        aggroRange: 0.44,
        retreatHpPct: 0.16,
        towerFocusBias: 0.75
    },
    {
        id: 'turtle',
        title: 'TURTLE DEFENDER',
        desc: 'Hugs Siege Towers and Nano-Med stations, punishing overextensions.',
        aggroRange: 0.30,
        retreatHpPct: 0.42,
        towerFocusBias: 0.25
    },
    {
        id: 'ganker',
        title: 'FLANK GANKER',
        desc: 'Rotates across jungle bridges & stealth bushes to ambush low-HP targets.',
        aggroRange: 0.48,
        retreatHpPct: 0.28,
        towerFocusBias: 0.40
    }
];

// --- FREE AGENT MARKET POOL ---
const FREE_AGENTS = [
    { name: 'VEX_09', cls: 'Striker', aim: 84, reflex: 86, salary: 6500 },
    { name: 'BASTION', cls: 'Vanguard', aim: 72, reflex: 74, salary: 6200 },
    { name: 'SPECTRE', cls: 'Sniper', aim: 91, reflex: 80, salary: 8500 },
    { name: 'ORACLE', cls: 'Tactician', aim: 76, reflex: 85, salary: 6800 },
    { name: 'KRAKEN', cls: 'Vanguard', aim: 79, reflex: 78, salary: 7400 },
    { name: 'ZEPHYR', cls: 'Striker', aim: 89, reflex: 92, salary: 9200 }
];

// --- RIVAL TEAMS ---
const RIVAL_TEAMS = [
    'NEON VORTEX',
    'IRON SYNDICATE',
    'PHANTOM CIRCUIT',
    'APEX OVERDRIVE',
    'ZERO-DAY WOLVES',
    'COBALT VALKYRIES',
    'OMEGA PROTOCOL',
    'TITAN GRANDMASTERS'
];

// --- GLOBAL CAMPAIGN STATE ---
let selectedDifficultyKey = 'pro';

let gameState = {
    difficulty: 'pro',
    round: 1,
    maxRounds: 8,
    cash: 25000,
    lives: 3,
    maxLives: 3,
    morale: 100,
    bsCaughtCount: 0,
    matchesWon: 0,
    hqTab: 'roster',
    roster: [
        { id: 'P1', name: 'KAI_ZEN', cls: 'Vanguard', aim: 74, reflex: 72, tiredness: 10, lane: 'TOP', ultCharge: 0 },
        { id: 'P2', name: 'NOVA_X', cls: 'Striker', aim: 80, reflex: 82, tiredness: 12, lane: 'TOP', ultCharge: 0 },
        { id: 'P3', name: 'ECHO_7', cls: 'Sniper', aim: 85, reflex: 76, tiredness: 8, lane: 'BOT', ultCharge: 0 },
        { id: 'P4', name: 'PULSE', cls: 'Tactician', aim: 73, reflex: 79, tiredness: 10, lane: 'BOT', ultCharge: 0 }
    ],
    deck: ['sneak_up', 'overclock_reflex', 'nano_med_surge', 'emp_smoke', 'siege_protocol'],
    shopDeckOffers: [],
    shopIllegalOffers: []
};

// --- LIVE BATTLE ENGINE STATE ---
let battle = null;
let animFrameId = null;
let lastTimestamp = 0;

// --- INITIALIZE DEFAULT ROSTER & DIFFICULTY ---
function createFreshCampaign(diffKey = selectedDifficultyKey) {
    const preset = DIFFICULTIES[diffKey] || DIFFICULTIES.pro;
    gameState = {
        difficulty: diffKey,
        round: 1,
        maxRounds: 8,
        cash: preset.startCash,
        lives: preset.lives,
        maxLives: preset.lives,
        morale: 100,
        bsCaughtCount: 0,
        matchesWon: 0,
        hqTab: 'roster',
        roster: [
            { id: 'P1', name: 'KAI_ZEN', cls: 'Vanguard', aim: 74, reflex: 72, tiredness: 10, lane: 'TOP', ultCharge: 0 },
            { id: 'P2', name: 'NOVA_X', cls: 'Striker', aim: 80, reflex: 82, tiredness: 12, lane: 'TOP', ultCharge: 0 },
            { id: 'P3', name: 'ECHO_7', cls: 'Sniper', aim: 85, reflex: 76, tiredness: 8, lane: 'BOT', ultCharge: 0 },
            { id: 'P4', name: 'PULSE', cls: 'Tactician', aim: 73, reflex: 79, tiredness: 10, lane: 'BOT', ultCharge: 0 }
        ],
        deck: ['sneak_up', 'overclock_reflex', 'nano_med_surge', 'emp_smoke', 'siege_protocol'],
        shopDeckOffers: [],
        shopIllegalOffers: []
    };
}

// --- UTILITY: TOAST & HEADER HUD ---
function showToast(msg, tone = 'cyan') {
    const box = document.getElementById('toast-box');
    const el = document.createElement('div');
    const borderCol = tone === 'rose' ? 'border-rose-500 text-rose-200 bg-rose-950/90'
        : tone === 'emerald' ? 'border-emerald-500 text-emerald-200 bg-emerald-950/90'
        : tone === 'amber' ? 'border-amber-500 text-amber-200 bg-amber-950/90'
        : 'border-cyan-500 text-cyan-200 bg-slate-900/95';
    el.className = `px-3.5 py-2.5 rounded-xl border ${borderCol} text-xs font-semibold shadow-xl backdrop-blur-md transition-all duration-300`;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 300);
    }, 3000);
}

function updateHeaderHUD() {
    document.getElementById('hud-round').textContent = `${gameState.round} / ${gameState.maxRounds}`;
    document.getElementById('hud-cash').textContent = `$${gameState.cash.toLocaleString()}`;
    document.getElementById('hud-morale').textContent = `${gameState.morale}%`;

    const livesEl = document.getElementById('hud-lives');
    livesEl.innerHTML = '';
    for (let i = 0; i < gameState.maxLives; i++) {
        const active = i < gameState.lives;
        livesEl.innerHTML += `<svg class="w-4 h-4 ${active ? 'text-rose-500 fill-rose-500' : 'text-slate-700'}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
    }
}

function logBattle(msg, colorClass = 'text-slate-300') {
    const feed = document.getElementById('battle-log-feed');
    if (!feed) return;
    const isNearBottom = (feed.scrollHeight - feed.scrollTop - feed.clientHeight) < 32;
    const line = document.createElement('div');
    line.className = `${colorClass} leading-snug`;
    const timeStr = battle ? `[${Math.max(0, battle.timeLeft).toFixed(1)}s]` : '[SYS]';
    line.textContent = `${timeStr} ${msg}`;
    feed.appendChild(line);
    while (feed.children.length > 45) feed.removeChild(feed.firstChild);
    if (isNearBottom) {
        feed.scrollTop = feed.scrollHeight;
    }
}

// --- STEALTH BUSH & LINE-OF-SIGHT HELPERS ---
function getContainingBush(unit, bushes) {
    if (!bushes) return null;
    for (const b of bushes) {
        if (unit.x >= b.x && unit.x <= b.x + b.w && unit.y >= b.y && unit.y <= b.y + b.h) {
            return b;
        }
    }
    return null;
}

function updateStealthStates(st) {
    const REVEAL_RADIUS = 0.085;
    const allUnits = [...st.allies, ...st.enemies];

    allUnits.forEach(u => {
        if (u.hp <= 0) {
            u.inBush = null;
            u.stealthed = false;
            return;
        }
        if (u.stealthBreakTimer > 0) {
            u.stealthBreakTimer = Math.max(0, u.stealthBreakTimer - 0.016);
        }
        const bush = getContainingBush(u, st.bushes);
        u.inBush = bush;

        if (!bush || u.stealthBreakTimer > 0) {
            u.stealthed = false;
            return;
        }

        const opponents = u.team === 1 ? st.enemies : st.allies;
        let revealed = false;
        for (const opp of opponents) {
            if (opp.hp <= 0) continue;
            const oppBush = getContainingBush(opp, st.bushes);
            if (oppBush && oppBush.id === bush.id) {
                revealed = true;
                break;
            }
            if (Math.hypot(opp.x - u.x, opp.y - u.y) <= REVEAL_RADIUS) {
                revealed = true;
                break;
            }
        }
        u.stealthed = !revealed;
    });
}

function isUnitVisibleToTeam(unit, observerTeam, st) {
    if (unit.hp <= 0) return false;
    if (unit.team === observerTeam) return true;
    return !unit.stealthed;
}

// --- START A NEW 2-LANE MOBA MATCH ---
function startMatch() {
    document.getElementById('main-menu-view').classList.add('hidden');
    document.getElementById('hq-view').classList.add('hidden');
    document.getElementById('hq-view').classList.remove('flex');
    document.getElementById('battle-view').classList.remove('hidden');

    const mapTemplate = MOBA_MAPS[(gameState.round - 1) % MOBA_MAPS.length];
    const rivalName = RIVAL_TEAMS[(gameState.round - 1) % RIVAL_TEAMS.length];
    const persona = RIVAL_PERSONAS[(gameState.round - 1) % RIVAL_PERSONAS.length];
    const diffPreset = DIFFICULTIES[gameState.difficulty] || DIFFICULTIES.pro;

    document.getElementById('match-opponent-name').textContent = `VS. ${rivalName}`;
    document.getElementById('arena-map-name').textContent = `2-LANE MOBA: ${mapTemplate.name}`;
    document.getElementById('rival-persona-title').textContent = persona.title;
    document.getElementById('rival-persona-desc').textContent = persona.desc;
    document.getElementById('battle-log-feed').innerHTML = '';

    // Build Ally Entities in TOP and BOT lanes
    const allySpawns = [
        { x: 0.10, y: 0.19, lane: 'TOP' },
        { x: 0.14, y: 0.27, lane: 'TOP' },
        { x: 0.10, y: 0.81, lane: 'BOT' },
        { x: 0.14, y: 0.73, lane: 'BOT' }
    ];

    const allies = gameState.roster.map((p, idx) => {
        const cInfo = CLASSES[p.cls];
        const laneChoice = p.lane || allySpawns[idx].lane;
        const spawnY = laneChoice === 'TOP' ? (idx % 2 === 0 ? 0.19 : 0.27) : (idx % 2 === 0 ? 0.81 : 0.73);
        const spawnX = idx % 2 === 0 ? 0.10 : 0.14;
        return {
            idx,
            team: 1,
            id: p.id,
            name: p.name,
            cls: p.cls,
            assignedLane: laneChoice,
            aim: p.aim,
            reflex: p.reflex,
            tiredness: p.tiredness,
            hp: cInfo.baseHp,
            maxHp: cInfo.baseHp,
            shield: 0,
            x: spawnX,
            y: spawnY,
            spawnX,
            spawnY,
            targetX: spawnX,
            targetY: spawnY,
            focusEnemyIdx: null,
            focusTowerId: null,
            cooldown: 0,
            healPulseCd: 4.5,
            speedBoostTimer: 0,
            respawnTimer: 0,
            ultCharge: p.ultCharge || 0,
            aegisShieldTimer: 0,
            inBush: null,
            stealthed: false,
            stealthBreakTimer: 0,
            holdFire: false,
            ambushMode: false,
            apmHistory: Array(36).fill(210),
            pktHistory: Array(36).fill(99.5)
        };
    });

    // Build Rival Entities (1 or 2 Cheaters)
    const enemyClasses = ['Vanguard', 'Striker', 'Sniper', 'Tactician'];
    const cheaterCount = gameState.round >= 4 ? 2 : 1;
    const cheaterIndices = new Set();
    while (cheaterIndices.size < cheaterCount) {
        cheaterIndices.add(Math.floor(Math.random() * 4));
    }

    const roundScale = 1 + (gameState.round - 1) * diffPreset.enemyScaleStep;
    const enemies = enemyClasses.map((clsName, idx) => {
        const cInfo = CLASSES[clsName];
        const isCheater = cheaterIndices.has(idx);
        const cheatObj = isCheater ? CHEAT_TYPES[Math.floor(Math.random() * CHEAT_TYPES.length)] : null;
        const assignedLane = idx < 2 ? 'TOP' : 'BOT';
        const spawnY = assignedLane === 'TOP' ? (idx % 2 === 0 ? 0.19 : 0.27) : (idx % 2 === 0 ? 0.81 : 0.73);
        const spawnX = idx % 2 === 0 ? 0.90 : 0.86;
        return {
            idx,
            team: -1,
            id: `E${idx + 1}`,
            name: `RIVAL_0${idx + 1}`,
            cls: clsName,
            assignedLane,
            aim: Math.min(98, Math.round((72 + gameState.round * 2.2) * (isCheater && cheatObj.id === 'aimbot' ? 1.25 : 1))),
            reflex: Math.min(98, Math.round(73 + gameState.round * 2)),
            hp: Math.round(cInfo.baseHp * roundScale),
            maxHp: Math.round(cInfo.baseHp * roundScale),
            shield: 0,
            x: spawnX,
            y: spawnY,
            spawnX,
            spawnY,
            targetX: spawnX,
            targetY: spawnY,
            cooldown: 0,
            healPulseCd: 5.0,
            speedBoostTimer: 0,
            respawnTimer: 0,
            isCheater,
            cheatType: cheatObj ? cheatObj.id : null,
            cheatName: cheatObj ? cheatObj.name : 'Clean Firmware',
            reported: false,
            inBush: null,
            stealthed: false,
            stealthBreakTimer: 0,
            holdFire: false,
            ambushMode: false,
            medRunActive: false,
            apmHistory: Array(36).fill(215),
            pktHistory: Array(36).fill(99.6)
        };
    });

    // Shuffle strategy deck & draw 3
    const shuffledDeck = [...gameState.deck].sort(() => Math.random() - 0.5);
    const hand = shuffledDeck.slice(0, 3);
    const drawPile = shuffledDeck.slice(3);

    battle = {
        timeLeft: 90.0,
        paused: false,
        manualPaused: false,
        scoreAlly: 0,
        scoreEnemy: 0,
        suspicion: 0,
        stance: 'ATTACK',
        stanceCd: 0,
        moveCmdCd: 0,
        lockCmdCd: 0,
        selectedAllyIdx: -1,
        inspectedEnemyIdx: 0,
        timeoutCharges: 2,
        cardRegenTimer: 0,
        cardRegenDuration: 5.5,
        minionSpawnTimer: 3.0,
        minionWaveCount: 0,
        minions: [],
        boss: {
            active: false,
            spawnedOnce: false,
            x: 0.50,
            y: 0.50,
            hp: 1650 + gameState.round * 140,
            maxHp: 1650 + gameState.round * 140,
            cooldown: 1.5,
            buffAllyTimer: 0,
            buffEnemyTimer: 0
        },
        counterAudit: {
            active: false,
            timer: 3.0,
            clicks: 0,
            required: 6,
            triggeredThisMatch: false
        },
        hand,
        drawPile,
        allies,
        enemies,
        persona,
        mapName: mapTemplate.name,
        bgTint: mapTemplate.bgTint,
        gridColor: mapTemplate.gridColor,
        jungleBlocks: mapTemplate.jungleBlocks.map(b => ({ ...b })),
        bridges: [...mapTemplate.bridges],
        bushes: (mapTemplate.bushes || []).map(b => ({ ...b })),
        covers: mapTemplate.covers.map(c => ({ ...c })),
        towers: mapTemplate.towers.map(t => ({ ...t })),
        cores: [
            { id: 'CORE_ALLY', team: 1, x: 0.065, y: 0.50, hp: 1600, maxHp: 1600 },
            { id: 'CORE_RIVAL', team: -1, x: 0.935, y: 0.50, hp: 1600, maxHp: 1600 }
        ],
        speedPads: mapTemplate.speedPads.map(s => ({ ...s, cd: 0 })),
        medStations: mapTemplate.medStations.map(m => ({ ...m, cd: 0 })),
        projectiles: [],
        particles: [],
        floatingTexts: [],
        buffs: { overclock: 0, empSmoke: 0, siegeBreaker: 0, critBoost: 0, towerSpoof: 0, hiveMindSync: 0 }
    };

    // Spawn initial minion wave right away
    spawnMinionWave();

    updateHeaderHUD();
    renderAllyRoster();
    renderEnemyRoster();
    renderStrategyHand();
    updateStanceButtons();
    updateSelectionUI();

    document.getElementById('timeout-overlay').classList.add('hidden');
    document.getElementById('pause-overlay').classList.add('hidden');
    document.getElementById('counter-audit-overlay').classList.add('hidden');
    document.getElementById('timeout-charges').textContent = `${battle.timeoutCharges} LEFT`;

    logBattle(`2-Lane MOBA started on ${mapTemplate.name} vs ${rivalName}.`, 'text-cyan-300');
    logBattle(`Stealth Bushes active in Top/Bot lanes & mid bridges (+35% Ambush Strike).`, 'text-emerald-300');

    if (animFrameId) cancelAnimationFrame(animFrameId);
    lastTimestamp = performance.now();
    animFrameId = requestAnimationFrame(battleLoop);
}

// --- SPAWN 2-LANE CYBER-MINIONS ---
function spawnMinionWave() {
    if (!battle) return;
    battle.minionWaveCount++;
    AudioEngine.minionWave();
    const lanes = [
        { name: 'TOP', y: 0.23 },
        { name: 'BOT', y: 0.77 }
    ];
    lanes.forEach(ln => {
        for (let i = 0; i < 2; i++) {
            battle.minions.push({
                team: 1,
                lane: ln.name,
                x: 0.12 - i * 0.025,
                y: ln.y + (i === 0 ? -0.025 : 0.025),
                hp: 115,
                maxHp: 115,
                dmg: 14,
                cooldown: 0.4,
                hijacked: false
            });
            battle.minions.push({
                team: -1,
                lane: ln.name,
                x: 0.88 + i * 0.025,
                y: ln.y + (i === 0 ? -0.025 : 0.025),
                hp: 115,
                maxHp: 115,
                dmg: 14,
                cooldown: 0.4,
                hijacked: false
            });
        }
    });
}

// --- TRIGGER CLASS ULTIMATE ABILITY ([F] OR ROSTER BUTTON) ---
function triggerUnitUltimate(allyIdx) {
    if (!battle || battle.paused || battle.counterAudit.active) return;
    const u = battle.allies[allyIdx];
    if (!u || u.hp <= 0 || u.ultCharge < 100) {
        showToast('Ultimate charge not at 100% yet!', 'amber');
        return;
    }

    u.ultCharge = 0;
    u.holdFire = false;
    AudioEngine.ultimate();
    spawnParticleBurst(u.x, u.y, CLASSES[u.cls].color, 22);

    if (u.cls === 'Vanguard') {
        u.aegisShieldTimer = 6.0;
        u.shield = (u.shield || 0) + 180;
        spawnFloatingText(u.x, u.y - 0.04, 'AEGIS FIREWALL!', '#38bdf8');
        logBattle(`[ULTIMATE] ${u.name} activated Aegis Firewall (75% DR + 180 Shield for 6s)!`, 'text-cyan-300');
    } else if (u.cls === 'Striker') {
        const livingEnemies = battle.enemies.filter(e => e.hp > 0);
        let target = livingEnemies[0] || null;
        let bestDist = 999;
        livingEnemies.forEach(e => {
            const d = Math.hypot(e.x - u.x, e.y - u.y);
            if (d < bestDist) { bestDist = d; target = e; }
        });
        if (target) {
            u.x = Math.max(0.08, Math.min(0.92, target.x - 0.04));
            u.y = target.y;
            u.targetX = u.x;
            u.targetY = u.y;
            target.hp = Math.max(0, target.hp - 175);
            spawnParticleBurst(target.x, target.y, '#34d399', 20);
            spawnFloatingText(target.x, target.y - 0.04, '-175 PHASE DASH!', '#34d399');
            if (target.hp <= 0) handleUnitElimination(target, u);
        } else {
            u.speedBoostTimer = 5.0;
        }
        logBattle(`[ULTIMATE] ${u.name} executed Phase Dash strike!`, 'text-emerald-300');
    } else if (u.cls === 'Sniper') {
        let bestTarget = null;
        let lowestHp = 99999;
        battle.enemies.forEach(e => {
            if (e.hp > 0 && e.hp < lowestHp) { lowestHp = e.hp; bestTarget = e; }
        });
        if (bestTarget) {
            battle.projectiles.push({
                x1: u.x, y1: u.y, x2: bestTarget.x, y2: bestTarget.y,
                color: '#f472b6', life: 0.35, maxLife: 0.35, width: 4.5
            });
            bestTarget.hp = Math.max(0, bestTarget.hp - 210);
            spawnParticleBurst(bestTarget.x, bestTarget.y, '#f472b6', 24);
            spawnFloatingText(bestTarget.x, bestTarget.y - 0.04, '-210 RAILGUN!', '#f472b6');
            if (bestTarget.hp <= 0) handleUnitElimination(bestTarget, u);
        }
        logBattle(`[ULTIMATE] ${u.name} fired Railgun Piercer across the rift!`, 'text-pink-400');
    } else if (u.cls === 'Tactician') {
        battle.allies.forEach(a => {
            if (a.hp > 0) {
                a.hp = Math.min(a.maxHp, a.hp + 140);
                a.speedBoostTimer = 5.0;
                spawnFloatingText(a.x, a.y - 0.03, '+140 NANO-ULT', '#fbbf24');
            }
        });
        logBattle(`[ULTIMATE] ${u.name} triggered Nano-Overdrive (+140 HP & Speed to all allies)!`, 'text-amber-300');
    }

    renderAllyRoster();
}

// --- COUNTER-AUDIT DEFENSE QTE ---
function triggerCounterAuditQTE() {
    if (!battle || battle.counterAudit.active) return;
    battle.counterAudit.active = true;
    battle.counterAudit.timer = 3.0;
    battle.counterAudit.clicks = 0;
    battle.counterAudit.triggeredThisMatch = true;
    AudioEngine.buzzer();
    document.getElementById('counter-audit-overlay').classList.remove('hidden');
    updateCounterAuditUI();
}

function updateCounterAuditUI() {
    if (!battle) return;
    const ca = battle.counterAudit;
    const pct = Math.max(0, (ca.timer / 3.0) * 100);
    document.getElementById('counter-audit-timer-bar').style.width = `${pct}%`;
    document.getElementById('counter-audit-progress').textContent = `LOGS WIPED: ${ca.clicks} / ${ca.required} (${Math.max(0, ca.timer).toFixed(1)}s)`;
}

function handleWipeLogClick() {
    if (!battle || !battle.counterAudit.active) return;
    AudioEngine.click();
    battle.counterAudit.clicks++;
    updateCounterAuditUI();
    if (battle.counterAudit.clicks >= battle.counterAudit.required) {
        battle.counterAudit.active = false;
        battle.suspicion = 52;
        document.getElementById('counter-audit-overlay').classList.add('hidden');
        showToast('LOGS WIPED! Rival referee audit evaded (Heat dropped to 52%).', 'emerald');
        logBattle('[ANTI-AUDIT] Telemetry logs scrubbed! Rival challenge failed.', 'text-emerald-400');
    }
}

function handleEmergencyScramble() {
    if (!battle || !battle.counterAudit.active) return;
    if (gameState.cash < 5000 || battle.timeoutCharges <= 0) {
        showToast('Requires $5,000 Funds and 1 Tactical Timeout charge!', 'rose');
        return;
    }
    gameState.cash -= 5000;
    battle.timeoutCharges--;
    document.getElementById('timeout-charges').textContent = `${battle.timeoutCharges} LEFT`;
    updateHeaderHUD();
    battle.counterAudit.active = false;
    battle.suspicion = 35;
    document.getElementById('counter-audit-overlay').classList.add('hidden');
    showToast('Emergency Telemetry Scramble deployed (-$5,000, -1 Timeout).', 'amber');
    logBattle('[ANTI-AUDIT] Emergency scramble masked packet history.', 'text-amber-300');
}

// --- MAIN SIMULATION LOOP ---
function battleLoop(timestamp) {
    if (!battle) return;
    const rawDt = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;
    const dt = Math.min(rawDt, 0.05);

    if (battle.counterAudit.active) {
        battle.counterAudit.timer -= dt;
        updateCounterAuditUI();
        if (battle.counterAudit.timer <= 0) {
            battle.counterAudit.active = false;
            document.getElementById('counter-audit-overlay').classList.add('hidden');
            AudioEngine.buzzer();
            gameState.lives = Math.max(0, gameState.lives - 1);
            gameState.cash = Math.max(0, gameState.cash - 5000);
            updateHeaderHUD();
            showToast('CAUGHT BY RIVAL AUDIT! Lost 1 Integrity Heart & $5,000.', 'rose');
            endMatch(false, 'Your black-market telemetry spiked to 100% and you failed to scrub logs before the rival coach buzzed the referee!');
            return;
        }
        renderArenaCanvas();
        animFrameId = requestAnimationFrame(battleLoop);
        return;
    }

    if (!battle.paused && !battle.manualPaused) {
        updateBattleSimulation(dt);
    }

    renderArenaCanvas();
    renderTelemetryWaveforms();

    if (battle && battle.timeLeft > 0 && battle.cores[0].hp > 0 && battle.cores[1].hp > 0) {
        animFrameId = requestAnimationFrame(battleLoop);
    }
}

function updateBattleSimulation(dt) {
    battle.timeLeft -= dt;

    // 1. Spawn Overlord Daemon Boss at 45.0s mark
    if (!battle.boss.spawnedOnce && battle.timeLeft <= 45.0) {
        battle.boss.active = true;
        battle.boss.spawnedOnce = true;
        AudioEngine.towerDestroy();
        showToast('NEUTRAL BOSS SPAWNED: OVERLORD DAEMON IN CENTER JUNGLE!', 'amber');
        logBattle('[OBJECTIVE] OVERLORD DAEMON spawned at center rift! Slay it for +120 Pts & Squad Buff.', 'text-amber-300');
    }

    // 2. Minion Waves every 14 seconds
    battle.minionSpawnTimer -= dt;
    if (battle.minionSpawnTimer <= 0) {
        battle.minionSpawnTimer = 14.0;
        spawnMinionWave();
    }

    // 3. Cooldowns & Buff timers
    if (battle.stanceCd > 0) battle.stanceCd = Math.max(0, battle.stanceCd - dt);
    if (battle.moveCmdCd > 0) battle.moveCmdCd = Math.max(0, battle.moveCmdCd - dt);
    if (battle.lockCmdCd > 0) battle.lockCmdCd = Math.max(0, battle.lockCmdCd - dt);

    Object.keys(battle.buffs).forEach(k => {
        if (battle.buffs[k] > 0) battle.buffs[k] = Math.max(0, battle.buffs[k] - dt);
    });
    if (battle.boss.buffAllyTimer > 0) battle.boss.buffAllyTimer = Math.max(0, battle.boss.buffAllyTimer - dt);
    if (battle.boss.buffEnemyTimer > 0) battle.boss.buffEnemyTimer = Math.max(0, battle.boss.buffEnemyTimer - dt);

    // Passive suspicion decay (-0.9%/s)
    if (battle.suspicion > 0) {
        battle.suspicion = Math.max(0, battle.suspicion - 0.9 * dt);
    }

    // Strategy Card Regeneration
    if (battle.hand.length < 3) {
        battle.cardRegenTimer += dt;
        if (battle.cardRegenTimer >= battle.cardRegenDuration) {
            battle.cardRegenTimer = 0;
            drawNextCard();
        }
    } else {
        battle.cardRegenTimer = 0;
    }

    // Update Stealth Bush Line-of-Sight states before AI & combat
    updateStealthStates(battle);

    // 4. Update Allies & Enemies (Respawns, Movement, Steering, Ambush, AI Med-Runs)
    updateUnitList(battle.allies, battle.enemies, dt, true);
    updateUnitList(battle.enemies, battle.allies, dt, false);

    // 5. Update Cyber-Minions
    updateMinions(dt);

    // 6. Update Siege Towers & Nexus Cores (Respects TOWER_SPOOF.DLL)
    updateTowersAndCores(dt);

    // 7. Update Overlord Daemon Boss
    updateBoss(dt);

    // 8. Speed Pads & Nano-Med Stations
    updateMapInteractables(dt);

    // 9. Update Projectiles, Particles & Floating Texts
    battle.projectiles.forEach(p => p.life -= dt);
    battle.projectiles = battle.projectiles.filter(p => p.life > 0);

    battle.particles.forEach(pt => {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
    });
    battle.particles = battle.particles.filter(pt => pt.life > 0);

    battle.floatingTexts.forEach(ft => {
        ft.y -= 0.025 * dt;
        ft.life -= dt;
    });
    battle.floatingTexts = battle.floatingTexts.filter(ft => ft.life > 0);

    // 10. Check Core Destruction or Clock End
    if (battle.cores[1].hp <= 0) {
        battle.scoreAlly += 300;
        endMatch(true, 'RIVAL NEXUS CORE DESTROYED! Decisive knockout victory.');
        return;
    }
    if (battle.cores[0].hp <= 0) {
        battle.scoreEnemy += 300;
        endMatch(false, 'YOUR NEXUS CORE WAS DESTROYED! Rival squad breached your base.');
        return;
    }
    if (battle.timeLeft <= 0) {
        battle.timeLeft = 0;
        const playerWon = battle.scoreAlly >= battle.scoreEnemy;
        endMatch(playerWon, playerWon
            ? `Match clock expired! Your squad led ${Math.round(battle.scoreAlly)} to ${Math.round(battle.scoreEnemy)}.`
            : `Match clock expired! Rival squad led ${Math.round(battle.scoreEnemy)} to ${Math.round(battle.scoreAlly)}.`);
        return;
    }

    // 11. Update DOM HUD & Active Buff Pills
    updateMatchDOM();
}

// --- STEERING & LANE NAVIGATION AROUND JUNGLE WALLS ---
function steerAroundJungle(unit, destX, destY) {
    let targetX = destX;
    let targetY = destY;
    const inJungleBand = unit.y > 0.38 && unit.y < 0.62;
    const destInTop = destY <= 0.38;
    const destInBot = destY >= 0.62;

    if ((unit.y <= 0.38 && destInBot) || (unit.y >= 0.62 && destInTop) || inJungleBand) {
        let bestBridgeX = battle.bridges[0];
        let bestCost = 999;
        battle.bridges.forEach(bx => {
            const cost = Math.abs(unit.x - bx) + Math.abs(destX - bx);
            if (cost < bestCost) {
                bestCost = cost;
                bestBridgeX = bx;
            }
        });
        if (Math.abs(unit.x - bestBridgeX) > 0.035 && ((unit.y <= 0.38 && destInBot) || (unit.y >= 0.62 && destInTop))) {
            targetX = bestBridgeX;
            targetY = 0.50;
        }
    }
    return { tx: targetX, ty: targetY };
}

function resolveObstacleCollisions(unit) {
    const r = 0.022;
    unit.x = Math.max(0.05, Math.min(0.95, unit.x));
    unit.y = Math.max(0.09, Math.min(0.91, unit.y));

    const obstacles = [...battle.jungleBlocks, ...battle.covers];
    obstacles.forEach(obs => {
        const closestX = Math.max(obs.x, Math.min(unit.x, obs.x + obs.w));
        const closestY = Math.max(obs.y, Math.min(unit.y, obs.y + obs.h));
        const dx = unit.x - closestX;
        const dy = unit.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
            const dist = Math.sqrt(distSq) || 0.001;
            const overlap = r - dist;
            unit.x += (dx / dist) * overlap;
            unit.y += (dy / dist) * overlap;
        }
    });
}

function updateUnitList(units, opponents, dt, isAlly) {
    units.forEach(u => {
        // Handle Respawn Timer (8.0s MOBA respawn)
        if (u.hp <= 0) {
            if (u.respawnTimer > 0) {
                u.respawnTimer -= dt;
                if (u.respawnTimer <= 0) {
                    u.hp = u.maxHp;
                    u.shield = 0;
                    u.x = u.spawnX;
                    u.y = u.spawnY;
                    u.targetX = u.spawnX;
                    u.targetY = u.spawnY;
                    u.focusEnemyIdx = null;
                    u.focusTowerId = null;
                    u.holdFire = false;
                    u.ambushMode = false;
                    u.medRunActive = false;
                    spawnParticleBurst(u.x, u.y, isAlly ? '#38bdf8' : '#f43f5e', 16);
                    spawnFloatingText(u.x, u.y - 0.03, 'RESPAWNED!', isAlly ? '#38bdf8' : '#fb7185');
                    logBattle(`${u.name} respawned at base nexus.`, isAlly ? 'text-cyan-300' : 'text-slate-400');
                }
            }
            return;
        }

        if (u.speedBoostTimer > 0) u.speedBoostTimer = Math.max(0, u.speedBoostTimer - dt);
        if (u.aegisShieldTimer > 0) u.aegisShieldTimer = Math.max(0, u.aegisShieldTimer - dt);

        // Passive Ultimate Charge Gain (+5%/s)
        if (isAlly && u.ultCharge < 100) {
            u.ultCharge = Math.min(100, u.ultCharge + 5.0 * dt);
        }

        // Tactician Aura Heal
        if (u.cls === 'Tactician') {
            u.healPulseCd -= dt;
            if (u.healPulseCd <= 0) {
                u.healPulseCd = 4.5;
                units.forEach(ally => {
                    if (ally.hp > 0 && ally.hp < ally.maxHp && Math.hypot(ally.x - u.x, ally.y - u.y) < 0.24) {
                        ally.hp = Math.min(ally.maxHp, ally.hp + 48);
                        spawnFloatingText(ally.x, ally.y - 0.025, '+48', '#34d399');
                    }
                });
            }
        }

        const cInfo = CLASSES[u.cls];
        let destX = u.targetX;
        let destY = u.targetY;

        if (isAlly) {
            // SNEAK UP Bush Ambush hold-fire state
            if (u.ambushMode && u.holdFire) {
                if (u.inBush) {
                    const closeOpp = opponents.find(o => o.hp > 0 && Math.hypot(o.x - u.x, o.y - u.y) <= cInfo.range * 0.85);
                    if (closeOpp) {
                        u.holdFire = false;
                        u.ambushMode = false;
                        logBattle(`[AMBUSH] ${u.name} sprung an Ambush Strike from ${u.inBush.lane} bush!`, 'text-emerald-400');
                    }
                }
            }

            if (battle.stance === 'RETREAT') {
                destX = u.spawnX;
                destY = u.spawnY;
                u.holdFire = false;
            } else if (battle.stance === 'HOLD') {
                // Hold current position
            } else if (u.focusEnemyIdx !== null && opponents[u.focusEnemyIdx] && opponents[u.focusEnemyIdx].hp > 0 && isUnitVisibleToTeam(opponents[u.focusEnemyIdx], 1, battle)) {
                const locked = opponents[u.focusEnemyIdx];
                const d = Math.hypot(locked.x - u.x, locked.y - u.y);
                if (d > cInfo.range * 0.85) {
                    destX = locked.x;
                    destY = locked.y;
                }
            } else if (u.focusTowerId !== null) {
                const tw = battle.towers.find(t => t.id === u.focusTowerId && t.hp > 0);
                if (tw) {
                    const d = Math.hypot(tw.x - u.x, tw.y - u.y);
                    if (d > cInfo.range * 0.85) {
                        destX = tw.x;
                        destY = tw.y;
                    }
                } else {
                    u.focusTowerId = null;
                }
            } else if (Math.hypot(u.targetX - u.x, u.targetY - u.y) < 0.025 && !u.ambushMode) {
                const laneY = u.assignedLane === 'TOP' ? 0.23 : 0.77;
                if (battle.boss.active && battle.boss.hp > 0 && battle.stance === 'ATTACK' && u.idx === 1) {
                    destX = 0.44;
                    destY = 0.50;
                } else if (battle.stance === 'PUSH' || battle.stance === 'ATTACK') {
                    const enemyLaneTower = battle.towers.find(t => t.team === -1 && t.lane === u.assignedLane && t.hp > 0);
                    if (enemyLaneTower) {
                        destX = enemyLaneTower.x - cInfo.range * 0.78;
                        destY = laneY + (u.idx % 2 === 0 ? -0.04 : 0.04);
                    } else {
                        destX = 0.84;
                        destY = 0.50 + (u.assignedLane === 'TOP' ? -0.07 : 0.07);
                    }
                }
            }
        } else {
            // --- UPGRADED RIVAL AI TACTICS ---
            const persona = battle.persona;
            const hpRatio = u.hp / u.maxHp;

            // 1. AI Med-Runs: Injured enemy units (< 40% HP) disengage & sprint to nearest active Nano-Med Station
            if (hpRatio < 0.40) {
                const activeMeds = battle.medStations.filter(m => m.cd <= 0);
                if (activeMeds.length > 0) {
                    let bestMed = activeMeds[0];
                    let bestDist = 999;
                    activeMeds.forEach(m => {
                        const d = Math.hypot(m.x - u.x, m.y - u.y);
                        if (d < bestDist) { bestDist = d; bestMed = m; }
                    });
                    u.medRunActive = true;
                    u.holdFire = false;
                    u.ambushMode = false;
                    destX = bestMed.x;
                    destY = bestMed.y;
                } else {
                    u.medRunActive = false;
                    destX = u.spawnX;
                    destY = u.spawnY;
                }
            } else {
                u.medRunActive = false;
                const laneY = u.assignedLane === 'TOP' ? 0.23 : 0.77;

                // 2. AI Bush Ambushes: Rival skirmishers (Striker) duck into lane bushes to drop off radar
                const laneBush = battle.bushes.find(b => b.lane === u.assignedLane && b.x > 0.50);
                if (u.cls === 'Striker' && laneBush && hpRatio > 0.65) {
                    const bushCx = laneBush.x + laneBush.w / 2;
                    const bushCy = laneBush.y + laneBush.h / 2;
                    const visibleAlliesNear = opponents.filter(o => o.hp > 0 && isUnitVisibleToTeam(o, -1, battle) && Math.hypot(o.x - bushCx, o.y - bushCy) <= 0.16);
                    const minionsNear = battle.minions.filter(m => m.team === 1 && m.hp > 0 && Math.hypot(m.x - bushCx, m.y - bushCy) <= 0.14);

                    if (visibleAlliesNear.length === 0 && minionsNear.length === 0) {
                        destX = bushCx;
                        destY = bushCy;
                        u.ambushMode = true;
                        u.holdFire = true;
                    } else {
                        // Spring ambush when allies or Cyber-Minions approach!
                        u.ambushMode = false;
                        u.holdFire = false;
                        const target = visibleAlliesNear[0] || minionsNear[0];
                        destX = target.x;
                        destY = target.y;
                    }
                } else if (battle.boss.active && battle.boss.hp > 0 && u.idx === 1) {
                    destX = 0.56;
                    destY = 0.50;
                } else {
                    const visibleAllies = opponents.filter(o => o.hp > 0 && isUnitVisibleToTeam(o, -1, battle));
                    const nearAlly = visibleAllies.find(o => Math.hypot(o.x - u.x, o.y - u.y) < persona.aggroRange);
                    if (nearAlly && Math.random() > persona.towerFocusBias * 0.4) {
                        destX = nearAlly.x + 0.08;
                        destY = nearAlly.y;
                    } else {
                        const allyLaneTower = battle.towers.find(t => t.team === 1 && t.lane === u.assignedLane && t.hp > 0);
                        if (allyLaneTower) {
                            destX = allyLaneTower.x + cInfo.range * 0.78;
                            destY = laneY + (u.idx % 2 === 0 ? -0.04 : 0.04);
                        } else {
                            destX = 0.16;
                            destY = 0.50 + (u.assignedLane === 'TOP' ? -0.07 : 0.07);
                        }
                    }
                }
            }
        }

        // Steer around jungle walls & move
        const steered = steerAroundJungle(u, destX, destY);
        const dx = steered.tx - u.x;
        const dy = steered.ty - u.y;
        const dist = Math.hypot(dx, dy);

        let moveSpeed = (u.cls === 'Striker' ? 0.118 : u.cls === 'Vanguard' ? 0.082 : 0.094);
        if (u.speedBoostTimer > 0) moveSpeed *= 1.45;
        if (u.medRunActive) moveSpeed *= 1.25;
        if (isAlly && battle.buffs.overclock > 0) moveSpeed *= 1.30;
        if (isAlly && battle.boss.buffAllyTimer > 0) moveSpeed *= 1.20;
        if (!isAlly && battle.boss.buffEnemyTimer > 0) moveSpeed *= 1.20;

        if (dist > 0.012) {
            u.x += (dx / dist) * moveSpeed * dt;
            u.y += (dy / dist) * moveSpeed * dt;
        }
        resolveObstacleCollisions(u);

        // Combat Firing Logic (Skip if holding fire in a bush ambush or sprinting on AI Med-Run)
        if (u.holdFire || u.medRunActive) return;

        // HIVE_MIND_SYNC.BIN zeroes attack delay for allies
        if (isAlly && battle.buffs.hiveMindSync > 0) {
            u.cooldown = 0;
        } else {
            u.cooldown -= dt;
        }

        if (u.cooldown <= 0) {
            const targetObj = findBestTargetForUnit(u, opponents, isAlly);
            if (targetObj) {
                fireAtTarget(u, targetObj, isAlly);
                const fireRateBonus = (isAlly && battle.buffs.overclock > 0) ? 1.30 : 1.0;
                const hiveCooldown = (isAlly && battle.buffs.hiveMindSync > 0) ? 0.22 : (1.12 / fireRateBonus);
                u.cooldown = hiveCooldown;
            }
        }
    });
}

function findBestTargetForUnit(u, opponents, isAlly) {
    const range = CLASSES[u.cls].range;
    const observerTeam = isAlly ? 1 : -1;

    // 0. HIVE_MIND_SYNC.BIN: Force all 4 allies to synchronize fire on the exact same priority target
    if (isAlly && battle.buffs.hiveMindSync > 0) {
        let syncTarget = null;
        if (battle.selectedAllyIdx !== -1 && battle.allies[battle.selectedAllyIdx]) {
            const leader = battle.allies[battle.selectedAllyIdx];
            if (leader.focusEnemyIdx !== null && opponents[leader.focusEnemyIdx] && opponents[leader.focusEnemyIdx].hp > 0) {
                syncTarget = { type: 'unit', entity: opponents[leader.focusEnemyIdx] };
            } else if (leader.focusTowerId !== null) {
                const tw = battle.towers.find(t => t.id === leader.focusTowerId && t.hp > 0);
                if (tw) syncTarget = { type: 'tower', entity: tw };
            }
        }
        if (!syncTarget) {
            const visibleOpps = opponents.filter(o => o.hp > 0 && isUnitVisibleToTeam(o, 1, battle));
            if (visibleOpps.length > 0) {
                visibleOpps.sort((a, b) => a.hp - b.hp);
                syncTarget = { type: 'unit', entity: visibleOpps[0] };
            } else {
                const enemyTowers = battle.towers.filter(t => t.team === -1 && t.hp > 0);
                if (enemyTowers.length > 0) syncTarget = { type: 'tower', entity: enemyTowers[0] };
            }
        }
        if (syncTarget) return syncTarget;
    }

    // 1. Explicit Focus Enemy (if visible)
    if (isAlly && u.focusEnemyIdx !== null && opponents[u.focusEnemyIdx] && opponents[u.focusEnemyIdx].hp > 0) {
        const locked = opponents[u.focusEnemyIdx];
        if (isUnitVisibleToTeam(locked, observerTeam, battle) && Math.hypot(locked.x - u.x, locked.y - u.y) <= range * 1.15) {
            return { type: 'unit', entity: locked };
        }
    }

    // 2. Explicit Focus Tower
    if (isAlly && u.focusTowerId !== null) {
        const tw = battle.towers.find(t => t.id === u.focusTowerId && t.hp > 0);
        if (tw && Math.hypot(tw.x - u.x, tw.y - u.y) <= range * 1.15) {
            return { type: 'tower', entity: tw };
        }
    }

    // 3. Nearest VISIBLE Rival Player in Range (Stealthed units in bushes cannot be auto-targeted!)
    let bestUnit = null;
    let bestUnitDist = range;
    opponents.forEach(opp => {
        if (opp.hp > 0 && isUnitVisibleToTeam(opp, observerTeam, battle)) {
            const d = Math.hypot(opp.x - u.x, opp.y - u.y);
            if (d <= bestUnitDist) {
                bestUnitDist = d;
                bestUnit = opp;
            }
        }
    });
    if (bestUnit) return { type: 'unit', entity: bestUnit };

    // 4. Nearest Enemy Cyber-Minion in Range
    let bestMinion = null;
    let bestMinionDist = range;
    battle.minions.forEach(m => {
        if (m.hp > 0 && m.team !== u.team) {
            const d = Math.hypot(m.x - u.x, m.y - u.y);
            if (d <= bestMinionDist) {
                bestMinionDist = d;
                bestMinion = m;
            }
        }
    });
    if (bestMinion) return { type: 'minion', entity: bestMinion };

    // 5. Overlord Daemon Boss in Range
    if (battle.boss.active && battle.boss.hp > 0) {
        if (Math.hypot(battle.boss.x - u.x, battle.boss.y - u.y) <= range * 1.1) {
            return { type: 'boss', entity: battle.boss };
        }
    }

    // 6. Enemy Siege Tower in Range
    let bestTower = null;
    let bestTowerDist = range * 1.05;
    battle.towers.forEach(tw => {
        if (tw.hp > 0 && tw.team !== u.team) {
            const d = Math.hypot(tw.x - u.x, tw.y - u.y);
            if (d <= bestTowerDist) {
                bestTowerDist = d;
                bestTower = tw;
            }
        }
    });
    if (bestTower) return { type: 'tower', entity: bestTower };

    // 7. Enemy Nexus Core in Range
    const enemyCore = battle.cores.find(c => c.team !== u.team && c.hp > 0);
    if (enemyCore && Math.hypot(enemyCore.x - u.x, enemyCore.y - u.y) <= range * 1.15) {
        return { type: 'core', entity: enemyCore };
    }

    return null;
}

function fireAtTarget(attacker, targetObj, isAlly) {
    const cInfo = CLASSES[attacker.cls];
    const target = targetObj.entity;

    // Opening fire breaks bush stealth and grants a guaranteed Ambush Strike (+35% Crit/Burst Damage)!
    const wasStealthed = Boolean(attacker.stealthed);
    if (attacker.inBush || attacker.stealthed) {
        attacker.stealthed = false;
        attacker.stealthBreakTimer = 2.5;
        attacker.holdFire = false;
        attacker.ambushMode = false;
    }

    let hitChance = (attacker.aim / 100) * 0.88;
    if (!isAlly && battle.buffs.empSmoke > 0) hitChance *= 0.60;
    if (!isAlly && attacker.isCheater && attacker.cheatType === 'aimbot') hitChance = 0.99;
    if (targetObj.type !== 'unit') hitChance = Math.max(hitChance, 0.94);
    if (wasStealthed) hitChance = 1.0;

    const projColor = wasStealthed ? '#a855f7' : (isAlly ? '#38bdf8' : '#fb7185');
    battle.projectiles.push({
        x1: attacker.x,
        y1: attacker.y,
        x2: target.x + (Math.random() - 0.5) * 0.015,
        y2: target.y + (Math.random() - 0.5) * 0.015,
        color: projColor,
        life: 0.14,
        maxLife: 0.14,
        width: wasStealthed ? 3.4 : 2.1
    });

    if (isAlly) AudioEngine.laser();

    if (Math.random() <= hitChance) {
        let dmg = cInfo.baseDmg * (0.9 + Math.random() * 0.25);
        if (isAlly) {
            const moraleMult = 0.85 + (gameState.morale / 100) * 0.3;
            const fatigueMult = 1 - (attacker.tiredness / 260);
            dmg *= moraleMult * fatigueMult;
            if (battle.boss.buffAllyTimer > 0) dmg *= 1.25;
            if (battle.buffs.critBoost > 0 && Math.random() < 0.25) dmg *= 1.5;
            if ((targetObj.type === 'tower' || targetObj.type === 'core') && battle.buffs.siegeBreaker > 0) {
                dmg *= 1.50;
            }
            attacker.ultCharge = Math.min(100, attacker.ultCharge + 7);
        } else {
            if (battle.boss.buffEnemyTimer > 0) dmg *= 1.25;
            if (attacker.isCheater && attacker.cheatType === 'dmgmod') dmg *= 1.48;
        }

        // Guaranteed Ambush Strike (+35% Crit/Burst Damage) on first shot out of stealth
        if (wasStealthed) {
            dmg *= 1.35;
            spawnParticleBurst(target.x, target.y, '#a855f7', 12);
            spawnFloatingText(target.x, target.y - 0.04, `AMBUSH -${Math.round(dmg)}!`, '#c084fc');
        }

        dmg = Math.round(dmg);

        if (targetObj.type === 'unit') {
            if (target.team === 1 && target.aegisShieldTimer > 0) {
                dmg = Math.max(4, Math.round(dmg * 0.25));
            }
            if (target.shield && target.shield > 0) {
                const absorbed = Math.min(target.shield, dmg);
                target.shield -= absorbed;
                dmg -= absorbed;
            }
            target.hp = Math.max(0, target.hp - dmg);
            if (!wasStealthed) {
                spawnFloatingText(target.x, target.y - 0.025, `-${dmg}`, isAlly ? '#7dd3fc' : '#fda4af');
            }
            if (target.hp <= 0) handleUnitElimination(target, attacker);
        } else if (targetObj.type === 'minion') {
            target.hp = Math.max(0, target.hp - dmg);
            if (target.hp <= 0) {
                if (isAlly) battle.scoreAlly += 8;
                else battle.scoreEnemy += 8;
            }
        } else if (targetObj.type === 'tower') {
            target.hp = Math.max(0, target.hp - dmg);
            if (!wasStealthed) {
                spawnFloatingText(target.x, target.y - 0.03, `-${dmg}`, '#fbbf24');
            }
            if (target.hp <= 0) {
                AudioEngine.towerDestroy();
                spawnParticleBurst(target.x, target.y, '#f59e0b', 28);
                if (isAlly) {
                    battle.scoreAlly += 150;
                    logBattle(`[TOWER DESTROYED] ${target.code} Siege Tower demolished (+150 Pts)!`, 'text-emerald-400');
                } else {
                    battle.scoreEnemy += 150;
                    logBattle(`[ALERT] Rival squad destroyed ${target.code} Siege Tower!`, 'text-rose-400');
                }
            }
        } else if (targetObj.type === 'core') {
            target.hp = Math.max(0, target.hp - dmg);
            if (!wasStealthed) {
                spawnFloatingText(target.x, target.y - 0.03, `CORE -${dmg}`, '#f43f5e');
            }
        } else if (targetObj.type === 'boss') {
            target.hp = Math.max(0, target.hp - dmg);
            if (!wasStealthed) {
                spawnFloatingText(target.x, target.y - 0.03, `-${dmg}`, '#c084fc');
            }
            if (target.hp <= 0) {
                target.active = false;
                AudioEngine.towerDestroy();
                spawnParticleBurst(target.x, target.y, '#a855f7', 32);
                if (isAlly) {
                    battle.scoreAlly += 120;
                    battle.boss.buffAllyTimer = 20.0;
                    logBattle('[BOSS SLAIN] Overlord Daemon defeated! +120 Pts & Overlord Surge (+25% DMG/SPD for 20s)!', 'text-amber-300');
                } else {
                    battle.scoreEnemy += 120;
                    battle.boss.buffEnemyTimer = 20.0;
                    logBattle('[ALERT] Rival squad slayed the Overlord Daemon (+120 Pts)!', 'text-rose-400');
                }
            }
        }
    }
}

function handleUnitElimination(victim, killer) {
    victim.respawnTimer = 8.0;
    victim.stealthed = false;
    victim.inBush = null;
    victim.holdFire = false;
    victim.ambushMode = false;
    spawnParticleBurst(victim.x, victim.y, victim.team === 1 ? '#38bdf8' : '#f43f5e', 18);
    if (victim.team === -1) {
        battle.scoreAlly += 35;
        if (killer && killer.team === 1) killer.ultCharge = Math.min(100, killer.ultCharge + 22);
        logBattle(`[KO] ${killer ? killer.name : 'Ally'} eliminated ${victim.id} (+35 Pts, 8s respawn).`, 'text-emerald-400');
    } else {
        battle.scoreEnemy += 35;
        logBattle(`[KO] ${victim.name} eliminated! Respawning in 8.0s.`, 'text-rose-400');
    }
}

// --- CYBER-MINION MOVEMENT & COMBAT ---
function updateMinions(dt) {
    battle.minions.forEach(m => {
        if (m.hp <= 0) return;
        const dir = m.team === 1 ? 1 : -1;
        const enemyTower = battle.towers.find(t => t.team !== m.team && t.lane === m.lane && t.hp > 0);
        const enemyCore = battle.cores.find(c => c.team !== m.team && c.hp > 0);

        let target = null;
        let minDist = 0.13;

        battle.minions.forEach(other => {
            if (other.hp > 0 && other.team !== m.team) {
                const d = Math.hypot(other.x - m.x, other.y - m.y);
                if (d < minDist) { minDist = d; target = { type: 'minion', entity: other }; }
            }
        });

        if (!target) {
            const oppUnits = m.team === 1 ? battle.enemies : battle.allies;
            oppUnits.forEach(u => {
                if (u.hp > 0 && isUnitVisibleToTeam(u, m.team, battle)) {
                    const d = Math.hypot(u.x - m.x, u.y - m.y);
                    if (d < minDist) { minDist = d; target = { type: 'unit', entity: u }; }
                }
            });
        }

        if (!target && enemyTower && Math.hypot(enemyTower.x - m.x, enemyTower.y - m.y) < 0.15) {
            target = { type: 'tower', entity: enemyTower };
        }
        if (!target && enemyCore && Math.hypot(enemyCore.x - m.x, enemyCore.y - m.y) < 0.15) {
            target = { type: 'core', entity: enemyCore };
        }

        if (target) {
            m.cooldown -= dt;
            if (m.cooldown <= 0) {
                m.cooldown = 1.0;
                target.entity.hp = Math.max(0, target.entity.hp - m.dmg);
                battle.projectiles.push({
                    x1: m.x, y1: m.y, x2: target.entity.x, y2: target.entity.y,
                    color: m.hijacked ? '#22d3ee' : (m.team === 1 ? '#06b6d4' : '#fb7185'), life: 0.1, maxLife: 0.1, width: 1.4
                });
                if (target.type === 'tower' && target.entity.hp <= 0) {
                    AudioEngine.towerDestroy();
                    if (m.team === 1) battle.scoreAlly += 150;
                    else battle.scoreEnemy += 150;
                }
                if (target.type === 'unit' && target.entity.hp <= 0) {
                    handleUnitElimination(target.entity, null);
                }
            }
        } else {
            if (enemyTower) {
                m.x += dir * 0.068 * dt;
            } else if (enemyCore) {
                const dx = enemyCore.x - m.x;
                const dy = enemyCore.y - m.y;
                const dist = Math.hypot(dx, dy) || 1;
                m.x += (dx / dist) * 0.068 * dt;
                m.y += (dy / dist) * 0.068 * dt;
            }
        }
    });
    battle.minions = battle.minions.filter(m => m.hp > 0);
}

// --- SIEGE TOWERS & CORES AUTO-DEFENSE ---
function updateTowersAndCores(dt) {
    const towerSpoofActive = battle.buffs.towerSpoof > 0;

    battle.towers.forEach(tw => {
        if (tw.hp <= 0) return;
        tw.cd = (tw.cd || 0) - dt;
        if (tw.cd <= 0) {
            const range = 0.185;
            let target = null;
            let bestDist = range;

            battle.minions.forEach(m => {
                if (m.hp > 0 && m.team !== tw.team) {
                    const d = Math.hypot(m.x - tw.x, m.y - tw.y);
                    if (d < bestDist) { bestDist = d; target = m; }
                }
            });

            // Rival Siege Towers cannot target allied players while TOWER_SPOOF.DLL is active
            if (!target && !(tw.team === -1 && towerSpoofActive)) {
                const oppUnits = tw.team === 1 ? battle.enemies : battle.allies;
                oppUnits.forEach(u => {
                    if (u.hp > 0 && isUnitVisibleToTeam(u, tw.team, battle)) {
                        const d = Math.hypot(u.x - tw.x, u.y - tw.y);
                        if (d < bestDist) { bestDist = d; target = u; }
                    }
                });
            }

            if (target) {
                tw.cd = 1.15;
                const dmg = target.maxHp === 115 ? 42 : 48;
                target.hp = Math.max(0, target.hp - dmg);
                battle.projectiles.push({
                    x1: tw.x, y1: tw.y, x2: target.x, y2: target.y,
                    color: tw.team === 1 ? '#22d3ee' : '#f43f5e', life: 0.18, maxLife: 0.18, width: 3.2
                });
                if (target.hp <= 0 && target.team && target.cls) {
                    handleUnitElimination(target, null);
                }
            }
        }
    });

    battle.cores.forEach(core => {
        if (core.hp <= 0) return;
        core.cd = (core.cd || 0) - dt;
        if (core.cd <= 0) {
            // Rival Nexus Core cannot target allied players while TOWER_SPOOF.DLL is active
            if (core.team === -1 && towerSpoofActive) return;

            const oppUnits = core.team === 1 ? battle.enemies : battle.allies;
            const target = oppUnits.find(u => u.hp > 0 && isUnitVisibleToTeam(u, core.team, battle) && Math.hypot(u.x - core.x, u.y - core.y) < 0.21);
            if (target) {
                core.cd = 1.0;
                target.hp = Math.max(0, target.hp - 55);
                battle.projectiles.push({
                    x1: core.x, y1: core.y, x2: target.x, y2: target.y,
                    color: core.team === 1 ? '#38bdf8' : '#fb7185', life: 0.2, maxLife: 0.2, width: 3.6
                });
                if (target.hp <= 0) handleUnitElimination(target, null);
            }
        }
    });
}

// --- OVERLORD DAEMON BOSS AI ---
function updateBoss(dt) {
    const boss = battle.boss;
    if (!boss.active || boss.hp <= 0) return;
    boss.cooldown -= dt;
    if (boss.cooldown <= 0) {
        const allLiving = [...battle.allies, ...battle.enemies].filter(u => u.hp > 0 && !u.stealthed);
        const nearby = allLiving.filter(u => Math.hypot(u.x - boss.x, u.y - boss.y) < 0.22);
        if (nearby.length > 0) {
            boss.cooldown = 1.35;
            const target = nearby[Math.floor(Math.random() * nearby.length)];
            target.hp = Math.max(0, target.hp - 36);
            battle.projectiles.push({
                x1: boss.x, y1: boss.y, x2: target.x, y2: target.y,
                color: '#a855f7', life: 0.18, maxLife: 0.18, width: 3.0
            });
            if (target.hp <= 0) handleUnitElimination(target, null);
        }
    }
}

// --- MAP INTERACTABLES (SPEED PADS & NANO-MED STATIONS) ---
function updateMapInteractables(dt) {
    battle.speedPads.forEach(pad => {
        if (pad.cd > 0) pad.cd = Math.max(0, pad.cd - dt);
        if (pad.cd <= 0) {
            const visitor = [...battle.allies, ...battle.enemies].find(u => u.hp > 0 && Math.hypot(u.x - pad.x, u.y - pad.y) <= pad.r);
            if (visitor) {
                visitor.speedBoostTimer = 4.0;
                pad.cd = 8.0;
                spawnFloatingText(pad.x, pad.y - 0.03, 'SPEED BOOST!', '#22d3ee');
            }
        }
    });

    battle.medStations.forEach(med => {
        if (med.cd > 0) med.cd = Math.max(0, med.cd - dt);
        if (med.cd <= 0) {
            const injured = [...battle.allies, ...battle.enemies].find(u => u.hp > 0 && u.hp < u.maxHp * 0.9 && Math.hypot(u.x - med.x, u.y - med.y) <= 0.045);
            if (injured) {
                injured.hp = Math.min(injured.maxHp, injured.hp + 135);
                injured.medRunActive = false;
                med.cd = 12.0;
                spawnFloatingText(med.x, med.y - 0.03, '+135 MED KIT', '#34d399');
            }
        }
    });
}

// --- TELEMETRY STREAM UPDATES ---
function renderTelemetryWaveforms() {
    if (!battle) return;
    const enemy = battle.enemies[battle.inspectedEnemyIdx] || battle.enemies[0];
    const hiveSpikeActive = battle.buffs.hiveMindSync > 0;

    let apm = 215 + (Math.random() - 0.5) * 32;
    let pkt = 99.1 + Math.random() * 0.8;

    if (enemy.isCheater) {
        if (enemy.cheatType === 'aimbot') apm = 365 + Math.random() * 95;
        if (enemy.cheatType === 'lagswitch') pkt = Math.random() < 0.35 ? 61 + Math.random() * 14 : 98.5;
        if (enemy.cheatType === 'dmgmod') apm = 285 + Math.random() * 40;
    }

    // Visually spike APM waveform when HIVE_MIND_SYNC.BIN is active
    if (hiveSpikeActive) {
        apm = 485 + Math.random() * 75;
    }

    enemy.apmHistory.push(apm);
    enemy.apmHistory.shift();
    enemy.pktHistory.push(pkt);
    enemy.pktHistory.shift();

    const apmLabel = hiveSpikeActive ? `${Math.round(apm)} APM [SYNC SPIKE!]` : `${Math.round(apm)} APM`;
    document.getElementById('telemetry-apm-val').textContent = apmLabel;
    document.getElementById('telemetry-apm-val').className = (apm > 330 || hiveSpikeActive) ? 'text-rose-400 font-bold' : 'text-cyan-400 font-bold';
    document.getElementById('telemetry-pkt-val').textContent = `${pkt.toFixed(1)}% ${pkt < 85 ? 'DROP!' : 'OK'}`;
    document.getElementById('telemetry-pkt-val').className = pkt < 85 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold';

    drawSparkline('apm-canvas', enemy.apmHistory, 150, 560, (apm > 330 || hiveSpikeActive) ? '#f43f5e' : '#38bdf8');
    drawSparkline('packet-canvas', enemy.pktHistory, 50, 100, pkt < 85 ? '#f43f5e' : '#34d399');
}

function drawSparkline(canvasId, data, minVal, maxVal, strokeColor) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(100, Math.floor(rect.width));
        canvas.height = Math.max(30, Math.floor(rect.height));
    }
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    data.forEach((val, idx) => {
        const x = (idx / (data.length - 1)) * w;
        const norm = Math.max(0, Math.min(1, (val - minVal) / (maxVal - minVal)));
        const y = h - 4 - norm * (h - 8);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();
}

// --- CANVAS RENDERER (2-LANE MOBA + STEALTH BUSHES + FOG OF WAR) ---
function renderArenaCanvas() {
    const canvas = document.getElementById('arena-canvas');
    if (!canvas || !battle) return;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
        canvas.width = Math.max(320, Math.floor(rect.width));
        canvas.height = Math.max(240, Math.floor(rect.height));
    }
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Background & Tactical Grid
    ctx.fillStyle = battle.bgTint;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = battle.gridColor;
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Top & Bottom Lane Corridors
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(w * 0.04, h * 0.10, w * 0.92, h * 0.26);
    ctx.fillRect(w * 0.04, h * 0.64, w * 0.92, h * 0.26);

    // Lane Center Guide Lines
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.23); ctx.lineTo(w * 0.92, h * 0.23);
    ctx.moveTo(w * 0.08, h * 0.77); ctx.lineTo(w * 0.92, h * 0.77);
    ctx.stroke();
    ctx.setLineDash([]);

    // Jungle Divider Wall Blocks
    battle.jungleBlocks.forEach(b => {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(b.x * w, b.y * h, b.w * w, b.h * h);
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(b.x * w, b.y * h, b.w * w, b.h * h);
    });

    // Cover Barriers
    battle.covers.forEach(c => {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(c.x * w, c.y * h, c.w * w, c.h * h);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(c.x * w, c.y * h, c.w * w, c.h * h);
    });

    // Cyber-Foliage Stealth Bush Zones (Top Lane, Bottom Lane & Center Bridge Flanks)
    if (battle.bushes) {
        battle.bushes.forEach(b => {
            const bx = b.x * w;
            const by = b.y * h;
            const bw = b.w * w;
            const bh = b.h * h;

            ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
            ctx.fillRect(bx, by, bw, bh);

            ctx.strokeStyle = 'rgba(52, 211, 153, 0.52)';
            ctx.lineWidth = 1.2;
            ctx.setLineDash([4, 3]);
            ctx.strokeRect(bx, by, bw, bh);
            ctx.setLineDash([]);

            // Minimalist vector cyber-foliage chevron accents inside patch
            ctx.strokeStyle = 'rgba(52, 211, 153, 0.38)';
            ctx.lineWidth = 1.1;
            for (let i = 1; i <= 3; i++) {
                const lx = bx + (bw * i) / 4;
                ctx.beginPath();
                ctx.moveTo(lx - 4, by + bh * 0.68);
                ctx.lineTo(lx, by + bh * 0.32);
                ctx.lineTo(lx + 4, by + bh * 0.68);
                ctx.stroke();
            }
        });
    }

    // Speed Pads
    battle.speedPads.forEach(pad => {
        const px = pad.x * w, py = pad.y * h, pr = pad.r * Math.min(w, h);
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fillStyle = pad.cd <= 0 ? 'rgba(6, 182, 212, 0.18)' : 'rgba(51, 65, 85, 0.15)';
        ctx.fill();
        ctx.strokeStyle = pad.cd <= 0 ? '#22d3ee' : '#475569';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });

    // Nano-Med Stations
    battle.medStations.forEach(med => {
        const mx = med.x * w, my = med.y * h;
        ctx.fillStyle = med.cd <= 0 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(51, 65, 85, 0.2)';
        ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = med.cd <= 0 ? '#10b981' : '#475569';
        ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = med.cd <= 0 ? '#34d399' : '#64748b';
        ctx.fillRect(mx - 2, my - 6, 4, 12);
        ctx.fillRect(mx - 6, my - 2, 12, 4);
    });

    // Nexus Cores
    battle.cores.forEach(core => {
        const cx = core.x * w, cy = core.y * h;
        const isAlly = core.team === 1;
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.fillStyle = isAlly ? 'rgba(14, 165, 233, 0.22)' : 'rgba(244, 63, 94, 0.22)';
        ctx.fill();
        ctx.strokeStyle = isAlly ? '#38bdf8' : '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Core HP bar
        const hpPct = Math.max(0, core.hp / core.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(cx - 22, cy - 30, 44, 5);
        ctx.fillStyle = isAlly ? '#38bdf8' : '#f43f5e';
        ctx.fillRect(cx - 22, cy - 30, 44 * hpPct, 5);
    });

    // Lane Siege Towers
    battle.towers.forEach(tw => {
        if (tw.hp <= 0) return;
        const tx = tw.x * w, ty = tw.y * h;
        const isAlly = tw.team === 1;

        ctx.beginPath();
        ctx.arc(tx, ty, 0.185 * Math.min(w, h), 0, Math.PI * 2);
        ctx.strokeStyle = isAlly ? 'rgba(56, 189, 248, 0.08)' : 'rgba(244, 63, 94, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = isAlly ? '#0284c7' : '#e11d48';
        ctx.fillRect(tx - 11, ty - 11, 22, 22);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(tx - 11, ty - 11, 22, 22);

        const hpPct = Math.max(0, tw.hp / tw.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(tx - 18, ty - 20, 36, 4);
        ctx.fillStyle = isAlly ? '#38bdf8' : '#fb7185';
        ctx.fillRect(tx - 18, ty - 20, 36 * hpPct, 4);
    });

    // Overlord Daemon Neutral Boss
    if (battle.boss.active && battle.boss.hp > 0) {
        const bx = battle.boss.x * w, by = battle.boss.y * h;
        ctx.beginPath();
        ctx.moveTo(bx, by - 18);
        ctx.lineTo(bx + 18, by);
        ctx.lineTo(bx, by + 18);
        ctx.lineTo(bx - 18, by);
        ctx.closePath();
        ctx.fillStyle = 'rgba(168, 85, 247, 0.32)';
        ctx.fill();
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        const hpPct = Math.max(0, battle.boss.hp / battle.boss.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx - 24, by - 27, 48, 5);
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(bx - 24, by - 27, 48 * hpPct, 5);
    }

    // Cyber-Minions
    battle.minions.forEach(m => {
        const mx = m.x * w, my = m.y * h;
        ctx.fillStyle = m.hijacked ? '#22d3ee' : (m.team === 1 ? '#38bdf8' : '#fb7185');
        ctx.beginPath();
        ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
        ctx.fill();
    });

    // Allies & Enemies (Stealthed units in bushes render semi-transparent or hidden from opposing team)
    [...battle.allies, ...battle.enemies].forEach(u => {
        if (u.hp <= 0) return;

        // Hidden from player's radar if enemy is stealthed inside a bush
        if (u.team === -1 && u.stealthed) return;

        const ux = u.x * w, uy = u.y * h;
        const isAlly = u.team === 1;
        const isSelected = isAlly && (battle.selectedAllyIdx === -1 || battle.selectedAllyIdx === u.idx);
        const isInspected = !isAlly && battle.inspectedEnemyIdx === u.idx;

        ctx.save();
        if (u.stealthed) {
            ctx.globalAlpha = 0.42;
        }

        if (isSelected) {
            ctx.beginPath();
            ctx.arc(ux, uy, 16, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
        if (isInspected) {
            ctx.beginPath();
            ctx.arc(ux, uy, 17, 0, Math.PI * 2);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([4, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        if (isAlly && u.aegisShieldTimer > 0) {
            ctx.beginPath();
            ctx.arc(ux, uy, 18, 0, Math.PI * 2);
            ctx.strokeStyle = '#22d3ee';
            ctx.lineWidth = 2.2;
            ctx.stroke();
        }
        if (isAlly && battle.buffs.towerSpoof > 0) {
            ctx.beginPath();
            ctx.arc(ux, uy, 19, 0, Math.PI * 2);
            ctx.strokeStyle = '#f472b6';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([3, 3]);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        ctx.beginPath();
        ctx.arc(ux, uy, 11, 0, Math.PI * 2);
        ctx.fillStyle = isAlly ? '#0284c7' : '#be123c';
        ctx.fill();
        ctx.strokeStyle = u.stealthed ? '#34d399' : '#f8fafc';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Unit Tag
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(isAlly ? `${u.idx + 1}` : u.id, ux, uy + 3);

        // Stealthed Status Badge
        if (u.stealthed) {
            ctx.fillStyle = '#34d399';
            ctx.font = 'bold 8px JetBrains Mono, monospace';
            ctx.fillText('STEALTH', ux, uy + 21);
        }

        // Health Bar
        const hpPct = Math.max(0, u.hp / u.maxHp);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ux - 14, uy - 19, 28, 4);
        ctx.fillStyle = isAlly ? '#34d399' : '#fb7185';
        ctx.fillRect(ux - 14, uy - 19, 28 * hpPct, 4);

        ctx.restore();
    });

    // Projectiles
    battle.projectiles.forEach(p => {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.width || 2;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.beginPath();
        ctx.moveTo(p.x1 * w, p.y1 * h);
        ctx.lineTo(p.x2 * w, p.y2 * h);
        ctx.stroke();
        ctx.globalAlpha = 1;
    });

    // Particles
    battle.particles.forEach(pt => {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.beginPath();
        ctx.arc(pt.x * w, pt.y * h, pt.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    });

    // Floating Combat Texts
    battle.floatingTexts.forEach(ft => {
        ctx.fillStyle = ft.color;
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(ft.text, ft.x * w, ft.y * h);
    });

    // Underground Circuit Fog-of-War Overlay
    if (gameState.difficulty === 'underground') {
        const fogCanvas = document.createElement('canvas');
        fogCanvas.width = w;
        fogCanvas.height = h;
        const fctx = fogCanvas.getContext('2d');
        fctx.fillStyle = 'rgba(3, 7, 18, 0.62)';
        fctx.fillRect(0, 0, w, h);
        fctx.globalCompositeOperation = 'destination-out';

        battle.allies.forEach(a => {
            if (a.hp > 0) {
                const rad = 0.25 * Math.min(w, h);
                const grad = fctx.createRadialGradient(a.x * w, a.y * h, rad * 0.25, a.x * w, a.y * h, rad);
                grad.addColorStop(0, 'rgba(0,0,0,1)');
                grad.addColorStop(1, 'rgba(0,0,0,0)');
                fctx.fillStyle = grad;
                fctx.beginPath();
                fctx.arc(a.x * w, a.y * h, rad, 0, Math.PI * 2);
                fctx.fill();
            }
        });
        battle.towers.forEach(t => {
            if (t.team === 1 && t.hp > 0) {
                const rad = 0.22 * Math.min(w, h);
                fctx.fillStyle = 'rgba(0,0,0,0.85)';
                fctx.beginPath();
                fctx.arc(t.x * w, t.y * h, rad, 0, Math.PI * 2);
                fctx.fill();
            }
        });
        ctx.drawImage(fogCanvas, 0, 0);
    }
}

function spawnParticleBurst(x, y, color, count = 12) {
    if (!battle) return;
    for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 0.03 + Math.random() * 0.09;
        battle.particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color,
            size: 1.8 + Math.random() * 2.2,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6
        });
    }
}

function spawnFloatingText(x, y, text, color = '#ffffff') {
    if (!battle) return;
    battle.floatingTexts.push({ x, y, text, color, life: 0.85 });
}

// --- UPDATE MATCH DOM ELEMENTS ---
function updateMatchDOM() {
    if (!battle) return;
    document.getElementById('match-clock').textContent = `${Math.max(0, battle.timeLeft).toFixed(1)}s`;
    document.getElementById('score-ally').textContent = Math.round(battle.scoreAlly);
    document.getElementById('score-enemy').textContent = Math.round(battle.scoreEnemy);

    const susp = Math.round(battle.suspicion);
    document.getElementById('suspicion-text').textContent = `${susp}%`;
    document.getElementById('suspicion-bar').style.width = `${susp}%`;

    const regenPct = battle.hand.length < 3 ? Math.min(100, (battle.cardRegenTimer / battle.cardRegenDuration) * 100) : 100;
    document.getElementById('card-regen-bar').style.width = `${regenPct}%`;

    document.getElementById('hint-move-cd').textContent = battle.moveCmdCd > 0
        ? `MOVE COOLDOWN: ${battle.moveCmdCd.toFixed(1)}s`
        : '[1-4] + L-CLICK: MOVE (READY) • [F]: ULT • [P]: PAUSE';
    document.getElementById('hint-lock-cd').textContent = battle.lockCmdCd > 0
        ? `TARGET LOCK CD: ${battle.lockCmdCd.toFixed(1)}s`
        : '[1-4] + R-CLICK: LOCK ENEMY/TOWER (READY)';

    // Active Buff Pills
    const buffBar = document.getElementById('active-buffs-bar');
    const pills = [];
    if (battle.buffs.overclock > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-cyan-950/90 border border-cyan-400/60 text-[10px] font-mono-tech text-cyan-300">OVERCLOCK ${battle.buffs.overclock.toFixed(1)}s</span>`);
    if (battle.buffs.empSmoke > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-amber-950/90 border border-amber-400/60 text-[10px] font-mono-tech text-amber-300">EMP SMOKE ${battle.buffs.empSmoke.toFixed(1)}s</span>`);
    if (battle.buffs.siegeBreaker > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400/60 text-[10px] font-mono-tech text-emerald-300">SIEGE +50% ${battle.buffs.siegeBreaker.toFixed(1)}s</span>`);
    if (battle.buffs.towerSpoof > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-pink-950/90 border border-pink-400/60 text-[10px] font-mono-tech text-pink-300">TOWER SPOOF ${battle.buffs.towerSpoof.toFixed(1)}s</span>`);
    if (battle.buffs.hiveMindSync > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-rose-950/90 border border-rose-400/60 text-[10px] font-mono-tech text-rose-300">HIVE SYNC ${battle.buffs.hiveMindSync.toFixed(1)}s</span>`);
    if (battle.boss.buffAllyTimer > 0) pills.push(`<span class="px-2 py-0.5 rounded bg-purple-950/90 border border-purple-400/60 text-[10px] font-mono-tech text-purple-300">OVERLORD BUFF ${battle.boss.buffAllyTimer.toFixed(1)}s</span>`);
    buffBar.innerHTML = pills.join('');

    // Periodic lightweight roster refresh
    if (Math.floor(battle.timeLeft * 4) !== battle._lastRosterTick) {
        battle._lastRosterTick = Math.floor(battle.timeLeft * 4);
        renderAllyRoster();
    }
}

// --- ROSTER & HAND UI RENDERERS ---
function renderAllyRoster() {
    if (!battle) return;
    const container = document.getElementById('ally-roster-list');
    container.innerHTML = battle.allies.map((u, idx) => {
        const isSel = battle.selectedAllyIdx === idx;
        const hpPct = Math.max(0, Math.round((u.hp / u.maxHp) * 100));
        const ultReady = u.hp > 0 && u.ultCharge >= 100;
        const statusBadge = u.hp <= 0
            ? `<span class="text-[10px] font-mono-tech text-rose-400 font-bold">RESPAWN ${u.respawnTimer.toFixed(1)}s</span>`
            : u.stealthed
            ? `<span class="text-[10px] font-mono-tech text-emerald-400 font-bold">STEALTHED</span>`
            : `<span class="text-[10px] font-mono-tech text-slate-400">${u.assignedLane} LANE</span>`;

        return `
            <div data-ally-idx="${idx}" class="ally-card p-2.5 rounded-lg border cursor-pointer transition ${isSel ? 'bg-cyan-950/50 border-cyan-400' : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'}">
                <div class="flex items-center justify-between mb-1">
                    <div class="flex items-center gap-1.5">
                        <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono-tech font-bold text-cyan-300">[${idx + 1}]</span>
                        <span class="text-xs font-extrabold text-white">${u.name}</span>
                        <span class="text-[10px] text-slate-400">(${u.cls})</span>
                    </div>
                    ${statusBadge}
                </div>
                <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mb-1.5">
                    <div class="h-full ${hpPct > 40 ? 'bg-emerald-400' : 'bg-rose-500'}" style="width: ${hpPct}%"></div>
                </div>
                <div class="flex items-center justify-between text-[10px] font-mono-tech">
                    <span class="text-slate-400">HP ${Math.round(u.hp)}/${u.maxHp}</span>
                    <button type="button" data-ult-idx="${idx}" class="ult-trigger-btn px-2 py-0.5 rounded font-bold transition ${ultReady ? 'bg-amber-500 text-slate-950 animate-pulse' : 'bg-slate-900 text-slate-500 border border-slate-800'}">
                        ${ultReady ? `ULT READY [F]` : `ULT ${Math.round(u.ultCharge)}%`}
                    </button>
                </div>
            </div>
        `;
    }).join('');

    container.querySelectorAll('.ally-card').forEach(card => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('.ult-trigger-btn')) return;
            const idx = parseInt(card.getAttribute('data-ally-idx'), 10);
            battle.selectedAllyIdx = (battle.selectedAllyIdx === idx) ? -1 : idx;
            updateSelectionUI();
            renderAllyRoster();
        });
    });

    container.querySelectorAll('.ult-trigger-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const idx = parseInt(btn.getAttribute('data-ult-idx'), 10);
            triggerUnitUltimate(idx);
        });
    });
}

function renderEnemyRoster() {
    if (!battle) return;
    const grid = document.getElementById('enemy-roster-grid');
    grid.innerHTML = battle.enemies.map((e, idx) => {
        const isInsp = battle.inspectedEnemyIdx === idx;
        return `
            <button data-enemy-idx="${idx}" class="enemy-inspect-btn p-2 rounded-lg border text-left transition ${isInsp ? 'bg-amber-500/15 border-amber-400 text-amber-200' : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'}">
                <div class="flex items-center justify-between text-[11px] font-mono-tech font-bold">
                    <span>${e.id} (${e.cls.slice(0, 3).toUpperCase()})</span>
                    <span class="text-[9px] text-slate-400">${e.assignedLane}</span>
                </div>
            </button>
        `;
    }).join('');

    grid.querySelectorAll('.enemy-inspect-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            battle.inspectedEnemyIdx = parseInt(btn.getAttribute('data-enemy-idx'), 10);
            renderEnemyRoster();
        });
    });
}

function renderStrategyHand() {
    if (!battle) return;
    const grid = document.getElementById('strategy-hand-grid');
    document.getElementById('hand-count').textContent = `${battle.hand.length} / 3`;
    document.getElementById('deck-pile-count').textContent = `${battle.drawPile.length}`;

    grid.innerHTML = battle.hand.map((cardId, idx) => {
        const card = ALL_CARDS_BY_ID[cardId];
        if (!card) return '';
        return `
            <button data-hand-idx="${idx}" class="play-card-btn p-2.5 rounded-xl text-left transition hover:-translate-y-0.5 ${card.isIllegal ? 'illegal-card' : 'standard-card'}">
                <div class="flex items-center justify-between mb-1">
                    <span class="text-xs font-extrabold ${card.isIllegal ? 'text-rose-300' : 'text-cyan-300'}">${card.name}</span>
                    ${card.isIllegal ? `<span class="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200">+${card.heatGain}% HEAT</span>` : `<span class="text-[9px] font-mono-tech text-slate-400">CMD</span>`}
                </div>
                <p class="text-[11px] text-slate-300 leading-snug">${card.desc}</p>
            </button>
        `;
    }).join('');

    grid.querySelectorAll('.play-card-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-hand-idx'), 10);
            playStrategyCard(idx);
        });
    });
}

function playStrategyCard(handIdx) {
    if (!battle || battle.paused || battle.manualPaused || battle.counterAudit.active) return;
    const cardId = battle.hand[handIdx];
    const card = ALL_CARDS_BY_ID[cardId];
    if (!card) return;

    AudioEngine.card();
    card.play(battle);

    if (card.isIllegal) {
        const heatMult = (DIFFICULTIES[gameState.difficulty] || DIFFICULTIES.pro).heatMult;
        battle.suspicion = Math.min(100, battle.suspicion + Math.round(card.heatGain * heatMult));
        if (battle.suspicion >= 80 && battle.suspicion < 100) {
            AudioEngine.heartbeat();
        }
        if (battle.suspicion >= 100) {
            triggerCounterAuditQTE();
        }
    }

    battle.hand.splice(handIdx, 1);
    battle.drawPile.push(cardId);
    renderStrategyHand();
    updateMatchDOM();
}

function drawNextCard() {
    if (!battle || battle.hand.length >= 3 || battle.drawPile.length === 0) return;
    const nextId = battle.drawPile.shift();
    battle.hand.push(nextId);
    renderStrategyHand();
}

function updateSelectionUI() {
    if (!battle) return;
    const pill = document.getElementById('floating-all-pill');
    const status = document.getElementById('selection-status');
    if (battle.selectedAllyIdx === -1) {
        pill.classList.add('hidden');
        status.textContent = 'ENTIRE SQUAD (4/4)';
    } else {
        const u = battle.allies[battle.selectedAllyIdx];
        pill.classList.remove('hidden');
        document.getElementById('isolated-unit-label').textContent = `CONTROLLING: ${u.name}`;
        status.textContent = `UNIT ${battle.selectedAllyIdx + 1}: ${u.name}`;
    }
}

function setStance(newStance) {
    if (!battle || battle.stanceCd > 0) return;
    battle.stance = newStance;
    battle.stanceCd = 1.5;
    AudioEngine.click();
    updateStanceButtons();
    logBattle(`[STANCE] Squad switched to ${newStance} formation.`, 'text-cyan-300');
}

function updateStanceButtons() {
    if (!battle) return;
    document.querySelectorAll('.stance-btn').forEach(btn => {
        const st = btn.getAttribute('data-stance');
        if (st === battle.stance) {
            btn.className = 'stance-btn px-2 py-1.5 rounded border text-xs font-bold font-mono-tech flex items-center justify-between transition bg-cyan-500/20 border-cyan-400 text-cyan-200';
        } else {
            btn.className = 'stance-btn px-2 py-1.5 rounded border text-xs font-bold font-mono-tech flex items-center justify-between transition bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700';
        }
    });
}

// --- CANVAS MOUSE CLICK COMMANDS (MOVE & TARGET LOCK) ---
function setupCanvasControls() {
    const canvas = document.getElementById('arena-canvas');
    canvas.addEventListener('click', (e) => {
        if (!battle || battle.paused || battle.manualPaused || battle.counterAudit.active) return;
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;

        if (battle.moveCmdCd > 0) {
            showToast(`Move order cooling down (${battle.moveCmdCd.toFixed(1)}s)`, 'amber');
            return;
        }
        battle.moveCmdCd = 3.0;
        AudioEngine.click();

        const units = battle.selectedAllyIdx === -1 ? battle.allies : [battle.allies[battle.selectedAllyIdx]];
        units.forEach((u, i) => {
            if (u && u.hp > 0) {
                u.targetX = nx + (units.length > 1 ? ((i % 2) - 0.5) * 0.04 : 0);
                u.targetY = ny + (units.length > 1 ? (Math.floor(i / 2) - 0.5) * 0.04 : 0);
                u.focusEnemyIdx = null;
                u.focusTowerId = null;
                u.holdFire = false;
                u.ambushMode = false;
            }
        });
        spawnParticleBurst(nx, ny, '#38bdf8', 8);
    });

    canvas.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!battle || battle.paused || battle.manualPaused || battle.counterAudit.active) return;
        if (battle.lockCmdCd > 0) {
            showToast(`Target lock cooling down (${battle.lockCmdCd.toFixed(1)}s)`, 'amber');
            return;
        }
        const rect = canvas.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;

        // Check visible enemy unit near cursor
        let lockedEnemy = null;
        battle.enemies.forEach(en => {
            if (en.hp > 0 && isUnitVisibleToTeam(en, 1, battle) && Math.hypot(en.x - nx, en.y - ny) < 0.06) {
                lockedEnemy = en;
            }
        });

        // Check enemy tower near cursor
        let lockedTower = null;
        if (!lockedEnemy) {
            battle.towers.forEach(tw => {
                if (tw.hp > 0 && tw.team === -1 && Math.hypot(tw.x - nx, tw.y - ny) < 0.06) {
                    lockedTower = tw;
                }
            });
        }

        if (lockedEnemy || lockedTower) {
            battle.lockCmdCd = 5.0;
            AudioEngine.targetLock();
            const units = battle.selectedAllyIdx === -1 ? battle.allies : [battle.allies[battle.selectedAllyIdx]];
            units.forEach(u => {
                if (u && u.hp > 0) {
                    u.focusEnemyIdx = lockedEnemy ? lockedEnemy.idx : null;
                    u.focusTowerId = lockedTower ? lockedTower.id : null;
                    u.holdFire = false;
                    u.ambushMode = false;
                }
            });
            const label = lockedEnemy ? lockedEnemy.id : lockedTower.code;
            spawnFloatingText(nx, ny - 0.02, `LOCKED: ${label}`, '#fbbf24');
            logBattle(`[TARGET LOCK] Focus fire ordered on ${label}!`, 'text-amber-300');
        }
    });
}

// --- CALL BS MODAL & REFEREE AUDIT ---
let bsSelectedEnemyIdx = 0;
let bsSelectedCheatId = 'aimbot';

function openBSModal() {
    if (!battle) return;
    battle.paused = true;
    AudioEngine.buzzer();
    document.getElementById('bs-modal').classList.remove('hidden');

    const tGrid = document.getElementById('bs-target-grid');
    tGrid.innerHTML = battle.enemies.map((e, idx) => `
        <button data-bs-e="${idx}" class="bs-e-btn p-2.5 rounded-lg border text-left transition ${bsSelectedEnemyIdx === idx ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}">
            <div class="text-xs font-extrabold">${e.id} (${e.cls})</div>
            <div class="text-[10px] font-mono-tech">${e.assignedLane} LANE</div>
        </button>
    `).join('');

    tGrid.querySelectorAll('.bs-e-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            bsSelectedEnemyIdx = parseInt(btn.getAttribute('data-bs-e'), 10);
            openBSModal();
        });
    });

    const cGrid = document.getElementById('bs-cheat-grid');
    cGrid.innerHTML = CHEAT_TYPES.map(ct => `
        <button data-bs-c="${ct.id}" class="bs-c-btn p-2.5 rounded-lg border text-left transition ${bsSelectedCheatId === ct.id ? 'bg-rose-500/20 border-rose-400 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'}">
            <div class="text-xs font-bold">${ct.name}</div>
            <div class="text-[10px] text-slate-400 mt-0.5">${ct.clue}</div>
        </button>
    `).join('');

    cGrid.querySelectorAll('.bs-c-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            bsSelectedCheatId = btn.getAttribute('data-bs-c');
            openBSModal();
        });
    });
}

function submitBSAccusation() {
    if (!battle) return;
    const suspect = battle.enemies[bsSelectedEnemyIdx];
    document.getElementById('bs-modal').classList.add('hidden');
    battle.paused = false;
    lastTimestamp = performance.now();

    if (suspect && suspect.isCheater && suspect.cheatType === bsSelectedCheatId && !suspect.reported) {
        suspect.reported = true;
        suspect.isCheater = false;
        suspect.hp = 0;
        suspect.respawnTimer = 14.0;
        gameState.bsCaughtCount++;
        gameState.cash += 6000;
        battle.scoreAlly += 120;
        updateHeaderHUD();
        AudioEngine.capture();
        showToast(`CAUGHT RED-HANDED! ${suspect.id} banned for ${suspect.cheatName} (+$6,000 & +120 Pts)!`, 'emerald');
        logBattle(`[REFEREE AUDIT] FRAUD CONFIRMED on ${suspect.id} (${suspect.cheatName})! Bounty +$6,000.`, 'text-emerald-400');
    } else {
        gameState.lives = Math.max(0, gameState.lives - 1);
        gameState.cash = Math.max(0, gameState.cash - 4000);
        updateHeaderHUD();
        AudioEngine.buzzer();
        showToast('FALSE ACCUSATION! Referee fined your org -$4,000 & -1 Integrity Heart.', 'rose');
        logBattle(`[REFEREE AUDIT] Charge dismissed! Clean telemetry found (-1 Heart, -$4,000).`, 'text-rose-400');
        if (gameState.lives <= 0) {
            endMatch(false, 'Your Integrity Hearts hit zero after a failed referee challenge!');
        }
    }
}

// --- END MATCH & PRESS CONFERENCE ---
function endMatch(playerWon, reasonText) {
    if (!battle) return;
    if (animFrameId) cancelAnimationFrame(animFrameId);

    // Persist fatigue & ult charge back to campaign roster
    battle.allies.forEach((a, idx) => {
        if (gameState.roster[idx]) {
            gameState.roster[idx].tiredness = Math.min(100, a.tiredness + 12);
            gameState.roster[idx].ultCharge = a.ultCharge;
        }
    });

    if (playerWon) {
        gameState.matchesWon++;
        const prize = 6500 + gameState.round * 1200;
        gameState.cash += prize;
    } else {
        gameState.lives = Math.max(0, gameState.lives - 1);
    }

    updateHeaderHUD();
    battle = null;

    if (gameState.lives <= 0) {
        showGameOver(false, reasonText);
        return;
    }

    if (gameState.round >= gameState.maxRounds && playerWon) {
        showGameOver(true, 'You conquered all 8 rounds of the Cyber-League and claimed the Championship Trophy!');
        return;
    }

    openPressConference(playerWon, reasonText);
}

function openPressConference(playerWon, reasonText) {
    const modal = document.getElementById('press-modal');
    modal.classList.remove('hidden');
    document.getElementById('press-match-headline').textContent = playerWon
        ? `VICTORY IN ROUND ${gameState.round}`
        : `DEFEAT IN ROUND ${gameState.round}`;
    document.getElementById('press-result-banner').textContent = reasonText;

    const questions = [
        {
            reporter: 'CYBER-NEWS NETWORK',
            q: 'Your squad utilized aggressive bush rotations and lane pressure today. How do you respond to rival coaches questioning your telemetry?',
            choices: [
                { text: '"Pure mechanical discipline and map awareness." (+10% Morale)', effect: () => { gameState.morale = Math.min(100, gameState.morale + 10); } },
                { text: '"Our sponsors love a dominant show." (+$2,500 Funds, -5% Morale)', effect: () => { gameState.cash += 2500; gameState.morale = Math.max(10, gameState.morale - 5); } },
                { text: '"Tell the league to audit their routers, not ours." (+$1,500 Funds, +5% Morale)', effect: () => { gameState.cash += 1500; gameState.morale = Math.min(100, gameState.morale + 5); } }
            ]
        }
    ];

    const qObj = questions[0];
    document.getElementById('press-q-counter').textContent = 'QUESTION 1 / 1';
    document.getElementById('press-reporter-name').textContent = qObj.reporter;
    document.getElementById('press-question-text').textContent = qObj.q;

    const list = document.getElementById('press-choices-list');
    list.innerHTML = qObj.choices.map((ch, idx) => `
        <button data-ch="${idx}" class="press-ch-btn w-full p-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-400/50 text-left text-xs font-semibold text-slate-200 transition">
            ${ch.text}
        </button>
    `).join('');

    list.querySelectorAll('.press-ch-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.getAttribute('data-ch'), 10);
            qObj.choices[idx].effect();
            updateHeaderHUD();
            modal.classList.add('hidden');
            gameState.round++;
            openLockerRoomHQ();
        });
    });
}

// --- LOCKER ROOM HQ & BLACK MARKET ---
function openLockerRoomHQ() {
    document.getElementById('battle-view').classList.add('hidden');
    const hq = document.getElementById('hq-view');
    hq.classList.remove('hidden');
    hq.classList.add('flex');
    document.getElementById('next-round-num').textContent = gameState.round;

    // Refresh shop offers
    gameState.shopDeckOffers = [...STANDARD_CARDS].sort(() => Math.random() - 0.5).slice(0, 3);
    gameState.shopIllegalOffers = [...ILLEGAL_CARDS];

    renderHQTab();
}

function renderHQTab() {
    document.querySelectorAll('.hq-tab-btn').forEach(btn => {
        const tab = btn.getAttribute('data-hq-tab');
        if (tab === gameState.hqTab) {
            btn.className = 'hq-tab-btn py-2.5 px-3 rounded-lg border font-bold text-xs transition text-left bg-cyan-500/20 border-cyan-400 text-cyan-200';
        } else {
            btn.className = 'hq-tab-btn py-2.5 px-3 rounded-lg border font-bold text-xs transition text-left bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700';
        }
    });

    const content = document.getElementById('hq-tab-content');
    if (gameState.hqTab === 'roster') {
        content.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${gameState.roster.map((p, idx) => `
                    <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                        <div class="flex items-center justify-between mb-2">
                            <div>
                                <span class="text-sm font-extrabold text-white">${p.name}</span>
                                <span class="text-xs font-mono-tech text-cyan-400 ml-2">${p.cls} • ${p.lane}</span>
                            </div>
                            <span class="text-xs font-mono-tech ${p.tiredness > 50 ? 'text-rose-400' : 'text-emerald-400'}">FATIGUE ${p.tiredness}%</span>
                        </div>
                        <div class="text-xs font-mono-tech text-slate-400 mb-3">AIM: ${p.aim} • REFLEX: ${p.reflex}</div>
                        <div class="flex flex-wrap gap-2">
                            <button data-train="${idx}" class="hq-train-btn px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-xs font-bold text-cyan-300">
                                AIM DRILL ($2,000)
                            </button>
                            <button data-rest="${idx}" class="hq-rest-btn px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-bold text-emerald-300">
                                CRYO-REST ($1,500)
                            </button>
                            <button data-lane="${idx}" class="hq-lane-btn px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200">
                                SWAP LANE (${p.lane === 'TOP' ? 'BOT' : 'TOP'})
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;

        content.querySelectorAll('.hq-train-btn').forEach(b => b.addEventListener('click', () => {
            const i = parseInt(b.getAttribute('data-train'), 10);
            if (gameState.cash < 2000) return showToast('Not enough funds ($2,000)!', 'rose');
            gameState.cash -= 2000;
            gameState.roster[i].aim = Math.min(99, gameState.roster[i].aim + 3);
            gameState.roster[i].reflex = Math.min(99, gameState.roster[i].reflex + 2);
            updateHeaderHUD(); renderHQTab();
            showToast(`${gameState.roster[i].name} completed aim drills!`, 'cyan');
        }));

        content.querySelectorAll('.hq-rest-btn').forEach(b => b.addEventListener('click', () => {
            const i = parseInt(b.getAttribute('data-rest'), 10);
            if (gameState.cash < 1500) return showToast('Not enough funds ($1,500)!', 'rose');
            gameState.cash -= 1500;
            gameState.roster[i].tiredness = Math.max(0, gameState.roster[i].tiredness - 35);
            updateHeaderHUD(); renderHQTab();
            showToast(`${gameState.roster[i].name} recovered in cryo-pod!`, 'emerald');
        }));

        content.querySelectorAll('.hq-lane-btn').forEach(b => b.addEventListener('click', () => {
            const i = parseInt(b.getAttribute('data-lane'), 10);
            gameState.roster[i].lane = gameState.roster[i].lane === 'TOP' ? 'BOT' : 'TOP';
            renderHQTab();
        }));
    } else if (gameState.hqTab === 'market') {
        content.innerHTML = `
            <div class="mb-3 text-xs text-slate-400">Sign a Free Agent to replace your lowest-rated squad member:</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                ${FREE_AGENTS.map((fa, idx) => `
                    <div class="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between">
                        <div>
                            <div class="text-sm font-extrabold text-white">${fa.name}</div>
                            <div class="text-xs font-mono-tech text-cyan-400">${fa.cls}</div>
                            <div class="text-xs font-mono-tech text-slate-400 mt-2">AIM: ${fa.aim} • REFLEX: ${fa.reflex}</div>
                        </div>
                        <button data-fa="${idx}" class="hq-sign-btn mt-3 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white">
                            SIGN ($${fa.salary.toLocaleString()})
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
        content.querySelectorAll('.hq-sign-btn').forEach(b => b.addEventListener('click', () => {
            const fa = FREE_AGENTS[parseInt(b.getAttribute('data-fa'), 10)];
            if (gameState.cash < fa.salary) return showToast('Insufficient funds!', 'rose');
            gameState.cash -= fa.salary;
            gameState.roster[3] = { id: 'P4', name: fa.name, cls: fa.cls, aim: fa.aim, reflex: fa.reflex, tiredness: 0, lane: 'BOT', ultCharge: 0 };
            updateHeaderHUD(); renderHQTab();
            showToast(`Signed ${fa.name} to active roster!`, 'emerald');
        }));
    } else if (gameState.hqTab === 'coach') {
        content.innerHTML = `
            <div class="mb-3 text-xs text-slate-400">Purchase legitimate Strategy Command cards for your match deck:</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                ${gameState.shopDeckOffers.map((c, idx) => `
                    <div class="standard-card rounded-xl p-3.5 flex flex-col justify-between">
                        <div>
                            <div class="text-sm font-extrabold text-cyan-300">${c.name}</div>
                            <p class="text-xs text-slate-300 mt-1">${c.desc}</p>
                        </div>
                        <button data-buy-std="${idx}" class="hq-buy-std mt-3 w-full py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-extrabold">
                            BUY CARD ($${c.cost.toLocaleString()})
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
        content.querySelectorAll('.hq-buy-std').forEach(b => b.addEventListener('click', () => {
            const card = gameState.shopDeckOffers[parseInt(b.getAttribute('data-buy-std'), 10)];
            if (gameState.cash < card.cost) return showToast('Insufficient funds!', 'rose');
            gameState.cash -= card.cost;
            gameState.deck.push(card.id);
            updateHeaderHUD();
            showToast(`Added ${card.name} to Strategy Deck!`, 'cyan');
        }));
    } else if (gameState.hqTab === 'shady') {
        content.innerHTML = `
            <div class="mb-3 p-2.5 rounded-lg bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
                <strong>THE PROGRAMMER (BLACK-MARKET EXPLOITS):</strong> Deploying illegal commands spikes Rival Suspicion (Heat). Reach 100% Heat and you must survive an emergency log-wipe QTE!
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                ${gameState.shopIllegalOffers.map((c, idx) => `
                    <div class="illegal-card rounded-xl p-3.5 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm font-extrabold text-rose-300 font-mono-tech">${c.name}</span>
                                <span class="text-[10px] font-mono-tech px-2 py-0.5 rounded bg-rose-500/25 text-rose-200">+${c.heatGain}% HEAT</span>
                            </div>
                            <p class="text-xs text-slate-300 mt-1.5">${c.desc}</p>
                        </div>
                        <button data-buy-ill="${idx}" class="hq-buy-ill mt-3 w-full py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-extrabold">
                            INSTALL EXPLOIT ($${c.cost.toLocaleString()})
                        </button>
                    </div>
                `).join('')}
            </div>
        `;
        content.querySelectorAll('.hq-buy-ill').forEach(b => b.addEventListener('click', () => {
            const card = gameState.shopIllegalOffers[parseInt(b.getAttribute('data-buy-ill'), 10)];
            if (gameState.cash < card.cost) return showToast('Insufficient funds!', 'rose');
            gameState.cash -= card.cost;
            gameState.deck.push(card.id);
            updateHeaderHUD();
            showToast(`Installed ${card.name} into Strategy Deck!`, 'rose');
        }));
    }
}

// --- RULE BOOK SUBSECTIONS (UPDATED FOR v0.9b) ---
const RULE_SECTIONS = [
    `<h4 class="text-cyan-300 font-extrabold uppercase">01. 2-Lane MOBA & Squad Controls</h4>
     <p>Command your 4-player squad across Top and Bottom lanes connected by jungle bridges.</p>
     <ul class="list-disc pl-5 space-y-1">
       <li><strong>[1–4] + Left-Click:</strong> Issue a tactical waypoint move order (3.0s cooldown).</li>
       <li><strong>[1–4] + Right-Click:</strong> Focus-fire lock onto a visible rival player or Siege Tower (5.0s cooldown).</li>
       <li><strong>[Q / W / E / R]:</strong> Switch global squad stance between ATTACK, PUSH, HOLD, and RETREAT.</li>
       <li><strong>[F] or Roster Button:</strong> Unleash a player's Class Ultimate at 100% charge.</li>
     </ul>`,
    `<h4 class="text-cyan-300 font-extrabold uppercase">02. Classes & Respawn Timers</h4>
     <p>Every squad member fills one of four tactical roles, respawning at your base Nexus 8.0s after elimination:</p>
     <ul class="list-disc pl-5 space-y-1">
       <li><strong>Vanguard:</strong> High-armor frontline tank; Ultimate <em>Aegis Firewall</em> grants 75% damage reduction + overshield.</li>
       <li><strong>Striker:</strong> Agile flanker; Ultimate <em>Phase Dash</em> blinks onto the nearest enemy for heavy burst damage.</li>
       <li><strong>Sniper:</strong> Long-range marksman; Ultimate <em>Railgun Piercer</em> snipes the lowest-HP rival anywhere on the map.</li>
       <li><strong>Tactician:</strong> Support medic emitting periodic healing pulses; Ultimate <em>Nano-Overdrive</em> heals and speeds the whole squad.</li>
     </ul>`,
    `<h4 class="text-emerald-300 font-extrabold uppercase">03. Stealth Bushes, Ambush Strikes & Overlord Boss</h4>
     <p>Cyber-foliage Stealth Bushes line Top Lane, Bottom Lane, and center bridge flanks on both maps:</p>
     <ul class="list-disc pl-5 space-y-1">
       <li><strong>Line-of-Sight Stealth:</strong> Units inside a bush turn semi-transparent and disappear from opposing radar/auto-targeting until an enemy enters the same bush, steps within close reveal radius, or the unit opens fire.</li>
       <li><strong>Ambush Strike:</strong> Firing the first shot out of stealth deals a guaranteed <strong>+35% Crit/Burst Damage</strong>.</li>
       <li><strong>Upgraded Rival AI:</strong> Injured rivals (&lt; 40% HP) sprint to active Nano-Med Stations, while rival Strikers hide in lane bushes to ambush advancing allies and Cyber-Minions.</li>
       <li><strong>Overlord Daemon:</strong> Spawns in center jungle at 45.0s for +120 Pts and a 20s +25% DMG/SPD buff.</li>
     </ul>`,
    `<h4 class="text-rose-300 font-extrabold uppercase">04. Strategy Commands & Black-Market Exploits</h4>
     <p>Play Strategy Cards from your 3-card hand during live matches. Standard commands include <strong>SNEAK UP</strong> (paths selected unit or squad into nearest Stealth Bush & holds fire for an Ambush Strike). Visit <strong>The Programmer</strong> in HQ for illegal exploits:</p>
     <ul class="list-disc pl-5 space-y-1">
       <li><strong>TELEPORT_FLANK.EXE (+30% Heat):</strong> Warps your selected unit (or squad) behind the enemy backline in their lane.</li>
       <li><strong>MINION_HIJACK.SYS (+25% Heat):</strong> Converts all active enemy Cyber-Minions to switch teams and attack their own Siege Towers.</li>
       <li><strong>TOWER_SPOOF.DLL (+35% Heat):</strong> Masks your squad's ID packets so Rival Siege Towers & Core cannot target your players for 6.0s.</li>
       <li><strong>HIVE_MIND_SYNC.BIN (+28% Heat):</strong> Forces all 4 allies to synchronize fire on the same target with zero attack delay while visibly spiking your APM waveform.</li>
     </ul>`,
    `<h4 class="text-amber-300 font-extrabold uppercase">05. Calling BS & Siege Towers</h4>
     <p>Destroy enemy Siege Towers (+150 Pts) to open a path to the Rival Nexus Core (instant knockout win). Meanwhile, monitor rival APM and Packet Integrity waveforms on the right panel. When you spot an aimbot, wallhack, lag-switch, or damage mod, slam <strong>CALL BS!</strong> to ban the cheater for +$6,000 and +120 Pts.</p>`
];

function openRulesModal(tabIdx = 0) {
    document.getElementById('rules-modal').classList.remove('hidden');
    document.querySelectorAll('.rule-tab-btn').forEach((btn, i) => {
        btn.className = i === tabIdx
            ? 'rule-tab-btn px-3 py-1.5 rounded-lg text-xs font-bold transition bg-cyan-500/20 border border-cyan-400 text-cyan-200'
            : 'rule-tab-btn px-3 py-1.5 rounded-lg text-xs font-bold transition bg-slate-900 border border-slate-800 text-slate-400 hover:text-white';
    });
    document.getElementById('rule-tab-body').innerHTML = RULE_SECTIONS[tabIdx] || RULE_SECTIONS[0];
}

function showGameOver(victory, desc) {
    document.getElementById('battle-view').classList.add('hidden');
    document.getElementById('hq-view').classList.add('hidden');
    const modal = document.getElementById('gameover-modal');
    modal.classList.remove('hidden');
    document.getElementById('gameover-title').textContent = victory ? 'CYBER-LEAGUE CHAMPIONS!' : 'SEASON TERMINATED';
    document.getElementById('gameover-title').className = victory
        ? 'text-2xl font-extrabold text-emerald-400 uppercase tracking-wider mb-2'
        : 'text-2xl font-extrabold text-rose-500 uppercase tracking-wider mb-2';
    document.getElementById('gameover-desc').textContent = desc;
    document.getElementById('gameover-stats').innerHTML = `
        <div>ROUNDS REACHED: <span class="text-cyan-400">${gameState.round} / ${gameState.maxRounds}</span></div>
        <div>MATCHES WON: <span class="text-emerald-400">${gameState.matchesWon}</span></div>
        <div>CHEATERS BANNED: <span class="text-amber-400">${gameState.bsCaughtCount}</span></div>
        <div>FINAL TREASURY: <span class="text-white">$${gameState.cash.toLocaleString()}</span></div>
    `;
}

// --- EVENT WIRING ON DOM LOAD ---
document.addEventListener('DOMContentLoaded', () => {
    setupCanvasControls();

    // Difficulty Selection
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            selectedDifficultyKey = btn.getAttribute('data-diff');
            document.querySelectorAll('.diff-btn').forEach(b => {
                b.className = b === btn
                    ? 'diff-btn p-3 rounded-xl border text-left transition bg-cyan-500/15 border-cyan-400'
                    : 'diff-btn p-3 rounded-xl border text-left transition bg-slate-900 border-slate-800 hover:border-cyan-500/50';
            });
        });
    });

    // Audio Toggles
    const toggleAudio = () => {
        AudioEngine.enabled = !AudioEngine.enabled;
        document.getElementById('menu-audio-label').textContent = `AUDIO: ${AudioEngine.enabled ? 'ON' : 'OFF'}`;
        document.getElementById('btn-hud-audio').textContent = `SFX: ${AudioEngine.enabled ? 'ON' : 'OFF'}`;
    };
    document.getElementById('btn-menu-audio').addEventListener('click', toggleAudio);
    document.getElementById('btn-hud-audio').addEventListener('click', toggleAudio);

    // Start Season & Return Menu
    document.getElementById('btn-start-season').addEventListener('click', () => {
        createFreshCampaign(selectedDifficultyKey);
        startMatch();
    });
    document.getElementById('btn-restart-game').addEventListener('click', () => {
        document.getElementById('gameover-modal').classList.add('hidden');
        createFreshCampaign(selectedDifficultyKey);
        startMatch();
    });
    document.getElementById('btn-gameover-menu').addEventListener('click', () => {
        document.getElementById('gameover-modal').classList.add('hidden');
        document.getElementById('main-menu-view').classList.remove('hidden');
    });
    document.getElementById('btn-return-menu').addEventListener('click', () => {
        if (animFrameId) cancelAnimationFrame(animFrameId);
        battle = null;
        document.getElementById('battle-view').classList.add('hidden');
        document.getElementById('hq-view').classList.add('hidden');
        document.getElementById('main-menu-view').classList.remove('hidden');
    });

    // Rule Book
    document.getElementById('btn-menu-rules').addEventListener('click', () => openRulesModal(0));
    document.getElementById('btn-open-rules').addEventListener('click', () => openRulesModal(0));
    document.getElementById('btn-close-rules').addEventListener('click', () => document.getElementById('rules-modal').classList.add('hidden'));
    document.querySelectorAll('.rule-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => openRulesModal(parseInt(btn.getAttribute('data-rule-tab'), 10)));
    });

    // Select All Squad
    const selectAll = () => {
        if (!battle) return;
        battle.selectedAllyIdx = -1;
        updateSelectionUI();
        renderAllyRoster();
    };
    document.getElementById('btn-select-all').addEventListener('click', selectAll);
    document.getElementById('btn-floating-all').addEventListener('click', selectAll);

    // Stance Buttons
    document.querySelectorAll('.stance-btn').forEach(btn => {
        btn.addEventListener('click', () => setStance(btn.getAttribute('data-stance')));
    });

    // Manual Pause
    const toggleManualPause = () => {
        if (!battle || battle.paused || battle.counterAudit.active) return;
        battle.manualPaused = !battle.manualPaused;
        document.getElementById('pause-overlay').classList.toggle('hidden', !battle.manualPaused);
        if (!battle.manualPaused) lastTimestamp = performance.now();
    };
    document.getElementById('btn-pause-match').addEventListener('click', toggleManualPause);
    document.getElementById('btn-resume-pause').addEventListener('click', toggleManualPause);

    // Tactical Timeout
    document.getElementById('btn-timeout').addEventListener('click', () => {
        if (!battle || battle.paused || battle.timeoutCharges <= 0) return;
        battle.timeoutCharges--;
        battle.paused = true;
        document.getElementById('timeout-charges').textContent = `${battle.timeoutCharges} LEFT`;
        battle.allies.forEach(a => { a.tiredness = Math.max(0, a.tiredness - 45); });
        document.getElementById('timeout-overlay').classList.remove('hidden');
    });
    document.getElementById('btn-resume-timeout').addEventListener('click', () => {
        if (!battle) return;
        battle.paused = false;
        lastTimestamp = performance.now();
        document.getElementById('timeout-overlay').classList.add('hidden');
    });

    // Counter-Audit QTE Buttons
    document.getElementById('btn-wipe-logs').addEventListener('click', handleWipeLogClick);
    document.getElementById('btn-bribe-audit').addEventListener('click', handleEmergencyScramble);

    // Deck Inspector
    document.getElementById('btn-inspect-deck').addEventListener('click', () => {
        if (!battle) return;
        const body = document.getElementById('deck-modal-body');
        body.innerHTML = gameState.deck.map(id => {
            const c = ALL_CARDS_BY_ID[id];
            return `<div class="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center">
                <div><strong class="${c.isIllegal ? 'text-rose-400' : 'text-cyan-300'}">${c.name}</strong><div class="text-slate-400 text-[11px]">${c.desc}</div></div>
            </div>`;
        }).join('');
        document.getElementById('deck-modal').classList.remove('hidden');
    });
    document.getElementById('btn-close-deck').addEventListener('click', () => document.getElementById('deck-modal').classList.add('hidden'));

    // Call BS Modal
    document.getElementById('btn-call-bs').addEventListener('click', openBSModal);
    document.getElementById('btn-close-bs').addEventListener('click', () => {
        document.getElementById('bs-modal').classList.add('hidden');
        if (battle) { battle.paused = false; lastTimestamp = performance.now(); }
    });
    document.getElementById('btn-cancel-bs').addEventListener('click', () => {
        document.getElementById('bs-modal').classList.add('hidden');
        if (battle) { battle.paused = false; lastTimestamp = performance.now(); }
    });
    document.getElementById('btn-submit-bs').addEventListener('click', submitBSAccusation);

    // HQ Tabs & Next Round
    document.querySelectorAll('.hq-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            gameState.hqTab = btn.getAttribute('data-hq-tab');
            renderHQTab();
        });
    });
    document.getElementById('btn-start-next-round').addEventListener('click', startMatch);

    // Keyboard Hotkeys
    document.addEventListener('keydown', (e) => {
        if (!battle) return;
        const k = e.key.toLowerCase();
        if (battle.counterAudit.active && e.code === 'Space') {
            e.preventDefault();
            handleWipeLogClick();
            return;
        }
        if (k === '1' || k === '2' || k === '3' || k === '4') {
            const idx = parseInt(k, 10) - 1;
            battle.selectedAllyIdx = (battle.selectedAllyIdx === idx) ? -1 : idx;
            updateSelectionUI();
            renderAllyRoster();
        } else if (k === 'escape') {
            selectAll();
        } else if (k === 'q') {
            setStance('ATTACK');
        } else if (k === 'w') {
            setStance('PUSH');
        } else if (k === 'e') {
            setStance('HOLD');
        } else if (k === 'r') {
            setStance('RETREAT');
        } else if (k === 'f') {
            const targetIdx = battle.selectedAllyIdx !== -1
                ? battle.selectedAllyIdx
                : battle.allies.findIndex(a => a.hp > 0 && a.ultCharge >= 100);
            if (targetIdx !== -1) triggerUnitUltimate(targetIdx);
        } else if (k === 'p') {
            toggleManualPause();
        }
    });
});
