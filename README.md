# Kanto Field Guide

A React Pokédex for browsing, searching and comparing Pokémon, building a team of up to six, and playing a silhouette quiz.

## Run it

```bash
npm install
npm run dev      # development server
npm run build    # production build
npm run preview  # preview the build
```

## Routes

| Route          | Page                                            |
| -------------- | ----------------------------------------------- |
| `/`            | Field guide: search, filter, sort, grid or list |
| `/pokemon/:id` | Pokémon details                                 |
| `/team`        | Team builder                                    |
| `/compare`     | Compare two Pokémon                             |
| `/quiz`        | Who’s that Pokémon?                             |
| `/faq`         | FAQ                                             |

Unknown routes show a not-found page.

## Data source

Live data comes from [PokéAPI](https://pokeapi.co), with artwork from the PokeAPI sprites repository. If live data fails, the field guide switches to a bundled 25-Pokémon classroom sample.

## Live URL

https://YOUR-PROJECT.vercel.app
