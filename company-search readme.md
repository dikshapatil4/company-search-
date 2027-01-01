# Company Search

A web page that searches a list of 600 made-up companies. It finds companies even when the name is typed with small spelling mistakes. This is a demonstration, not an official register.

## What it does

- Search by current name, old name or company number.
- Shows suggestions (up to 8 different names) while you type.
- Filter by state and status.
- Group results by state, status or year of incorporation, or turn grouping off.
- Show results as a list or a carousel. Phones start with the list.
- Each card shows status, state, incorporation date, paid-up capital, company number and a copy button.
- Labels old-name matches, similar spellings and close number matches.
- View all companies in a table, and download the full list (CSV).
- Show company names and card details in Hindi, Tamil, Kannada, Marathi, Telugu or Bengali.
- Voice search, in browsers that support it.
- The browser Back button returns to the previous search step.

## How to run it

The page cannot load the data if you double-click the file. Use a local server:

```
python -m http.server 8000
```

Then open `http://localhost:8000`. In VS Code you can also use the Live Server extension. No build step or installation of packages is needed.

## Files

| File | What it does |
|---|---|
| `index.html` | Page layout, design and screen behaviour |
| `search.js` | Reads the CSV, matches the text and ranks the results |
| `names.js` | Changes names, states, statuses, card labels, dates and amounts to the chosen language |
| `companies.csv` | The company data |

## How results are ranked

Before matching, the search ignores capital letters and punctuation, treats "Pvt" as "Private" and "Ltd" as "Limited", and ignores "M/s" and "Messrs".

From highest to lowest:

1. Company number: exact, then part of a number, then a number with small mistakes.
2. Name exactly as typed, including "Private Limited" or "Limited".
3. Same name without those endings.
4. Name that starts with the typed text.
5. Name where every typed word matches fully, at the start, or with a small mistake.
6. Name that differs only slightly once spaces are removed.

- Words of 4 to 6 letters allow one mistake. Words of 7 or more allow two.
- An old-name match ranks just below the same kind of current-name match.
- On a tie: Active companies first, then name from A to Z, then the newest company.

## What was tested

Search logic (`search.js`, run with Node):

- One mistake (missing, swapped or doubled letter) in the first word of each of the 600 names: the correct name was among the top results every time.
- All 90 old names: each found its company.
- Random letters, `pvt ltd` and a fake number: no results.

The page was checked during development on a simulated phone screen in Chromium. Voice search and real phones were not covered by those checks. The test scripts are not part of this repository.

## Known limits

- All data is loaded into the browser. This suits 600 companies, not millions.
- All matching results are drawn at once, with no pages.
- Search works with English letters and numbers only.
- Words of 1 to 3 letters get no spelling correction.
- Adding a state name to the search text finds nothing. Use the state filter.
- Part of a number needs at least 5 characters, including 3 digits in a row.
- Number mistakes are handled only for a 6-digit ending or an almost complete number.
- Other languages write names by sound, not meaning. Headings and most buttons stay in English.
- The CSV download is always the full list, not the filtered results.
