# SplitEasy

A small expense splitter for a group of friends. Add the people, add what was spent, and SplitEasy shows the total, the equal share, and who owes whom. This is Week 1 of the CodGen internship: frontend only, data stays in the browser.

Live demo: https://spliteasy-project.netlify.app

## What it does

- **Group Setup:** pick a theme (Trip, Hostel, Flat rent, Party) and add 2 to 6 people. Empty names, duplicate names, and a 7th person are blocked. The header shows the chosen theme.
- **Add Expense:** description, amount greater than 0, who paid, and checkboxes for who shares the expense. All people share by default.
- **Expense History:** each added expense shows its description, amount, who paid, who split it, and a Delete button. A dashed placeholder shows when the list is empty.
- **Summary:** Total Spent and Equal Share per Person, calculated during render from the expense list.
- **Balances:** for each person, how much they paid and their net balance: Owed, Owes, or Settled.
- **Suggested Settlement:** the fewest payments that settle the group, shown below the balances.
- **Load Demo / Reset:** the header loads the exact test case from the brief or clears everything.
- **Saved data:** members, theme, and expenses stay in `localStorage` after a refresh.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
npm run preview  # serve the built files
```

Built with React 19 and Vite. No backend, no API, and no network calls at runtime.

## How the math works

All amounts are stored in paise (whole numbers) so sums never drift. Each expense adds its full amount to the person who paid and splits it across the people it is shared with. A person's balance is "paid minus share": positive means they should get money back, negative means they owe. When the amount does not divide evenly, the first sharers take one extra paisa each, so shares always add up to the full amount.

When everyone shares every expense, this is the same as "paid minus total / people", which is the rule in the brief.

The suggested settlement is simple: the biggest debtor pays the biggest creditor, and this repeats until everyone is at zero.

## Check it

Click **Load Demo** in the header. It loads the test case from the brief:

- People: Aman, Riya, Karan
- Aman paid ₹900 (Dinner), Riya paid ₹300 (Snacks), Karan paid nothing

Expected result:

- Total Spent: ₹1,200
- Equal Share per Person: ₹400
- Aman: Owed ₹500
- Riya: Owes ₹100
- Karan: Owes ₹400
- Suggested Settlement: Karan pays Aman ₹400, Riya pays Aman ₹100

## Deploy

`npm run build` writes static files to `dist/`. No server is needed.

- **Vercel:** import the GitHub repo. Vercel detects Vite. Use build command `npm run build` and output directory `dist`.
- **Netlify (backup):** import the repo with build command `npm run build` and publish directory `dist`.

## Notes

- The group and expenses are saved in `localStorage` under the key `spliteasy.v1`, so a refresh keeps the data. If the stored data is missing or malformed, the app starts empty.
- Minimum 2 people, maximum 6. Names must be unique and not empty, up to 24 characters. Amount is limited to ₹1,00,00,000.
- The UI is plain HTML, CSS, and React. There is no animation library and no 3D scene.
- The layout is a centered 960px two-column grid on desktop and one column on phones.
