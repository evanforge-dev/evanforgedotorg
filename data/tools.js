/* ═══════════════════════════════════════════════════════════════
   EvanForge — tool catalogue
   ───────────────────────────────────────────────────────────────
   The tools EvanForge builds. Empty for now — add entries as
   they are written.

   {
     id:     'my-tool',        // unique; matches the handler in main.js
     name:   'My tool',
     cat:    'ai',              // 'ai' | 'dev' | an id from EF_CATEGORIES
     desc:   'One line on what it does.',
     tags:   ['foo', 'bar'],    // searchable
     status: 'live'             // live | wip | idea
   }

   'live' tools open in the workbench — their UI lives in main.js
   under TOOL_HANDLERS, keyed by the id above. 'wip' and 'idea'
   are listed but not clickable.

   To add a category, extend EF_CATEGORIES below.
   ═══════════════════════════════════════════════════════════════ */

window.EF_CATEGORIES = [
  { id: 'ai',  label: 'AI' },
  { id: 'dev', label: 'Developer' }
];

window.EF_TOOLS = [];
