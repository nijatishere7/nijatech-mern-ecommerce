# Product specs

Status: approved by the user on 2026-12-31, with the five decisions below. The values are in `server/products.ts`. The live database gets them with `server/scripts/backfillSpecs.ts`, only after a separate yes.

"Existing" is the field that the product already has and that stays as it is. The other values are new.

| # | Product | Row 1 | Row 2 | Row 3 | Row 4 | Sources |
|---|---|---|---|---|---|---|
| 1 | Samsung Odyssey G7 | Existing: Ekran, 27 inch 240Hz QHD | Panel: VA | Cavab müddəti: 1 ms (GtG) | Girişlər: 2× DP 1.4, 1× HDMI 2.0 | [Samsung](https://www.samsung.com/au/monitors/odyssey-g7-c32g75t/LC27G75TQSEXXY) |
| 2 | LG UltraGear 27GP850 | Existing: Ekran, 27 inch 165Hz QHD | Panel: Nano IPS | Cavab müddəti: 1 ms (GtG) | Girişlər: 2× HDMI, 1× DP 1.4 | [LG](https://www.lg.com/sg/monitors/gaming/27gp850-b) |
| 3 | NVIDIA RTX 4070 Ti | Existing: VRAM, 12GB GDDR6X | Yaddaş şini: 192-bit | CUDA nüvələri: 7680 | Qida bloku: 750 W tövsiyə | [ASUS](https://www.asus.com/motherboards-components/graphics-cards/tuf-gaming/tuf-rtx4070ti-o12g-gaming/techspec/), [NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4070-4070ti/) |
| 4 | AMD Radeon RX 7800 XT | Existing: VRAM, 16GB GDDR6 | Yaddaş şini: 256-bit | Axın prosessorları: 3840 | Qida bloku: 700 W minimum | [ASRock](https://pg.asrock.com/Graphics-Card/AMD/Radeon%20RX%207800%20XT%20Phantom%20Gaming%2016GB%20OC/index.asp), [AMD](https://www.amd.com/en/support/graphics/amd-radeon-rx-7000-series/amd-radeon-rx-7800-series/amd-radeon-rx-7800-xt) |
| 5 | Samsung 990 Pro 1TB | Existing: Yaddaş, 1TB SSD | Oxuma sürəti: 7450 MB/s | Yazma sürəti: 6900 MB/s | İnterfeys: PCIe 4.0 x4 NVMe | [Samsung](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_990_PRO_Datasheet_Rev.1.0_10129514072296.pdf) |
| 6 | WD Black SN850X 2TB | Existing: Yaddaş, 2TB SSD | Oxuma sürəti: 7300 MB/s | Yazma sürəti: 6600 MB/s | İnterfeys: PCIe 4.0 x4 NVMe | [Sandisk](https://www.sandisk.com/products/ssd/internal-ssd/wd-black-sn850x-nvme-ssd?sku=WDS200T2XHE-00BCA0) |
| 7 | Corsair Vengeance 32GB DDR5 | Existing: RAM, 32GB DDR5 | Dəst: 2 × 16GB | İşıqlandırma: RGB | Format: DIMM (masaüstü) | Our photo, [Corsair](https://www.corsair.com/us/en/p/memory/cmh32gx5m2b5600c36w/vengeance-rgb-32gb-2x16gb-ddr5-dram-5600mhz-c36-memory-kit-white-cmh32gx5m2b5600c36w) |
| 8 | Kingston Fury 16GB DDR4 | Existing: RAM, 16GB DDR4 | Dəst: 2 × 8GB | | | Our photo (two DDR4 modules) |
| 9 | Intel Core i7-14700K | Existing: Prosessor, 14th Gen i7 | Nüvə / axın: 20 / 28 | Maks. tezlik: 5.6 GHz | Soket: LGA1700 | [Intel](https://www.intel.com/content/www/us/en/products/sku/236783/intel-core-i7-processor-14700k-33m-cache-up-to-5-60-ghz/specifications.html) |
| 10 | AMD Ryzen 9 7950X | Existing: Prosessor, Ryzen 9 | Nüvə / axın: 16 / 32 | Maks. tezlik: 5.7 GHz | Soket: AM5 | [AMD](https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html) |
| 11 | Logitech G Pro X Keyboard | Növ: Mexaniki | Format: TKL | Qoşulma: USB, ayrılan kabel | | [Logitech](https://www.logitechg.com/products/gaming-keyboards/pro-x-gaming-keyboard.html) |
| 12 | Razer Huntsman V2 | Növ: Optik-mexaniki | Format: Tam ölçülü | Sorğu tezliyi: 8000 Hz | Qoşulma: USB kabel | [Razer](https://www.razer.com/gaming-keyboards/Razer-Huntsman-V2/RZ03-03930200-R3U1), [Razer support](https://mysupport.razer.com/app/answers/detail/a_id/5642/~) |
| 13 | Logitech G Pro X Superlight | Sensor: HERO 25K | Maks. DPI: 25 600 | Qoşulma: Simsiz (LIGHTSPEED) | Batareya: 70 saata qədər | [Logitech](https://www.logitechg.com/en-us/shop/p/pro-x-superlight-wireless-mouse), [Tom's Hardware](https://www.tomshardware.com/reviews/logitech-g-pro-x-superlight-wireless-gaming-mouse) |
| 14 | Razer DeathAdder V3 | Növ: Oyun siçanı | Dizayn: Erqonomik | | | Its category and description in the shop |
| 15 | Sony WH-1000XM5 | Qoşulma: Bluetooth 5.2 | Batareya: 30 saat (ANC ilə) | Səs-küy azaltma: Aktiv (ANC) | Dinamik: 30 mm | [Sony](https://www.sony.co.uk/electronics/headband-headphones/wh-1000xm5/specifications) |
| 16 | SteelSeries Arctis Nova 7 | Qoşulma: 2.4 GHz + Bluetooth | Batareya: 38 saata qədər | Mikrofon: Səs-küy azaldan | Dinamik: 40 mm | [SteelSeries](https://steelseries.com/gaming-headsets/arctis-nova-7), [Tom's Hardware](https://www.tomshardware.com/reviews/steelseries-arctis-nova-7-wireless) |

49 new values.

## Decisions of the user

1. **Samsung Odyssey G7:** the values in the database stay (QHD 240 Hz). The new rows are those of that model.
2. **Razer DeathAdder V3:** wired or V3 Pro is not known, so only what the product data already says.
3. **Logitech G Pro X:** no switch type.
4. **Kingston Fury:** no speed and no latency.
5. **Corsair Vengeance:** "Format: DIMM (masaüstü)" in place of a speed.
