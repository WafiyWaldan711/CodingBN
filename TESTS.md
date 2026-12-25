## Acceptance Testing:

| #   | Pass/Fail |
| --- | --------- |
| 1   | Pass      |
| 2   | Pass      |
| 3   | Pass      |
| 4   | Pass      |
| 5   | Pass      |
| 6   | Pass      |
| 7   | Pass      |
| 8   | Pass      |
| 9   | Pass      |
| 10  | Pass      |
| 11  | Pass      |
| 12  | Pass      |
| 13  | Pass      |
| 14  | Pass      |
| 15  | Pass      |
| 16  | Pass      |

1. The field guide loads 12 Pokémon with no console errors.
2. Searching pika finds Pikachu. Clearing the search restores the full first page immediately.
3. Selecting the Electric type returns only Electric Pokémon.
4. Switching to the classroom sample shows 25 Pokémon and a clear sample notice.
5. Blocking pokeapi.co in DevTools and reloading shows the sample fallback notice instead of a broken page.
6. Adding a Pokémon updates the team count. Refreshing the page keeps the team.
7. Adding a seventh Pokémon is blocked with a clear disabled state or message.
8. Opening /#/pokemon/25 directly on Vercel loads Pikachu with stats, type matchups, evolution and training facts.
9. A direct URL for a live Pokémon outside the sample, such as /#/pokemon/26, loads Raichu.
10. The team builder updates coverage, shared weaknesses and average stats when a member changes.
11. Compare updates the URL, highlights higher stats, swaps sides and stacks correctly on a phone.
12. The quiz completes all eight rounds, reveals artwork after answering, and keeps the best score after a refresh.
13. The theme toggle persists after a refresh.
14. At 390px wide there is no horizontal scrolling and no clipped controls.
15. Keyboard-only navigation reaches every control, and focus is always visible.
16. The README includes setup steps, routes and the live URL.
