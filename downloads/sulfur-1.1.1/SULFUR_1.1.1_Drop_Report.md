# SULFUR 1.1.1 — Complete Drop Statistics

Extracted directly from the local game install (Unity 6 `6000.3.22f1`, build **1.1.1**, Full mode). Data is from the addressable asset bundles and decompiled gameplay assemblies; rates are computed from the game's own weighted-selection code.

## Headline numbers

- **208** LootTable assets, **5,165** entries, **894** distinct item assets that can appear in at least one table.
- Total raw table weight: **235,177**. After the Full-build `AllowedInGame` filter: **235,144** effective weight; **2,794** is null/no-drop weight; **33** weight (9 entries) is filtered out in 2 tables.
- **32** Endless cards are drawable. Their pool has total weight **3,100**: **30** cards at weight 100 and **2** cards at weight 50. 11 more database entries are not implemented and can never be drawn.
- Default Endless draft: **2 random cards + Pass + Reroll**. Choice-draw upgrades lift the random offers to 3 or 4.
- Cards are awarded at XP thresholds (`baseXP=50`, `xpSteepness=1.0105`), not rolled from enemy loot.
- **72** UnitSOs have organ-bearing hitboxes (**601** hitboxes, **42** organ items). Organ drops are separate from LootTables and are enumerated in the Organ sheets/CSVs.

## Endless mode card drop rates

`Chance in N` is the probability that a specific card appears at least once when N cards are drawn from the available pool, without replacement, one draft at a time. The full 32-card pool is used for these numbers (no banishes or one-time uses removed yet). A single draw would use the weight share column.

| Card | Key | Weight | Weight share | 2 offers | 3 offers | 4 offers | One-time? |
|---|---|---:|---:|---:|---:|---:|---|
| Allies (random, x5) | `Card_SummonRandomAllies` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Ally (random) | `Card_SummonAlly` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Ammo Gain Increase | `Card_AmmoGain` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Common Chest | `Card_SummonCommonChest` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Cooking Station | `Card_SummonCooking` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Double Damage | `Card_DoubleDamage` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | Yes |
| Escape | `Card_Escape` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | Yes |
| Full Health | `Card_FullHealth` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Gear Chest | `Card_GearChest` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Increase XP | `Card_XpIncrease` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Max Health | `Card_MaxHP` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Melee Damage | `Card_MeleeDamage` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Melee Experience | `Card_MeleeXP` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | Yes |
| Movement Speed | `Card_MoveSpeed` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| NPC (random vendor) | `Card_SummonNPC` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Ammo (500) | `Card_RandomAmmo` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Enchantment | `Card_RandomEnchantment` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Gear | `Card_RandomGear` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Oil | `Card_RandomOil` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Service Station | `Card_SummonRandomService` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Storage | `Card_SummonRandomStorage` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Trinket | `Card_RandomTrinket` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Random Weapon | `Card_RandomWeapon` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Receive 3x Items | `Card_SeveralItems` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Repair All | `Card_RepairAll` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Shard Pull Range | `Card_XpRange` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Specific Item (random item) | `Card_SpecificItem` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Thorns | `Card_Thorns` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Valuable Gear | `Card_ValuableGear` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Weapon Chest | `Card_WeaponChest` | 100 | 3.2258% | 6.4499% | 9.6720% | 12.8923% | No |
| Indestructible | `Card_Indestructible` | 50 | 1.6129% | 3.2522% | 4.9194% | 6.6158% | Yes |
| Infinite Ammo | `Card_InfiniteAmmo` | 50 | 1.6129% | 3.2522% | 4.9194% | 6.6158% | No |

**Key rates.** The 30 weight-100 cards each have a 3.2258% single-draw share and a 6.4499% chance to appear in the default 2-card offer. The two weight-50 cards (`Card_Indestructible`, `Card_InfiniteAmmo`) have a 1.6129% single-draw share and a 3.2522% chance in the default 2-card offer. With the maximum 4-card offer those become 12.8923% and 6.6158% respectively.

**One-time-use cards:** Double Damage, Indestructible, Melee Experience and Escape are removed from the run pool after being picked. Banishing a card removes it for the rest of the run, which raises every remaining card's share. Those effects are not included in the table above.

**Not drawable.** These 11 entries exist in `CardRewardDatabase.allCards` but are not in `implementedCardKeys` (weight 100 each in the asset, but 0% effective draw rate): `Card_Bonanza`, `Card_Chonk`, `Card_ExplodableBarrels`, `Card_Honor`, `Card_Inflation`, `Card_Lifesteal`, `Card_Raptor`, `Card_SlowMotion`, `Card_TheOoze`, `Card_Volatile`, `Card_WeaponTypeBuff`.

**Always-present cards.** `Card_Pass` ("Get Stamps!", grants 1 stamp) and `Card_Reroll` ("New choices!", consumes a reroll) are static cards instantiated alongside the random offers; they are not part of the weighted pool.

**Card XP cadence.** Draft N needs `50 × 1.0105^(N-1)` XP since the last draft. The 1st draft is at 50 XP, the 2nd at 50.525, the 3rd at 51.055, the 4th at 51.591, the 5th at 52.133, etc. Excess XP at a threshold is discarded. See the `Endless XP Thresholds` sheet for 50 drafts.

### What each card pays out

Items from `SpawnFromLootTable` cards are rolled from the referenced table (one item, or 3 copies for "Receive 3× Items"). All per-item card chances are in the `Card Pools` sheet. Pools that are not loot tables are uniform among available entries.

| Card | Reward source | Entries / pool | Notes |
|---|---|---:|---|
| `Card_RandomAmmo` | 6 ammo boxes | 6 | Uniform; 500 of the chosen type |
| `Card_RandomEnchantment` | `Loot_Full_Global_Enchantments` | 53 |  |
| `Card_RandomGear` | `Loot_Demo_Global_Armor` | 25 |  |
| `Card_RandomOil` | `Loot_Full_Global_Oils` | 258 |  |
| `Card_RandomTrinket` | `CryptRewardLoot_Full_Trinkets` | 17 |  |
| `Card_RandomWeapon` | `Loot_Weapons_Desert` | 61 |  |
| `Card_SeveralItems` | `Loot_Endless_Multiplethings` | 223 |  |
| `Card_SpecificItem` | `Loot_Global_Everything` | 744 |  |
| `Card_GearChest` | `Loot_Full_Global_Armor` | 98 | inside Chest (Armor) |
| `Card_SummonAlly` | 39-unit ally bucket | 39 | 1 random ally |
| `Card_SummonCommonChest` | `Loot_Full_Global_Scavenge` | 216 | inside Chest (Hidden Usables) |
| `Card_SummonCooking` | station/storage item pool | - |  |
| `Card_SummonNPC` | 12-NPC vendor bucket | 12 | Already-spawned vendors are excluded |
| `Card_SummonRandomAllies` | 39-unit ally bucket | 39 | 5 independent random allies |
| `Card_SummonRandomService` | station/storage item pool | - | locked entries are skipped until unlocked |
| `Card_SummonRandomStorage` | station/storage item pool | - | locked entries are skipped until unlocked |
| `Card_WeaponChest` | `Loot_Weapons_Desert` | 61 | inside Chest (Weapons) |
| `Card_ValuableGear` | `Loot_Endless_ValuableGear` | 66 |  |

## Global drop mechanics

- **Normal / Endless kill loot roll:** 35% (`chanceForLoot` = `chanceForLootEndless` = 0.35). Breakables roll 50%.
- **Bonus-loot check:** `1d20 + diceRollBonus + floor(luck×0.5) >= 21`. With bonus points B, this is `min(B,20)×5%`; at B=0 it never triggers. A bonus roll uses the type weights below. The `diceRollBonus` comes from the unit; luck comes from player stats.
- **If no bonus loot triggers:** a non-melee kill has a 25% chance to roll the environment's scavenge table and otherwise drops coin/helper ammo. A melee kill has a 95% chance of rubber-band ammo and otherwise coin/ammo. No bonus means no armor/weapon/gadget table.
- **Breakable follow-up:** after the 50% roll, 50% of successes go to coin/ammo and 50% to the non-bonus type decision (ammo vs scavenge).
- **Global scavenge table:** the game rolls 0–99 and uses `Loot_Full_Global_Scavenge` when roll ≤ 5, i.e. **6%** of scavenge selections, not 5%. Other 94% use the current environment's scavenge table. In Endless both tables are the same.
- **Boss-fight flag:** when active, a bonus roll gives a 1/3 ammo table and a 2/3 scavenge table instead of the normal type decision.
- **Per-item kill multipliers (no bonus):** normal non-melee kill = `0.35×0.25 = 8.75%` of the environment scavenge table's conditional item chance. Breakable scavenge = `0.5×0.5×(1200/1700) = 17.6471%` of the table chance; each specific ammo box = `0.5×0.5×(500/1700)/6 = 1.2255%`.
- **Per-item bonus multiplier:** `0.35 × (min(B,20)/20) × type-table share × table conditional chance`. The type-table shares are below.
- **Extra ammo roll:** after the main kill loot logic, each non-breakable kill has an independent **5%** (`ammoDropChance`) chance to spawn one item from the 6-entry `Loot_Full_Global_Ammo` table; that is **0.8333%** per ammo box per non-breakable kill. Breakables do not roll this branch.
- **Chests/containers:** every serialized `Container.specificTable` reference points to `Loot_Global_Everything`. Containers without one receive their table at runtime through `OnTriggerSpawnChest` (the environment weapons/scavenge/armor table, according to the room setting). The old per-chest `Chest_Equipment*` tables from 0.14.9 are not present in 1.1.1.

| Bonus-loot type | Weight | Base share (no cooldowns) |
|---|---:|---:|
| Armor | 40 | 33.3333% |
| Weapon | 20 | 16.6667% |
| Gadget | 20 | 16.6667% |
| Attachment | 15 | 12.5000% |
| Enchantment | 5 | 4.1667% |
| Enchantment Oil | 10 | 8.3333% |
| Valuable | 10 | 8.3333% |

Non-bonus / breakable type decision: Ammo 500 weight = **29.4118%**, Scavenge 1200 weight = **70.5882%**. The stored `weightQuestItems=10` is not used by this decision in the current build.

**Drop cooldowns** (after a successful item of that type): Armor 180s, Weapon 360s, Gadget 60s, Attachment 360s, Enchantment 360s, Valuable 360s, Quest 3600s. They remove a type from the bonus type decision until the cooldown expires.

**Organs:** not LootTables. On a hit to a dead enemy hitbox with a non-melee attack, each hitbox has a 1/12 chance to spawn one whole organ, chosen uniformly from that hitbox's `organItems`; it can only happen once per hitbox. Melee cannot drop organs. The `alwaysSpawnOrgans` enchantment guarantees it. A failed whole-organ roll can trigger 1/3 broken-mesh gore (1–3 gibs), but that is a visual gore event, not an item pickup. The organ is spawned through the normal pickup system.

### Organ drops (enumerated per unit)

The per-unit data comes from the `Hitmesh.hitShapes` arrays on enemy prefabs. Hitboxes were deduplicated by UnitSO and hitbox ID; 31 hitmesh components with no owner had no organ data and are excluded. 72 UnitSOs have organ-bearing hitboxes: 601 hitboxes in total, 42 distinct organ items. The hitbox-count distribution is 9 hitboxes on 50 units, 7 on 18, 6 on 2, 3 on 1, and 10 on 1 (Assassin).

If every organ-bearing hitbox on a body is hit once, the probability of at least one organ is `1-(11/12)^n`, where n is the number of organ-bearing hitboxes: 22.97% for 3, 40.67% for 6, 45.61% for 7, 54.30% for 9, and 58.11% for 10 hitboxes. The expected number of organs is n/12. Per-hitbox per-item probability is `1/(12×m)`, where m is the number of organ items in that hitbox. These assume independent rolls and one hit per hitbox; repeated hits on the same hitbox have no further organ chance after that hitbox has dropped one.

That per-item chance is not a weighted LootTable: organs from a hitbox are uniform. Hitbox part also determines damage multiplier (Eye 1.5×, Head 1×, Thorax 0.75×, Body 0.5×, Arm 0.25×, Leg 0.25×), which is why aiming at the eye is useful for eye organs. In addition, one disable-on-hit hitmesh can drop **Bone** from a **Skeleton** at 1/12 per disable event (`Hitmesh.HandleDisableOnHit`).

Full per-unit summaries: `csv/organ_drops_by_unit.csv`; per-hitbox per-item chances: `csv/organ_drops_by_hitbox.csv`; per-unit per-item chances if every hitbox is hit once: `csv/organ_drops_by_unit_item.csv`; disable events: `csv/organ_drops_on_disable.csv`. The workbook has Organ Units, Organ Hitboxes, Organ Unit Items and Organ On-Disable sheets.

## All loot tables

Category counts are below; the full per-entry probabilities are in `csv/loot_table_entries.csv` and the `Loot Tables` sheet of the workbook. The appendix at the end lists all 208 tables with entry counts and effective weights.
| Category | Tables | Entries | Effective weight |
|---|---:|---:|---:|
| Ammo | 1 | 6 | 6 |
| Armor | 11 | 1024 | 101,754 |
| Body parts | 1 | 6 | 8 |
| Boss loot | 7 | 221 | 6,709 |
| Boss projectile | 3 | 17 | 1,433 |
| Cash register | 1 | 1 | 1,000 |
| Chest | 2 | 38 | 856 |
| Crypt reward | 2 | 20 | 120 |
| Debug/test | 1 | 8 | 1,130 |
| Endless | 2 | 289 | 26,978 |
| Enemy-specific legacy | 1 | 0 | 0 |
| Food (Castle) | 1 | 15 | 75 |
| Global (Demo/legacy) | 5 | 229 | 2,718 |
| Global (Full) | 10 | 740 | 6,061 |
| Global everything | 2 | 985 | 32,199 |
| Loose loot | 117 | 345 | 8,490 |
| Other | 2 | 179 | 209 |
| Scavenge | 11 | 435 | 8,464 |
| Seasonal | 3 | 20 | 20 |
| Special object | 3 | 5 | 77 |
| Stamp | 1 | 1 | 1 |
| Valuables | 11 | 19 | 18 |
| Weapons | 10 | 562 | 36,818 |

**Tables where a roll can yield no item** (null entry weight > 0): `LooseLoot_EMPTY_1Slot` (100.00%), `LooseLoot_EMPTY_4Slots` (100.00%), `LootTable_Chair` (92.59%), `CousinProjectileGround` (88.50%), `TestGround` (88.50%), `Loot_Scavenge_ForestTallgrass` (74.63%), `LooseLoot_Organs_Goblin` (52.63%), `CousinProjectileAir` (50.00%), `CastleFood` (6.67%), `Loot_Demo_Global_Scavenge` (0.65%).

**Filtered entries in Full mode** (AllowedInGame=false, shown with 0% and `AllowedInFullGame=No`): 8 oils in `Loot_Chest_Enchantments` (weight 32) and `Robot Cooking` in `Loot_Valuables_CrumpetsHill` (weight 1).

**Empty / odd tables:** `Loot_GoblinSpearman` has zero entries. `TestGround` and `CousinProjectileGround` have >88% no-drop weight (test/legacy effects).

**Faction tables:** Faction `lootTableUnits` / `lootTableScavenge` references exist, but `LootManager.GetUnitLoot` has no call sites in this build; enemy death drops use the global/environment mechanisms above. `Loot_Scavenge_*` tables are still used as environment scavenge tables.

**Full-game settings asset:** `LootSettings_EarlyAccess`. Its global tables are `Loot_Full_Global_Scavenge`, `Loot_Full_Global_Enchantments_Basic` (global enchantment), `Loot_Full_Global_Oils`, `Loot_Full_Global_Throwables_RepairKit_ChamberChisel` (gadget), `Loot_Full_Global_Attachments`, and `Loot_Full_Global_Valuables`.

## Quirks worth knowing

- `Card_RandomGear` rolls on `Loot_Demo_Global_Armor` (25 entries), not `Loot_Full_Global_Armor` (98 entries).
- `Card_RandomWeapon` and `Card_WeaponChest` both roll on `Loot_Weapons_Desert` (61 entries), not `Loot_Weapons_Endless`.
- `Card_SummonCommonChest` uses `Loot_Full_Global_Scavenge` and its container prefab is `Chest (Hidden Usables)`.
- `Card_GearChest`, `Card_WeaponChest` and `Card_SummonCommonChest` place the rolled item inside their container prefab; the other item cards spawn the item directly.
- `Card_RandomAmmo` gives 500 of one of 6 ammo types (uniform per type).
- The stored descriptions for Infinite Ammo and Indestructible still say "duration of the level", but the current code caps both at 3 waves (`infiniteDurabilityWaveDuration=3`).
- `Card_SummonRandomStorage` and `Card_SummonRandomService` pools exclude locked storage/service stations at runtime. Their current lists are visible in `Card Pools` with `UnlockRequired=Yes` rows.

## Files

- [SULFUR_1.1.1_Drop_Stats.xlsx](SULFUR_1.1.1_Drop_Stats.xlsx) — formatted workbook with every table (Loot Tables, Table Summary, Endless Cards, Card Pools, Environments, Global Mechanics, Items Index, etc.)
- [csv/loot_table_entries.csv](csv/loot_table_entries.csv) — every table entry with per-roll and per-item-drop chance
- [csv/loot_table_summary.csv](csv/loot_table_summary.csv) — one row per table, weights, no-drop chance, excluded entries, known usage
- [csv/endless_cards.csv](csv/endless_cards.csv) — all 43 database cards, weights and 2/3/4-choice probabilities
- [csv/card_pools.csv](csv/card_pools.csv) — every card payout option and its chance
- [csv/item_drop_index.csv](csv/item_drop_index.csv) — reverse lookup: which tables contain each item and its best chance
- [csv/global_mechanics.csv](csv/global_mechanics.csv), [csv/environments.csv](csv/environments.csv), [csv/endless_xp_thresholds.csv](csv/endless_xp_thresholds.csv)
- [csv/organ_drops_by_unit.csv](csv/organ_drops_by_unit.csv), [csv/organ_drops_by_hitbox.csv](csv/organ_drops_by_hitbox.csv), [csv/organ_drops_by_unit_item.csv](csv/organ_drops_by_unit_item.csv), [csv/organ_drops_on_disable.csv](csv/organ_drops_on_disable.csv)
- [json/sulfur_organ_data.json](json/sulfur_organ_data.json) — organ hitbox data
- [json/sulfur_drop_data.json](json/sulfur_drop_data.json) — machine-readable full dataset

## Appendix — all 208 loot tables

| Table | Category | Entries | Droppable items | Effective weight | No-drop chance | Excluded entries |
|---|---|---:|---:|---:|---:|---:|
| `Loot_All_Ammo(DashMadeThisForEndlessModeUseCautiously)` | Ammo | 6 | 6 | 6 | 0.00% | 0 |
| `Loot_Armor_CastleAndDungeon` | Armor | 100 | 100 | 7,461 | 0.00% | 0 |
| `Loot_Armor_Caves` | Armor | 100 | 100 | 9,982 | 0.00% | 0 |
| `Loot_Armor_CrumpetsHill` | Armor | 99 | 99 | 34,945 | 0.00% | 0 |
| `Loot_Armor_Demo` | Armor | 25 | 25 | 209 | 0.00% | 0 |
| `Loot_Armor_Desert` | Armor | 100 | 100 | 5,501 | 0.00% | 0 |
| `Loot_Armor_Endless` | Armor | 100 | 100 | 5,501 | 0.00% | 0 |
| `Loot_Armor_Forest` | Armor | 100 | 100 | 7,155 | 0.00% | 0 |
| `Loot_Armor_Fortress` | Armor | 100 | 100 | 5,561 | 0.00% | 0 |
| `Loot_Armor_Livestream` | Armor | 100 | 100 | 5,501 | 0.00% | 0 |
| `Loot_Armor_Sewers` | Armor | 100 | 100 | 9,011 | 0.00% | 0 |
| `Loot_Armor_Town` | Armor | 100 | 100 | 10,927 | 0.00% | 0 |
| `Loot_BodyParts` | Body parts | 6 | 6 | 8 | 0.00% | 0 |
| `BossLoot_Cousin_Demo` | Boss loot | 20 | 20 | 1,384 | 0.00% | 0 |
| `BossLoot_Cousin_Full` | Boss loot | 48 | 48 | 2,324 | 0.00% | 0 |
| `BossLoot_DesertClaus_Full` | Boss loot | 29 | 29 | 81 | 0.00% | 0 |
| `BossLoot_Emperor_Full` | Boss loot | 28 | 28 | 495 | 0.00% | 0 |
| `BossLoot_Lucia_Full` | Boss loot | 25 | 25 | 25 | 0.00% | 0 |
| `BossLoot_Terrorbaum_Full` | Boss loot | 44 | 43 | 2,238 | 0.00% | 0 |
| `BossLoot_Witch_Full` | Boss loot | 27 | 27 | 162 | 0.00% | 0 |
| `CousinProjectileAir` | Boss projectile | 8 | 7 | 280 | 50.00% | 0 |
| `CousinProjectileGround` | Boss projectile | 8 | 7 | 1,130 | 88.50% | 0 |
| `CousinProjectileGroundTest` | Boss projectile | 1 | 1 | 23 | 0.00% | 0 |
| `Loot_CashRegister` | Cash register | 1 | 1 | 1,000 | 0.00% | 0 |
| `Loot_Chest_Enchantments` | Chest | 12 | 4 | 16 | 0.00% | 8 |
| `Loot_Chest_HiddenUsables` | Chest | 26 | 25 | 840 | 0.00% | 0 |
| `CryptRewardLoot_Full_Trinkets` | Crypt reward | 17 | 17 | 102 | 0.00% | 0 |
| `CryptThrowableWeapons` | Crypt reward | 3 | 3 | 18 | 0.00% | 0 |
| `TestGround` | Debug/test | 8 | 7 | 1,130 | 88.50% | 0 |
| `Loot_Endless_Multiplethings` | Endless | 223 | 221 | 25,210 | 0.00% | 0 |
| `Loot_Endless_ValuableGear` | Endless | 66 | 66 | 1,768 | 0.00% | 0 |
| `Loot_GoblinSpearman` | Enemy-specific legacy | 0 | 0 | 0 | 0.00% | 0 |
| `CastleFood` | Food (Castle) | 15 | 14 | 75 | 6.67% | 0 |
| `Loot_Demo_Global_Armor` | Global (Demo/legacy) | 25 | 25 | 209 | 0.00% | 0 |
| `Loot_Demo_Global_Attachments` | Global (Demo/legacy) | 17 | 16 | 85 | 0.00% | 0 |
| `Loot_Demo_Global_Enchantments` | Global (Demo/legacy) | 20 | 20 | 700 | 0.00% | 0 |
| `Loot_Demo_Global_Scavenge` | Global (Demo/legacy) | 153 | 152 | 1,224 | 0.65% | 0 |
| `Loot_Demo_Global_Throwables_RepairKit_ChamberChisel` | Global (Demo/legacy) | 14 | 14 | 500 | 0.00% | 0 |
| `Loot_Full_Global_Ammo` | Global (Full) | 6 | 6 | 6 | 0.00% | 0 |
| `Loot_Full_Global_Armor` | Global (Full) | 98 | 98 | 98 | 0.00% | 0 |
| `Loot_Full_Global_Attachments` | Global (Full) | 38 | 37 | 2,585 | 0.00% | 0 |
| `Loot_Full_Global_Enchantments` | Global (Full) | 53 | 53 | 423 | 0.00% | 0 |
| `Loot_Full_Global_Enchantments_Basic` | Global (Full) | 9 | 9 | 342 | 0.00% | 0 |
| `Loot_Full_Global_Oils` | Global (Full) | 258 | 258 | 272 | 0.00% | 0 |
| `Loot_Full_Global_Scavenge` | Global (Full) | 216 | 215 | 1,728 | 0.00% | 0 |
| `Loot_Full_Global_Throwables_RepairKit_ChamberChisel` | Global (Full) | 15 | 15 | 560 | 0.00% | 0 |
| `Loot_Full_Global_Valuables` | Global (Full) | 25 | 25 | 25 | 0.00% | 0 |
| `Loot_Full_Global_Valuables_ExclFlatscreen` | Global (Full) | 22 | 22 | 22 | 0.00% | 0 |
| `Loot_Global_Everything` | Global everything | 744 | 741 | 9,184 | 0.00% | 0 |
| `Loot_Global_Everything_Demo` | Global everything | 241 | 241 | 23,015 | 0.00% | 0 |
| `LooseLoot_Attachments_ChamberChisels` | Loose loot | 5 | 5 | 5 | 0.00% | 0 |
| `LooseLoot_Caves_Gun12ga` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_Caves_Gun9mm` | Loose loot | 3 | 3 | 3 | 0.00% | 0 |
| `LooseLoot_CombinedEnchantments` | Loose loot | 12 | 12 | 12 | 0.00% | 0 |
| `LooseLoot_EMPTY_1Slot` | Loose loot | 1 | 0 | 1 | 100.00% | 0 |
| `LooseLoot_EMPTY_4Slots` | Loose loot | 1 | 0 | 5 | 100.00% | 0 |
| `LooseLoot_Equipment_Anton` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_Equipment_Bandana` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_Equipment_Bathrobe` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_BlackHoodie` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Breastplate` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Cap` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_CopBadge` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_CopCap` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_CopSuit` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_DivingGoggles` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Felix` | Loose loot | 15 | 14 | 15 | 0.00% | 0 |
| `LooseLoot_Equipment_FiremansHelmet` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_FiremansJacket` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_FluffyHat` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_FreeStalkerGear` | Loose loot | 8 | 8 | 81 | 0.00% | 0 |
| `LooseLoot_Equipment_GasMask` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_HazmatSuit` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_KnightsHelmet` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_OfficeShirt` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Ola` | Loose loot | 6 | 6 | 26 | 0.00% | 0 |
| `LooseLoot_Equipment_OldTimeySuit` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_OxygenTank` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Parka` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_RainCoat` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_RoundGlasses` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SimonHoodie` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SkiGoggles` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SpringcoilBoot` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SquareGlasses` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SteelHelmet` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SulfurCap` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Sunglasses` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_SylvesterHat` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_TimbralandShoe` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Equipment_Tracksuit` | Loose loot | 1 | 1 | 5 | 0.00% | 0 |
| `LooseLoot_Equipment_WhiteTee` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Food_FalseSulfCap` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Food_PizzaSlice` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Food_Rodsopp` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Food_RodsoppPaste` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Generic_ScrapMetal` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Generic_SulfCap` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Generic_SulfGrenade` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Generic_ToiletPaper` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Generic_ToiletTrash` | Loose loot | 5 | 5 | 5 | 0.00% | 0 |
| `LooseLoot_Organs_Goblin` | Loose loot | 6 | 5 | 19 | 52.63% | 0 |
| `LooseLoot_Rock` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_RubberBands` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Shanty_Gun12ga` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_Shanty_Gun556` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Shanty_Gun9mm` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Castle` | Loose loot | 7 | 7 | 7 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Caves` | Loose loot | 8 | 8 | 8 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Desert` | Loose loot | 9 | 9 | 9 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Dungeon` | Loose loot | 7 | 7 | 7 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Forest` | Loose loot | 8 | 8 | 8 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Fortress` | Loose loot | 7 | 7 | 7 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Sewers` | Loose loot | 8 | 8 | 8 | 0.00% | 0 |
| `LooseLoot_SingleRecipes_Town` | Loose loot | 9 | 9 | 9 | 0.00% | 0 |
| `LooseLoot_Stick` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Storage_Fridge` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Storage_Sideboard` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Storage_Suitcase` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Storage_Wardrobe` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_Castle` | Loose loot | 6 | 6 | 6 | 0.00% | 0 |
| `LooseLoot_Valuable_Caves` | Loose loot | 6 | 6 | 6 | 0.00% | 0 |
| `LooseLoot_Valuable_Figurine` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_Forest` | Loose loot | 4 | 4 | 4 | 0.00% | 0 |
| `LooseLoot_Valuable_Guano` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_PokerChips` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_QuaintSpoon` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_Sewers` | Loose loot | 6 | 6 | 6 | 0.00% | 0 |
| `LooseLoot_Valuable_Shanty` | Loose loot | 6 | 6 | 6 | 0.00% | 0 |
| `LooseLoot_Valuable_SoulResin` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Valuable_TV` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Balthazar` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Beck8` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Bo` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_12ga` | Loose loot | 4 | 4 | 250 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_50bmg` | Loose loot | 2 | 2 | 125 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_556mm` | Loose loot | 4 | 4 | 230 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_762mm` | Loose loot | 6 | 6 | 350 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_9mm` | Loose loot | 11 | 11 | 640 | 0.00% | 0 |
| `LooseLoot_Weapon_Castle_Energy` | Loose loot | 3 | 3 | 105 | 0.00% | 0 |
| `LooseLoot_Weapon_Caves_12ga` | Loose loot | 4 | 4 | 530 | 0.00% | 0 |
| `LooseLoot_Weapon_Caves_9mm` | Loose loot | 11 | 11 | 1,080 | 0.00% | 0 |
| `LooseLoot_Weapon_CopGun` | Loose loot | 3 | 3 | 3 | 0.00% | 0 |
| `LooseLoot_Weapon_Corpsemaker` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Fisk` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Katana` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_MiningExplosive` | Loose loot | 2 | 2 | 2 | 0.00% | 0 |
| `LooseLoot_Weapon_Nunchaku` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_OldGuns` | Loose loot | 5 | 5 | 5 | 0.00% | 0 |
| `LooseLoot_Weapon_PineappleGrenade` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Rokua` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Sai` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_12ga` | Loose loot | 4 | 4 | 450 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_50bmg` | Loose loot | 2 | 2 | 117 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_556mm` | Loose loot | 4 | 4 | 234 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_762mm` | Loose loot | 6 | 6 | 314 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_9mm` | Loose loot | 11 | 11 | 1,000 | 0.00% | 0 |
| `LooseLoot_Weapon_Sewers_Energy` | Loose loot | 3 | 3 | 77 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_12ga` | Loose loot | 4 | 4 | 650 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_50bmg` | Loose loot | 2 | 2 | 110 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_556mm` | Loose loot | 4 | 4 | 220 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_762mm` | Loose loot | 6 | 6 | 250 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_9mm` | Loose loot | 11 | 11 | 1,335 | 0.00% | 0 |
| `LooseLoot_Weapon_Shanty_Energy` | Loose loot | 4 | 4 | 70 | 0.00% | 0 |
| `LooseLoot_Weapon_Socom` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_SouthBendSlayerShovel` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `LooseLoot_Weapon_Vrede` | Loose loot | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_FoodDelivery_Livestream` | Other | 166 | 166 | 166 | 0.00% | 0 |
| `Loot_Shanty_Hatboxes` | Other | 13 | 13 | 43 | 0.00% | 0 |
| `Loot_Scavenge_Canyon` | Scavenge | 4 | 4 | 60 | 0.00% | 0 |
| `Loot_Scavenge_Caves` | Scavenge | 11 | 11 | 216 | 0.00% | 0 |
| `Loot_Scavenge_CrumpetsHill` | Scavenge | 62 | 60 | 418 | 0.00% | 0 |
| `Loot_Scavenge_Desert` | Scavenge | 26 | 26 | 130 | 0.00% | 0 |
| `Loot_Scavenge_Dungeon` | Scavenge | 33 | 32 | 253 | 0.00% | 0 |
| `Loot_Scavenge_Forest` | Scavenge | 34 | 32 | 252 | 0.00% | 0 |
| `Loot_Scavenge_ForestTallgrass` | Scavenge | 31 | 28 | 804 | 74.63% | 0 |
| `Loot_Scavenge_Fortress` | Scavenge | 68 | 68 | 5,351 | 0.00% | 0 |
| `Loot_Scavenge_LuciasCastle` | Scavenge | 36 | 36 | 292 | 0.00% | 0 |
| `Loot_Scavenge_Sewers` | Scavenge | 67 | 67 | 267 | 0.00% | 0 |
| `Loot_Scavenge_Shanty` | Scavenge | 63 | 61 | 421 | 0.00% | 0 |
| `Christmas_Clothes` | Seasonal | 6 | 6 | 6 | 0.00% | 0 |
| `Christmas_Food` | Seasonal | 9 | 9 | 9 | 0.00% | 0 |
| `Christmas_Weapons` | Seasonal | 5 | 5 | 5 | 0.00% | 0 |
| `LootTable_Chair` | Special object | 3 | 2 | 27 | 92.59% | 0 |
| `LootTable_Valentine_Heart` | Special object | 1 | 1 | 25 | 0.00% | 0 |
| `LootTable_Valentine_Paper` | Special object | 1 | 1 | 25 | 0.00% | 0 |
| `Loot_Stamp` | Stamp | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Canyon` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Caves` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_CrumpetsHill` | Valuables | 1 | 0 | 0 | 0.00% | 1 |
| `Loot_Valuables_Desert` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Dungeon` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Endless` | Valuables | 9 | 9 | 9 | 0.00% | 0 |
| `Loot_Valuables_Forest` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Fortress` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_LuciasCastle` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Sewers` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Valuables_Shanty` | Valuables | 1 | 1 | 1 | 0.00% | 0 |
| `Loot_Weapons_CastleAndDungeon` | Weapons | 61 | 61 | 4,181 | 0.00% | 0 |
| `Loot_Weapons_Caves` | Weapons | 61 | 61 | 3,766 | 0.00% | 0 |
| `Loot_Weapons_CrumpetsHill` | Weapons | 53 | 53 | 2,107 | 0.00% | 0 |
| `Loot_Weapons_Demo` | Weapons | 21 | 21 | 1,459 | 0.00% | 0 |
| `Loot_Weapons_Desert` | Weapons | 61 | 61 | 4,001 | 0.00% | 0 |
| `Loot_Weapons_Endless` | Weapons | 61 | 61 | 4,001 | 0.00% | 0 |
| `Loot_Weapons_Forest` | Weapons | 61 | 61 | 4,403 | 0.00% | 0 |
| `Loot_Weapons_Fortress` | Weapons | 61 | 61 | 3,741 | 0.00% | 0 |
| `Loot_Weapons_Sewers` | Weapons | 61 | 61 | 4,431 | 0.00% | 0 |
| `Loot_Weapons_Town` | Weapons | 61 | 61 | 4,728 | 0.00% | 0 |

*Known usage per table is in the workbook and `loot_table_summary.csv`. Usage is direct references found in LootSettings, WorldEnvironment, CardReward and Container.specificTable; it is not an exhaustive prefab call-site map.*

## Appendix — organ-bearing units

| Unit | Internal | Faction | Organ hitboxes | Chance if all hit once | Expected organs | Organ items |
|---|---|---|---:|---:|---:|---|
| Abomination | `CrawAbomination` | TheCraw | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Craw eye; Craw flesh; Craw skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Archer | `GoblinArcher` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Archer | `CorruptedGoblinArcher` | Corrupted | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Arthur | `Arthur` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Arthur | `VideoArthur` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Assassin | `BlackGuildAssassin` | BlackGuild | 10 | 58.11% | 0.8333 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Robot control unit; Robot flesh; Robot hydraul; Robot joint pneumatic; Robot plate; Robot septacoil; Spleen; Thyroid; Tongue |
| Barrel Boy | `GoblinBarrelBoy` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Bill | `Bill` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Bishop | `BlackGuildBishop` | BlackGuild | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Robot control unit; Robot flesh; Robot hydraul; Robot joint pneumatic; Robot plate; Robot septacoil; Spleen; Thyroid; Tongue |
| Blond magus | `BlondMagus` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Bruiser | `BlackGuildBruiser` | BlackGuild | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Civilian | `GoblinCivilian` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Condemned Bruiser | `CondemnedBruiser` | Condemned | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Corrupted Guildsman | `CorruptedGuildsman` | Corrupted | 6 | 40.67% | 0.5000 | Bladder; Bone; Cultist heart; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid |
| Corrupted Lurk | `CorruptedLurk` | Corrupted | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Corrupted Spearman | `CorruptedSpearman` | Corrupted | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Cryo Snakes | `CryoSnakes` | Player | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Desert Clause | `HellshrewDesertClause` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Desert Clause (Endless) | `HellshrewDesertClauseEndless` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Dig Dig | `HellshrewDigga` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Hellshrew eye; Hellshrew flesh; Hellshrew skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Dog | `BlackGuildDog` | BlackGuild | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Dog Skin; Dog eye; Dog flesh; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Dummy | `TestDummy` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Emperor Spider | `ShavwaEmperorSpider` | ShavWa | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Enforcer | `HaradrianEnforcer` | Haradrians | 9 | 54.30% | 0.7500 | Robot brain; Robot control unit; Robot eye; Robot flesh; Robot heart; Robot hydraul; Robot joint pneumatic; Robot plate; Robot septacoil; Robot soul capsule |
| Fex Shuen | `FexShuen` | Congregation | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Grave Digger | `GraveDigger` | Congregation | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Grenadier | `ShavwaGrenadier` | ShavWa | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Grossberg | `Grocer` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Haukland Salesman | `HauklandSalesman` | Haukland | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Jaques De Fector | `PrepperDefector` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Kid | `ShantyCivilianKid` | ShantyCiv | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Lurk | `ShavwaLurk` | ShavWa | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Man | `ShantyCivilianMan` | ShantyCiv | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Qiosk | `Qiosk` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Ralphie | `CongregationRepairman` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Ranged Corrupted Guildsman | `CorruptedGuildsmanRanged` | Corrupted | 6 | 40.67% | 0.5000 | Bladder; Bone; Cultist heart; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid |
| Rat Queen | `RatQueen` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Rifleman | `BlackGuildRifleman` | BlackGuild | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Rifleman | `HaradrianRifleman_Test` | Haradrians | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Samurai | `ShavwaSamurai` | ShavWa | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Sankta Lucia | `BlackGuildLucia` | LuciaFaction | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Sankta Lucia (Endless) | `BlackGuildLuciaEndless` | LuciaFaction | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Sapper | `BlackGuildSapper` | BlackGuild | 7 | 45.61% | 0.5833 | Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Lung; Robot control unit; Robot flesh; Robot hydraul; Robot joint pneumatic; Robot plate; Thyroid; Tongue |
| Scholar | `CongregationScholar` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Sentinel | `CrawSentinel` | TheCraw | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Craw eye; Craw flesh; Craw skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Shoota | `HellshrewShoota` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Hellshrew eye; Hellshrew flesh; Hellshrew skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Skrip | `Skrip` | SkripsSkrap | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Snipa | `HellshrewSnipa` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Hellshrew eye; Hellshrew flesh; Hellshrew skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Spearman | `GoblinSpearman` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Sticka | `HellshrewSticka` | Hellshrews | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Hellshrew eye; Hellshrew flesh; Hellshrew skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Stiff Leg | `CongregationScavenger` | Congregation | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Telia | `CongregationTelia` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Tentacle | `CrawTentacle` | TheCraw | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Teslacold | `Teslacold` | DHell | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| The Emperor | `ShavwaEmperorWormHead` | ShavWa | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Tracker | `BlackGuildTracker` | BlackGuild | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Tracker | `HaradrianTracker_Test` | Haradrians | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Cultist heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Twerker | `ShavwaTwerker` | ShavWa | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Warden | `ShavwaWarden` | ShavWa | 9 | 54.30% | 0.7500 | Bone; Brain; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Shav'Wa bladder; Shav'Wa eye; Shav'Wa flesh; Shav'Wa skin; Spleen; Thyroid; Tongue |
| Watcher | `CrawWatcher` | TheCraw | 3 | 22.97% | 0.2500 | Bone; Craw flesh; Craw skin; Goblin flesh; Goblin skin |
| Wise Old Woman | `WiseOldWomanFB1` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wise Old Woman | `WiseOldWomanFB3` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wise Old Woman | `CongregationWiseOldWomanFB4` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wise Old Woman | `WiseOldWoman` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wise Old Woman | `WiseOldWomanFB2` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wise Old Woman | `CongregationWiseOldWomanFB5` | Congregation | 7 | 45.61% | 0.5833 | Bone; Goblin eye; Goblin flesh; Goblin skin; Heart; Lung; Thyroid |
| Wizard (Electricity) | `GoblinWizardElectricity` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Wizard (Fire) | `GoblinWizardFire` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Wizard (Frost) | `GoblinWizardFrost` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Wizard (Poison) | `GoblinWizardPoison` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Woman | `ShantyCivilianWoman` | ShantyCiv | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Heart; Human eye; Human flesh; Human skin; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
| Young | `GoblinYoung` | Goblins | 9 | 54.30% | 0.7500 | Bladder; Bone; Brain; Goblin eye; Goblin flesh; Goblin skin; Heart; Intestines; Kidney; Liver; Lung; Pancreas; Spleen; Thyroid; Tongue |
