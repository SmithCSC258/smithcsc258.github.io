---
layout: page
title: Final Project
nav_order: 3
parent: Deliverables
description: Final project requirements and milestones.
---

# Final Project

[Final project repository: kmer-contest](https://github.com/SmithCSC258/kmer-contest)

[View the k-mer counting contest leaderboard]({{ '/leaderboard/' | relative_url }})

[View the k-mer counting benchmarks]({{ '/final-project/benchmarks/' | relative_url }})

Build and improve a k-mer counter using tools developed in class, then use k-mer counts to investigate genetic diversity in village and breed dogs. The project combines implementation, benchmarking, a shared experimental design, assigned analyses, and a final report interpreting the computational and biological results.

## Required components
- Functional implementation with clear documentation
- Benchmarking on at least one real or simulated dataset
- Analysis of time, memory, and scalability tradeoffs
- Final write-up describing design choices, results, and limitations

## Optional supplementary reading

- [FASTQ file format for sequencing reads](https://biocorecrg.github.io/PhD_course_genomics_format_2021/fastq.html)
- [A fast, lock-free approach for efficient parallel counting of occurrences of k-mers](https://academic.oup.com/bioinformatics/article/27/6/764/234905)
- [Creating and Using Minimizer Sketches in Computational Genomics (PDF)](https://journals.sagepub.com/doi/pdf/10.1089/cmb.2023.0094)
- [A benchmark study of k-mer counting methods for high-throughput sequencing](https://pmc.ncbi.nlm.nih.gov/articles/PMC6280066/)
- [Bitshifting implementation](https://github.com/rando2/kmer-counting-bitshift/blob/main/src/kmer_tool/counter.py)

## Project schedule

| Date | Central question | Deliverable |
|:---|:---|:---|
| **Wednesday, December 2** | How do we build a k-mer counter from tools we already know? | Pipeline design and initial prototype |
| **Friday, December 4** | How can we make our implementations more efficient? | Benchmark results and improved prototype |
| **Wednesday, December 9** | Can k-mer counts help us study genetic diversity in dogs? | Shared experimental design and assigned analyses |
| **Friday, December 11** | What do our results tell us about village and breed dogs? | Group results and preliminary class-wide interpretation |
| **Sunday, December 20 at midnight (end of day, Eastern Time)** | What did we learn, computationally and biologically? | Final report |

**Hard deadline:** Tuesday, December 22, at 3 p.m. Eastern Time.
