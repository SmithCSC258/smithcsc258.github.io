---
layout: page
title: Dog sequencing datasets
parent: Final Project
grand_parent: Deliverables
nav_order: 6
permalink: /final-project/dog-sequencing-datasets/
---

# Dog sequencing datasets

Sizes are total compressed FASTQ file sizes in decimal GB (both mates and any additional FASTQ files listed in the manifest). Sequenced bases are in billions (Gbp), counted once per run. Difficulty reflects relative k-mer processing workload, based on total sequenced bases, not a requirement to process the entire dataset. Only Illumina runs are included.

| Individual | Breed / population | Run accession(s) | Size (GB) | Bases (Gbp) | Difficulty |
|---|---|---|---:|---:|---|
| VillDog_Qatar02 | Qatari village dog | SRR1062016 | 14.94 | 16.17 | Start here |
| Wolf07 | Israeli grey wolf | SRR2149870 | 15.49 | 17.79 | Start here |
| AfghanHound03 | Afghan Hound | SRR1061643 | 16.28 | 19.41 | Start here |
| ChowChow03 | Chow Chow | SRR1061744, SRR1061745 | 16.77 | 20.22 | Start here |
| VillDog_Lebanon01 | Lebanese village dog | SRR1061968 | 18.82 | 21.55 | Start here |
| CockerSpanielEnglish02 | English Cocker Spaniel | SRR1784122 | 18.42 | 22.57 | Start here |
| VillDog_Lebanon03 | Lebanese village dog | SRR1061970 | 21.89 | 23.64 | Manageable |
| NGSDOG024 | Chinese Shar-Pei | SRR3742297 | 19.68 | 25.93 | Manageable |
| NGSDOG025 | Chinese Shar-Pei | SRR3742298 | 22.77 | 28.12 | Manageable |
| ChineseIndigenousDog14 | Chinese Indigenous Dog | SRR2827590 | 26.04 | 28.19 | Manageable |
| ChineseIndigenousDog10 | Chinese Indigenous Dog | SRR2827586 | 27.80 | 32.29 | Manageable |
| VillDog_Qatar01 | Qatari village dog | SRR1062005, SRR1062006 | 27.27 | 32.38 | Manageable |
| CockerSpanielEnglish03 | English Cocker Spaniel | SRR1784124 | 28.57 | 35.05 | Intermediate |
| Saluki03 | Saluki | ERR1683856 | 28.15 | 35.99 | Intermediate |
| AfghanHound04 | Afghan Hound | SRR2827562 | 40.84 | 43.03 | Intermediate |
| CW011 | Chow Chow | ERR1990023 | 21.62 | 48.12 | Intermediate |
| Sloughi03 | Sloughi | ERR1688113 | 37.09 | 61.55 | Challenging |
| Wolf05 | Chinese grey wolf | SRR2149879, SRR2149880, SRR2149881 | 60.15 | 69.40 | Challenging |
| Greyhound04 | Greyhound | SRR1574798, SRR1582439, SRR1582441, SRR1582495 | 81.26 | 115.66 | Extra challenging |
| Greyhound05 | Greyhound | SRR1574895, SRR1582494, SRR1582526, SRR1582532 | 96.81 | 137.96 | Extra challenging |

Total compressed size: 640.66 GB.

Wolf07: use SRR2149870 only. Exclude SOLiD runs SRR2149868 and SRR2149869.

For initial testing, use a small subset of reads. For cross-individual comparisons, standardize the number of sequenced bases (or use equal-length reads with equal read counts).
