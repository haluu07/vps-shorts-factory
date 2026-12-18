# Script Schema & Available 2D Environments Reference

## Available Environments (`18` Studio Scenes)

### Watchtower / Mountain Pass Set (13)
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

### Railway / Night Train Set (5)
- `rainy_station_platform`: Midnight rainy train platform (`GA ĐÈO CẢ · TÀU SỐ 7`), parked night train carriage, puddles.
- `train_carriage_interior`: Gently swaying passenger train interior, rushing night pine window (`windowRect` supporting `behind_window: true`), `TOA 07` plaque, sleeper bench.
- `train_vestibule_door`: Steel vestibule between carriages, `TOA 8 · CẤM QUA` stencil, sliding bulkhead door (`door_open: "opening" | "open"`).
- `train_ghost_carriage`: Abandoned dim Carriage 8, cracked windows, inspection locker (`clue_revealed: true`).
- `dawn_coastal_station`: Morning sunrise over coastal rails, stone memorial + departure lamp.

## Character DNA Catalog
- `hair_style`: `spiky_wind`, `swept_mature`, `bob_wavy`, `parted_youth`, `bun_pin`, `slick_short`, `long_ghost`, `hoodie_up`, `conical_hat`, `curly_puff`, `buzz_grey`
- `outfit_style`: `ranger_jacket`, `flannel_vest`, `coat_scarf`, `open_jacket`, `dark_shirt_buttons`, `ao_ba_ba`, `raincoat`, `shroud_robe`
- `prop`: `radio`, `flashlight`, `lantern`, `umbrella`, `notebook`, `cane`, `incense`, `shovel`, `null`
- `expression`: `neutral`, `tired`, `skeptical`, `worried`, `sigh_closed`, `stern`, `eerie_smile`, `shocked`, `terrified`, `relieved`, `ghost_stare`
- `action`: `idle`, `walk`, `knock`, `point`, `reach`, `tremble`, `lean_in`, `look_around`
- `sfx`: `none`, `midnight_chime`, `bell`, `knock_2`, `knock_3`, `knock_2_silence`, `heartbeat`, `stinger`, `creak`, `shovel_dig`, `crickets_night`, `thunder_distant`, `thunder_crack`, `radio_burst`, `glass_shatter`
