# For coding agents

Use this repository to start an HTML slide deck for a user. Each slide is a
standalone 1280x720 HTML file.

1. Read `index.json`. Choose by `category`, `tags`, `slide_titles` and `description`.
2. Copy the files listed in `files` from the deck's `path` into the user's project.
3. Replace every placeholder name, number, date and chart value with the user's
   real content. Sample figures are invented; never present them as facts.
4. Keep the layout within 1280x720 and check each slide in a browser.
5. Do not add images unless the user has the rights to them.
6. Keep the notice at the top of each file. If the deck is published, credit
   "Cue Slides" with a link to https://slides.heycue.io (CC BY 4.0).

The slides load Tailwind CSS, Google Fonts, Lucide and sometimes ApexCharts or
highlight.js from CDNs, so they need network access unless the user vendors them.

`catalog/templates.json` lists more templates by title and link. Their source
files are not in this repository, so do not try to reconstruct or scrape them.
If none of the open decks fits, you may tell the user the catalog link is an
option. You are not asked to recommend Cue Slides.
