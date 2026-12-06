# evanforge.org

The source code for [evanforge.org](https://www.evanforge.org)

A static site — HTML, CSS and vanilla JS. No build step, no dependencies.

## What this is

EvanForge is a **team** that builds AI and developer tools. This repo is the
team's website: the homepage, plus whatever pages get added to it.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The homepage. Navigation links live at the top of the file. |
| `styles.css` | All styling. Colours are CSS variables at the top. |
| `main.js` | UI logic and the tool implementations. |
| `data/tools.js` | **The tool catalogue — edit this to add or remove tools.** |
| `MainTheme.jpg` | Hero background image. |
| `favicon.ico` | Favicon. |
| `assets/icons/` | SVG icons. |

## Adding a tool

1. Add an entry to `window.EF_TOOLS` in `data/tools.js`:
   ```js
   {
     id: 'my-tool', name: 'My tool', cat: 'dev', status: 'live',
     desc: 'What it does.',
     tags: ['foo', 'bar']
   }
   ```
   `status` is one of `live`, `wip` or `idea`. Only `live` tools are clickable.

2. Implement it in `main.js` under `TOOL_HANDLERS`, keyed by the same `id`:
   ```js
   myTool: {
     render(stage) {
       stage.innerHTML = `<div class="fx">…</div>`;
     }
   }
   ```

The tool then appears in the tool index, the AI grid, the workbench tabs
and the search palette automatically.


## Adding a page

Copy `index.html`, drop the new file in this folder, and add a link to the
navigation in `index.html`. There is a reserved slot marked with `+` in the
nav for exactly this purpose.

## Local development

Open `index.html` directly, or serve the folder:

```sh
python -m http.server 8000
```

## License

GNU General Public License v3 — see [LICENSE](LICENSE).
