## Test Cases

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

## Demonstrations

**Cancelled replacement (test 2):**

- Team was Bulbasaur, Charmander, Squirtle. I filtered to Normal and tried to add Eevee.
- All three members were offered as replacements, and Cancel kept the original three.
- Result: Pass

**Confirmed replacement (test 4):**

- I tried to add Eevee again and clicked Replace Bulbasaur.
- Eevee took Bulbasaur's slot, the team still had three members, and the captain was cleared.
- Result: Pass

**Restored team after reload (test 5):**

- I made Squirtle captain, filtered to Fire and reloaded.
- The same three members came back in the same order, and Squirtle was still captain.
- Result: Pass

## Other features still working

- Search and type filters:
  I searched for a name and chose a type. Only matching cards showed, the count updated, and Clear filters restored all eight. Result: Pass
  ;
- API details (Show details, Loading, Refresh facts):
  I clicked Show details on a card. Height, weight and primary type loaded with Saved copy or Live and a last fetched time, and Refresh facts worked. Result: Pass

- Trainer notes (add, edit, delete, reload):
  I added, edited and deleted a note, then reloaded. The notes I kept were still there. Result: Pass
