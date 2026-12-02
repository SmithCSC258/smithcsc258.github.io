---
layout: home
title: Just the Class
nav_exclude: true
permalink: /:path/
seo:
  type: Course
  name: CSC 210
---

# Just the Class

Just the Class is a GitHub Pages template developed for the purpose of quickly deploying course websites. In addition to serving plain web pages and files, it provides a boilerplate for:

- [announcements](announcements.md),
- a [course topics page](topics.md),
- a [staff](staff.md) page,
- and a weekly [schedule](schedule.md).

Site infrastructure credit: https://github.com/kevinlin1/just-the-class

Just the Class is a template that extends the popular [Just the Docs](https://github.com/just-the-docs/just-the-docs) theme, which provides a robust and thoroughly-tested foundation for your website. Just the Docs include features such as:

- automatic [navigation structure](https://just-the-docs.github.io/just-the-docs/docs/navigation-structure/),
- instant, full-text [search](https://just-the-docs.github.io/just-the-docs/docs/search/) and page indexing,
- and a set of [UI components](https://just-the-docs.github.io/just-the-docs/docs/ui-components) and authoring [utilities](https://just-the-docs.github.io/just-the-docs/docs/utilities).

## Getting Started

Getting started with Just the Class is simple.

1. Create a new repository based on the course template.
1. Update `_config.yml` and `README.md` with your course information. [Be sure to update the url and baseurl](https://mademistakes.com/mastering-jekyll/site-url-baseurl/).
1. Configure a [publishing source for GitHub Pages](https://help.github.com/en/articles/configuring-a-publishing-source-for-github-pages). Your course website is now live!
1. Edit and create `.md` [Markdown files](https://guides.github.com/features/mastering-markdown/) to add more content pages.

## Course workflow (CSC 210)

### Schedule generation

The topics page is maintained in `topics.md`. Weekly module files in `_modules/` are generated from `_data/schedule.yml`.

To regenerate modules after editing the data file:

```bash
ruby scripts/generate_schedule.rb
```

### Slides (PPTX + PDF)

- Source slides: `content/slides-source/` (PowerPoint `.pptx`)
- Web PDFs: `assets/slides/` (exported PDFs linked from the schedule)

Large binary files are tracked via Git LFS. After cloning, run:

```bash
git lfs install
```

### Gradescope links

Add assignment entries in `_data/schedule.yml` under `assignments`, then reference them by `id` in a session’s `assignments_due` list. The generator will add a "Gradescope" link next to the due label.
You can also set `term.assignment_due_day` and `term.assignment_due_time` to stamp due labels like "(Tuesday 11:59 PM)".

### Updating dates each semester

1. Update `term.start_date` and any `skip_ranges`/`special_dates` in `_data/schedule.yml`.
2. Run `ruby scripts/generate_schedule.rb` to rebuild `_modules/*.md`.

### Topics-driven schedule workflow

1. Edit `content/Schedule-CSC210-Topics.csv` with Week/Day/Topic entries.
2. Update `_data/term.yml` with the semester start date, meeting days, and skip dates/ranges.
3. Run:

```
ruby scripts/import_schedule_csv.rb
ruby scripts/generate_schedule.rb
```

To handle a one-off closure like Mountain Day, add the date to `_data/term.yml` under `skip_dates`,
then rerun the two scripts to shift the remaining topics forward.

### Hosting slides externally

If you host slides on Smith’s server, set `term.slides_base_url` and `term.slides_pptx_base_url` in
`_data/term.yml`. The generator will link each topic to the PDF and add a PPTX link automatically.

This template has been used for a variety of course websites across institutions.

### Updating the contest leaderboard

Replace `assets/data/leaderboard.json` with the instructor export, then commit and
push the file. The page at `/leaderboard/` fetches this file directly. The bundled
file contains fictional results marked with `"sample_data": true`. Exported real
results omit that field, which automatically removes the sample notice.

Generate the file in the separate benchmark repository after collecting runs:

```sh
python -m harness.leaderboard results --output leaderboard.json
```

The site supports exporter schema version 1 and preserves group boundaries,
entry order, and ranks. CPU time is the sum of per-workload medians. Peak memory
is converted from bytes to MiB. The current exporter includes a commit but no
repository URL. Optionally add `repository_url` to an entry to link its commit
to an HTTPS GitHub repository. Without that field, the commit remains plain text.
Benchmark execution stays in the benchmark repository.

### Collecting student-reported results

The Pages workflow collects exported results on each deployment, on manual runs,
and every two hours. GitHub schedules may run later than their requested time.
It commits changed JSON and deploys the same checkout so updates publish even
though commits made by `GITHUB_TOKEN` do not trigger another push workflow.

Maintain the repository roster in `_data/leaderboard-roster.json`:

```json
{
  "participant": "Cass",
  "repository": "https://github.com/CassLee27/kmer-contest",
  "path": "leaderboard.json",
  "source_participant": "Cass"
}
```

Each object belongs in the roster array. `path` defaults to `leaderboard.json`
and the default branch is used unless `branch` is supplied. `source_participant`
must match the participant name inside the exported JSON. It defaults to the
display name in `participant`. Public template-created repositories work without
being forks. The workflow token can read public sources. Private repositories
require separate read access.

Students should generate their export with the benchmark tools, using their
roster participant name when running the benchmark, then commit and push
`leaderboard.json` to their repository. The collector reads JSON only and does
not run student code or GitHub Actions from student repositories.

To collect locally:

```sh
python3 scripts/collect_leaderboard.py
```

The collector validates exports and selects only each roster participant's
entries. Source comparison groups stay separate even when two sources report
the same comparison ID. Exported ranks are preserved, so a selected entry can
show a rank above 1 without the other participants from its original export.
Repository links come from the roster. A failed source retains its previous
results, marked as previous results in the selector, and displays a warning.
An empty roster preserves the existing JSON. If no real results are available
yet, the sample data remains explicitly labeled. The leaderboard explains that
student-reported measurements and correctness checks are unverified.

### Local development environment

Just the Class requires no special Jekyll plugins and can run on GitHub Pages' standard Jekyll compiler. To setup a local development environment, clone your template repository and follow the GitHub Docs on [Testing your GitHub Pages site locally with Jekyll](https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/testing-your-github-pages-site-locally-with-jekyll).
