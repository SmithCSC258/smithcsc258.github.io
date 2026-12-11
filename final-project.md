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

Build and improve a k-mer counter using tools developed in class. Benchmark your final implementation and reflect on its design, performance, and suitability for biological sequence data.

## Deliverables

### 1. Final implementation — GitHub

Push your final, working implementation to your GitHub repository.

### 2. Performance evaluation — Zuul

- Run the instructor-provided benchmark script on Zuul using your final implementation. See the [December 11 class page]({{ '/sessions/26/' | relative_url }}) for the command and setup instructions.
- Attempt every specified combination of read count and k.
- Results are collected automatically, so no separate submission is required.

Successful completion of every benchmark is not required. In your reflection, explain any failures, resource limitations, or configurations your implementation cannot reasonably support. These outcomes help show where your implementation reaches its limits.

### 3. Reflection

Write a reflection on the strengths and limitations of your implementation. Address all seven questions below.

[Final Project assignment on Moodle](https://moodle.smith.edu/mod/assign/view.php?id=1534152)

The English Cocker Spaniel benchmark uses subsets of the [SRR1784122 sequencing run](https://trace.ncbi.nlm.nih.gov/Traces/sra-db-be/runinfo?acc=SRR1784122). The dataset available for your evaluation contains **114,952,953 sequencing reads**. For context, the full paired-end run totals **22,574,041,892 sequenced bases** (22.57 Gbp) across both mates and **18.42 GB** of compressed FASTQ files in the [course dataset manifest]({{ '/final-project/dog-sequencing-datasets/' | relative_url }}).

| Topic | Reflection question |
|:---|:---|
| Algorithm design | Describe your final approach to k-mer counting. What algorithms and data structures did you select, and why? |
| Optimization | What optimizations did you explore throughout this project? Which were successful, which were unsuccessful, and why do you think you obtained these results? |
| Full-dataset extrapolation | Use your Zuul benchmark results to estimate the wall-clock time and peak memory your implementation would need to process all 114,952,953 available reads. State the k you are estimating for, show how you arrived at both estimates, and explain where your extrapolation might break down. |
| Performance | How did your implementation's runtime and memory usage scale with input size and k? How did its performance compare with other implementations in the class and with Jellyfish? What factors might explain these differences? |
| Generalizability | In eukaryotic genomics, we often use substantially larger values of k (e.g., 18–31). If you had designed your implementation for larger values of k rather than k = 9, what would you have done differently? Explain your reasoning. |
| Biological validity | What assumptions does your implementation make about the biological sequences it processes? Are there characteristics of real sequencing data or biological sequences that your implementation does not currently account for? How might these limitations affect the interpretation of your results? |
| Future work | If you had another two weeks to develop your implementation, what improvements would you prioritize, and why? |

#### Extra credit

Revisit your answer about Jellyfish in the performance question. How would your comparison change if you used a different k-mer counter, such as [KMC 2](https://academic.oup.com/bioinformatics/article/31/10/1569/177467)?

- How does your implementation differ from KMC 2 (or the counter you chose) in its algorithms and data structures?
- What patterns would you expect to see in runtime and memory use as the read count and k change? Explain how the design differences inform your predictions.
- What features of the biological sequences or sequencing data would make one implementation more suitable than the other, and why?

## Optional supplementary reading

- [FASTQ file format for sequencing reads](https://biocorecrg.github.io/PhD_course_genomics_format_2021/fastq.html)
- [A fast, lock-free approach for efficient parallel counting of occurrences of k-mers](https://academic.oup.com/bioinformatics/article/27/6/764/234905)
- [Creating and Using Minimizer Sketches in Computational Genomics (PDF)](https://journals.sagepub.com/doi/pdf/10.1089/cmb.2023.0094)
- [A benchmark study of k-mer counting methods for high-throughput sequencing](https://pmc.ncbi.nlm.nih.gov/articles/PMC6280066/)
- [Bitshifting implementation](https://github.com/rando2/kmer-counting-bitshift/blob/main/src/kmer_tool/counter.py)

## Project schedule

| Date | Class focus | Milestone |
|:---|:---|:---|
| **Wednesday, December 2** | Design a k-mer counting pipeline and identify code to reuse or build. | Pipeline design and initial prototype |
| **Friday, December 4** | Benchmark prototypes and discuss MapReduce and Bloom filters. | Initial benchmark results and prototype improvements |
| **Wednesday, December 9** | Set up repositories and virtual environments on Zuul and test the counters on a small input. | Initial Zuul benchmark runs |
| **Friday, December 11** | Refine your k-mer counter and discuss how its design and performance compare with Jellyfish. | English Cocker Spaniel benchmarks on Zuul and comparison with the Jellyfish reference results |
| **Sunday, December 20 at midnight (end of day, Eastern Time)** | Final project due | GitHub implementation, Zuul performance evaluation, and reflection |

**Hard deadline:** Tuesday, December 22, at 3 p.m. Eastern Time.
