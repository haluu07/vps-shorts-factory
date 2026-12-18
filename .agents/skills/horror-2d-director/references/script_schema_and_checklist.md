# Script Schema & Available 2D Environments Reference

## Available Environments (`20` Studio Scenes — Strictly Isolated by `story_theme`)

### Watchtower / Mountain Pass Set (13 — `"story_theme": "watchtower"`)
- `intro_title_card`: Animated midnight skyline title screen (`title_eyebrow`, `title_main`, `title_sub`).
- `misty_pine_pass`: Mountain pass asphalt road, moon, KM 47 post, reflector bollards.
- `exterior_porch_rain`: Exterior watchtower porch, closed right door (`0.62W..0.84W`), shimmering floor puddles (`0.25W..0.58W`).
- `window_peek_inside`: Interior looking at left rain-streaked glass window (`windowRect`) + closed bolted right door. Supports `behind_window: true`.
- `door_opening_entry`: Interior entryway with swinging door + silver rain-light floor spill (`door_open: "opening" | "open"`).
- `guard_post_interior`: Main cabin room with panoramic pine window, clock, swaying bulb (`bulb_broken: true`).
- `guard_post_desk`: Foreground duty desk occlusion (`behindDesk`), torn logbook, mug, VHF 14.2 MHz radio (`radio_static_fx`, `radio_battery_out`).
- `guard_post_bedroom_door`: Inner bunkroom door ajar + calendar & floor spill.
- `guard_post_floor_dry`: Low-angle bone-dry floorboards + glowing cast-iron kerosene stove (`footY = 0.875H`).
- `guard_post_clock_wall`: East wall with KM 47 topo map & brass pendulum clock (`clock_revealed: true`).
- `guard_post_storm_breach`: Climax shattered storm window + flying torn papers.
- `mountain_ravine_storm`: Cliff hairpin, broken guardrail, foggy abyss headlights, lightning.
- `dawn_memorial_pass`: Blue-gold sunrise, pine pass, grounded stone memorial + incense, solar blinker.

### Railway / Night Train Set (8 — `"story_theme": "railway"`, 0% pine/cabin leakage)
- `intro_title_card` (`title_theme: "railway"`): Coastal viaduct steel bridge + illuminated locomotive & 3 coaches with headlight beam.
- `station_ticket_hall`: Midnight concrete waiting hall, barred amber `PHÒNG VÉ` booth, `TÀU SỐ 7 · 23:50` timetable, tiled floor, grounded bench, glass exit door.
- `rainy_station_platform`: Concrete Ga Đèo Cả facade + iron canopy pillars + teal-gold docked passenger coach + wet platform puddles.
- `train_carriage_interior`: Brushed steel/aluminum coach walls, luggage rack, rounded aluminum window with navy curtains & speeding utility poles (`windowRect` supporting `behind_window: true`), `TOA 07 · GHẾ 12`, burgundy aisle carpet.
- `train_vestibule_door`: Riveted steel vestibule, `TOA 8 · CẤM QUA` placard, sliding bulkhead door revealing receding dark perspective metal corridor (`door_open: "opening" | "open"`).
- `train_ghost_carriage`: Cold desaturated steel carriage, cracked rounded storm window, broken seat, inspection locker (`clue_revealed: true`).
- `railway_cliff_storm`: Mountain cliff ballast, twin curved rails emerging from stone tunnel portal `HẦM KHE ĐÁ`, snapped viaduct railing, ravine train lights.
- `dawn_coastal_station`: Calm coastal ocean & headland sunrise over converging twin steel rails & sleepers, stone memorial + semaphore.

## Character DNA Catalog
- `hair_style`: `spiky_wind`, `swept_mature`, `bob_wavy`, `parted_youth`, `bun_pin`, `slick_short`, `long_ghost`, `hoodie_up`, `conical_hat`, `curly_puff`, `buzz_grey`
- `outfit_style`: `ranger_jacket`, `flannel_vest`, `coat_scarf`, `open_jacket`, `dark_shirt_buttons`, `ao_ba_ba`, `raincoat`, `shroud_robe`
- `prop`: `radio`, `flashlight`, `lantern`, `umbrella`, `notebook`, `cane`, `incense`, `shovel`, `null`
- `expression`: `neutral`, `tired`, `skeptical`, `worried`, `sigh_closed`, `stern`, `eerie_smile`, `shocked`, `terrified`, `relieved`, `ghost_stare`
- `action`: `idle`, `walk`, `knock`, `point`, `reach`, `tremble`, `lean_in`, `look_around`
- `delivery`: `hook_dramatic`, `storyteller`, `conversational`, `stern`, `urgent`, `whisper_eerie`, `ghost`, `radio_static`
- `sfx`: `none`, `midnight_chime`, `bell`, `knock_2`, `knock_3`, `knock_2_silence`, `heartbeat`, `stinger`, `creak`, `shovel_dig`, `crickets_night`, `thunder_distant`, `thunder_crack`, `radio_burst`, `glass_shatter`
