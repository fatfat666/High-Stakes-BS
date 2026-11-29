 High Stakes BS: Cyber-League Manager — v0.8 Update Plan

## 1. Critical Fixes & Code Hygiene (Immediate Priority)
* **Complete the Rule Book (`RULE_SECTIONS`):** Currently, the Rule Book UI has 5 tabs (`01. 2-Lane MOBA & Controls`, `02. Classes & Revives`, `03. Fatigue & Timeouts`, `04. Strategy & Black Market`, `05. Calling BS & Turrets`), but the `RULE_SECTIONS` array only has 2 entries (`index 0` and `1`), causing tabs `03`–`05` to throw an undefined error when clicked. Populate all 5 sections accurately.
* **Fix Stale Property Reference in `setSquadStance`:** `setSquadStance` resets `u.focusNodeId = null` instead of `u.focusTowerId = null`. Updating this ensures stance changes cleanly break tower/core focus locks.
* **Version Tag Sync:** Update title headers, menu badges, and code comments consistently from `v0.6`/`v0.7b` to `v0.8`.

---

## 2. Core Gameplay & 2-Lane MOBA Depth
* **Neutral Jungle Boss ("OVERLORD DAEMON"):**
  * Place a neutral objective in the center of the map (`x: 0.50, y: 0.50`) that spawns at the `60.0s` mark.
  * Whichever team lands the final blow gains **+250 Score** and a 12-second **Daemon Baron Buff** (+25% Damage & empowering nearby Cyber-Minions).
  * Creates high-stakes mid-match rotations through the central bridges.
* **Active Class Ultimate Abilities (Hotkey `[F]` or Roster Button):**
  * Each player charges an Ultimate meter by dealing/taking damage:
    * **Vanguard:** *Aegis Firewall* — Projects a temporary energy shield blocking enemy projectiles for 3.5s.
    * **Striker:** *Phase Dash* — Teleports short distance toward cursor/target and resets attack cooldown.
    * **Sniper:** *Railgun Piercer* — Fires a high-velocity beam hitting all enemies in a line and ignoring cover.
    * **Tactician:** *Nano-Overdrive* — Instant AoE burst heal + cleanses `slowTimer` and `stunTimer`.
* **Minimap & Fog of War Toggle (Optional Circuit Modifier):**
  * Add a toggleable "Fog of War" modifier on *High-Stakes Underground* difficulty where enemies in the opposite lane are dimmed unless an ally, tower, or minion has vision.

---

## 3. Anti-Cheat & "High Stakes BS" Mechanics
* **Visual Telemetry Clues on the Canvas:**
  * Make rival cheats slightly more readable for eagle-eyed managers without needing to click every unit:
    * `WALLHACK`: Projectile beams visibly pass straight through intact cover barriers instead of shattering them.
    * `REGEN_HACK`: Faint green/crimson `+` particles emit from the enemy unit even when no Tactician pulse occurs.
    * `AIMBOT`: Snappy instant-turn laser sights and rapid burst cadence.
* **Counter-Audit Defense Mini-Event:**
  * When Rival Suspicion hits `100%`, instead of an immediate automatic forfeit, give the player a 3-second **"WIPE LOGS / SPOOF PACKETS"** QTE or allow spending **$5,000 + 1 Timeout Charge** to bribe/scramble the referee audit once per match.

---

## 4. Locker Room HQ & Progression Upgrades
* **Deck Builder / Card Removal ("Shredder"):**
  * Allow players in the *Rival Coach Shop* or *Programmer* tab to pay **$2,000** to permanently remove bloated or unwanted cards from `state.deck`, enabling tighter deck-cycling builds.
* **Player Training & Synergy Traits:**
  * Add 1-click individual training drills in Tab 1 (*Roster & Classes*) to boost `Reaction` or `Game Sense` at the cost of cash and `+15% Tiredness`.
  * Add **Duo Synergies** (e.g., deploying *Vanguard + Sniper* in the same lane grants +10% Sniper range; *Striker + Tactician* grants +10% move speed).
* **Season Bracket & Rival Coach Personas:**
  * Give each of the 8 rival teams a distinct AI coach personality (e.g., *Aggressive Pusher*, *Heavy Cheater*, *Defensive Turtle*, *Trigger-Happy BS Caller*) shown on a pre-match scouting card.

---

## 5. Audio, Visual Polish & UX
* **Expanded Web Audio Synthesizer:**
  * Add distinct procedural sound effects for laser fire, tower explosions, minion waves, ultimate activations, and a tense heartbeat pulse when Rival Suspicion exceeds `75%`.
* **Floating Combat Text:**
  * Render crisp floating numbers on the canvas for critical hits (`CRIT!`), heals (`+55`), and `EVADED` triggers.
* **Match Pause (`[P]` Key) & Speed Toggle (`1x` / `1.5x`):**
  * Add a clean tactical pause button and optional fast-forward toggle in the top scoreboard HUD.
