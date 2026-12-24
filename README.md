https://github.com/MAK049/Web-Dev-Project.git

# Lost and Found Caseboard (instructor sample)

A reference project for Assignment 1. It uses only semantic HTML, CSS and vanilla JavaScript.

**Assigned idea:** Lost and Found Caseboard
**Sample rule (replace with your own):** found items older than 30 days are flagged "move to storage" (`EXPIRY_DAYS` in `js/app.js`).

## Run it
No build step. Open `index.html` in a browser, or use the VS Code "Live Server" extension.

## Screenshots
Add three screenshots here: mobile (about 375px), tablet (about 768px), desktop (about 1280px).

## Design note

**User and problem.** A campus help-desk staff member who currently tracks lost and found items in chat messages and paper notes, so matching a lost report to a found item is slow and easy to miss.

**Core workflow.** Log an item as lost or found, browse and filter the board, pick a lost report to see likely found matches, mark a case resolved.

**WDLC stages.**
1. Planning: one user, one problem, a small scope.
2. Analysis: needs are logging, searching, matching and closing cases.
3. Design: wireframes (form beside board on desktop, single column on mobile), data model, accessible form.
4. Implementation: this assignment.
5. Testing: manual checks of invalid input, empty results, three screen sizes.
6. Deployment: GitHub Pages for now.
7. Maintenance: later assignments add storage and accounts.

**Browser vs server.**
- Browser (now): rendering, form validation, filtering, match scoring, state in a JS array.
- Server (later): saving cases permanently, staff login, notifying owners by email, photo uploads.

## Wireframes

Mobile (under 600px): one column.
```
[ header + nav + 3 steps ]
[ Report an item form    ]
[ Case board: filters    ]
[   card                 ]
[   card                 ]
[ Find matches           ]
```

Tablet (600px and up): two-column card grid, filters in one row.
```
[ header + nav | steps in a row   ]
[ Report an item form             ]
[ filters: search | status | cat  ]
[ card ][ card ]
[ card ][ card ]
[ Find matches                    ]
```

Desktop (960px and up): form stays in view beside the board.
```
[ header + nav + steps                ]
[ Report form ][ filters              ]
[ (sticky)    ][ card ][ card ][ card ]
[             ][ card ][ card ][ card ]
[             ][ Find matches         ]
```

## Where things live (for live changes)
| Change | Where |
|---|---|
| Colours, spacing | `:root` variables in `styles.css` |
| Breakpoints | the two `@media` blocks at the end of `styles.css` |
| Categories, locations, expiry days | constants at the top of `app.js` |
| Matching weights | `scoreMatch()` |
| Filters | `filterCases()` |
| Form rules | attributes in `index.html`, date check in the submit handler |

## Requirement checklist
- Semantic structure, labels, input types, form with browser validation: `index.html`
- Selectors, box model, Flexbox and Grid, breakpoints at 600px and 960px: `styles.css`
- Variables, functions, arrays, conditionals, DOM events: `app.js`
- Interactions: filtering, match scoring, resolve button with live counters
- Empty and invalid input: empty board message, future-date check, `required`/`minlength`/email type
- Eight sample records in `js/app.js`
