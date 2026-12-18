# Script Schema & Available 2D Environments Reference

## Available Environments (`90` Studio Scenes — Strictly Isolated by `story_theme`)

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

### 10 Overnight Isolated Horror Sets (70 New Envs — ZERO Watchtower/Railway Overlap)
- `"weigh_station"` (Trạm cân xe tải KM 18): `intro_title_card` (`title_theme: "weigh_station"`), `weigh_highway_night`, `weigh_scale_pad`, `weigh_booth_window`, `weigh_booth_entry`, `weigh_control_console`, `weigh_truck_cargo`, `weigh_dawn_highway`.
- `"laundromat_24h"` (Tiệm giặt sấy tự động 24h): `intro_title_card` (`title_theme: "laundromat_24h"`), `laundry_rainy_street`, `laundry_glass_front`, `laundry_door_entry`, `laundry_washer_row`, `laundry_folding_counter`, `laundry_back_boiler`, `laundry_dawn_street`.
- `"basement_b4"` (Hầm gửi xe chung cư cũ): `intro_title_card` (`title_theme: "basement_b4"`), `b4_ramp_entrance`, `b4_guard_booth_window`, `b4_barrier_gate`, `b4_pillar_corridor`, `b4_elevator_lobby`, `b4_phantom_level_b5`, `b4_dawn_courtyard`.
- `"cold_flower_vault"` (Kho lạnh hoa tươi -4°C): `intro_title_card` (`title_theme: "cold_flower_vault"`), `flower_market_rain`, `coldroom_viewport`, `coldroom_heavy_door`, `coldroom_aisle_shelves`, `coldroom_packing_desk`, `coldroom_deep_freezer`, `flower_market_dawn`.
- `"night_swimming_pool"` (Hồ bơi trong nhà đóng cửa sau 23h — Làn 6): `intro_title_card` (`title_theme: "night_swimming_pool"`), `pool_rainy_entrance`, `pool_office_window`, `pool_locker_door`, `pool_lane_six`, `pool_pump_console`, `pool_deep_drain`, `pool_dawn_deck`.
- `"midnight_cinema"` (Rạp chiếu phim suất 0h): `intro_title_card` (`title_theme: "midnight_cinema"`), `cinema_rainy_marquee`, `cinema_projection_glass`, `cinema_auditorium_door`, `cinema_red_seats`, `cinema_projector_room`, `cinema_cursed_screen`, `cinema_dawn_lobby`.
- `"mannequin_workshop"` (Xưởng đúc ma-nơ-canh đêm): `intro_title_card` (`title_theme: "mannequin_workshop"`), `workshop_alley_rain`, `workshop_glass_partition`, `workshop_roller_door`, `workshop_mannequin_floor`, `workshop_sculpt_table`, `workshop_storage_attic`, `workshop_dawn_yard`.
- `"black_rock_lighthouse"` (Hải đăng Đảo Đá Đen): `intro_title_card` (`title_theme: "black_rock_lighthouse"`), `lighthouse_cliff_sea`, `lighthouse_porthole_view`, `lighthouse_iron_hatch`, `lighthouse_lantern_room`, `lighthouse_spiral_desk`, `lighthouse_sea_cave`, `lighthouse_dawn_ocean`.
- `"midnight_barbershop"` (Tiệm cắt tóc gội đầu sau 0 giờ): `intro_title_card` (`title_theme: "midnight_barbershop"`), `barber_foggy_alley`, `barber_shop_window`, `barber_glass_door`, `barber_mirror_chairs`, `barber_counter_drawer`, `barber_dark_backroom`, `barber_dawn_alley`.
- `"foggy_river_ferry"` (Bến phà sông đục sương mù): `intro_title_card` (`title_theme: "foggy_river_ferry"`), `ferry_muddy_pier`, `ferry_wheelhouse_window`, `ferry_cabin_door`, `ferry_open_deck`, `ferry_engine_desk`, `ferry_lower_hull`, `ferry_dawn_riverbank`.

## Character DNA Catalog
- `hair_style`: `spiky_wind`, `swept_mature`, `bob_wavy`, `parted_youth`, `bun_pin`, `slick_short`, `long_ghost`, `hoodie_up`, `conical_hat`, `curly_puff`, `buzz_grey`
- `outfit_style`: `ranger_jacket`, `flannel_vest`, `coat_scarf`, `open_jacket`, `dark_shirt_buttons`, `ao_ba_ba`, `raincoat`, `shroud_robe`
- `prop`: `radio`, `flashlight`, `lantern`, `umbrella`, `notebook`, `cane`, `incense`, `shovel`, `null`
- `expression`: `neutral`, `tired`, `skeptical`, `worried`, `sigh_closed`, `stern`, `eerie_smile`, `shocked`, `terrified`, `relieved`, `ghost_stare`
- `action`: `idle`, `walk`, `knock`, `point`, `reach`, `tremble`, `lean_in`, `look_around`
- `delivery`: `hook_dramatic`, `storyteller`, `conversational`, `stern`, `urgent`, `whisper_eerie`, `ghost`, `radio_static`
- `sfx`: `none`, `midnight_chime`, `bell`, `knock_2`, `knock_3`, `knock_2_silence`, `heartbeat`, `stinger`, `creak`, `shovel_dig`, `crickets_night`, `thunder_distant`, `thunder_crack`, `radio_burst`, `glass_shatter`

## Scene-level story effects (themed movies)
- `flashback: true` + `flashback_label: "10 NĂM TRƯỚC · 01:18"`: old-film look (desaturated sepia, grain, scratches, flicker, vignette, corner label). Use 3-5 consecutive scenes to SHOW a past incident; enter with `dip_black`/`flash_white`, return with `crossfade`/`dip_black` to the exact pre-flashback location. Past people are living characters with `_xua` char_ids.
- `rule_card: {"number": 1|2|3, "kind": "rule"|"violation", "text": "<=78 chars"}`: dim + slam + camera shake + hazard bars + typed text, then collapses to a pulsing red plaque. Pair with `sfx: stinger`, `lead_pause: 0.9` (rule) or `transition: flash_white` (violation). One card per scene; never inside a flashback.
- `through_door: true` (door entry), `behind_window: true` (chest-up bust framing).

