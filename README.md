# Nitro Surge Fighters

Pixel-art fighting game playable in the browser (PC and mobile in landscape).

## Play locally
Serve this folder over HTTP, then open its local address in a browser to view the responsive home page. Select **START GAME** to open the game in `play-nsf.html`. The five YouTube gameplay clips and the world-record panels are part of the home page. The game needs an HTTP server to load its scripts, images, and other resources correctly; do not open either HTML page directly with `file://`.

## Launch on mobile
Open the game from the home page and rotate the phone to landscape. The game shows **ALLOW SCREEN ROTATION** first; **CONTINUE** appears only after the landscape view stabilizes. If you rotate back to portrait during play, the gate appears again. The phone’s operating system performs the rotation.

## Mobile controls (landscape)
- Stick: move · up = jump (forward/back = roll) · down = crouch · down + back = low block · back = block
- Y: punch · B: kick · A: fireball (hold 2 s for a MAX fireball, 1 s when energy is 80% or less) · X: counter
- Forward + Y: long punch · Forward + B: long kick
- Down + Y: rising uppercut · Down + B x3: low kicks, the 3rd knocks down
- Up + A: uppercut · Back + A: tornado kick x4 (4 hits in a row knock down, each spin can be countered)
- Air + A: spin kick
- X just before a hit: counter (flash, foe in slow motion 1 s). Then close to him: Y = overhead slam, B = rolling throw
- Combos while the foe is stunned: Y Y B B · B B Y Y · Y Y B A · B B Y A — the 4th hit is on fire and knocks him down
- START: pause (continue, move list, character select)

## PC controls
- Arrows: move · J: punch · K: kick · L: special · Space: counter · Enter: start/confirm · Esc: back

## Phone controllers (2 players on PC)
On the character select screen (PC), scan the left QR code for Player 1 and the right one for Player 2.
Each phone opens `controller.html` (stick + Y/X/B/A + START) and talks to the PC directly through WebRTC (PeerJS).
When Player 2's phone is connected, Player 2 picks the second fighter and plays instead of the CPU.

## Game modes
- **Arcade**: nine fights in a fixed order (Hiro, Axel, Zephyr, Nyx, Kael, Vesper, Grog, GRANY-T, Lord Vane) with bonus stages: Punching Ball after Axel, Cyber Cab before Kael, Basket Brawl after Vesper.
- **V.S.**: local (CPU, second player, phone controllers) or online rooms (ONLINE BATTLE).
- **Special Modes** (unlocked with Nitro Coins, each one can be tried once for free): Cyber Cab Smash, Punching Ball, Basket Brawl, Beat Them All. Purchases and free trials belong to the player account.
- **Nitro Coins**: earned by winning Arcade fights and at the end of every bonus stage (the score is converted, then collected with the YOU EARNED card), +500 for beating a world record, +100 for creating a player name and +100 for adding an email.
- On the character select screen (6 × 2 grid), A on a fighter opens the skin choice (left/right), A again confirms. The four new fighters on the right are locked: each one costs 5,000 Nitro Coins and is unlocked for the player account. The first one is **GRANY-T** (Y, Y, Y: the 3rd hit is a rolling pin · forward + Y: rolling pin · hold Y: thunder rolling pin · A: apple grenade · hold A: mega apple bomb · back + A: laser cannon · hold back + A: plasma orb · hold X then A: rocket dash · up + A: mini-rocket boost · jump + A: apple drop · jump + down + A: ground smash).

The game version (`v1.0.<n>`) is shown under the icon on the mobile start screen.
