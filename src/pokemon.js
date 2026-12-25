export const starters = [
  { id: 1, name: 'Bulbasaur', type: 'Grass', color: '#78C850', description: 'A Grass-type seed Pokémon. It evolves into Ivysaur at level 16, then into Venusaur at level 32.' },
  { id: 4, name: 'Charmander', type: 'Fire', color: '#F08030', description: 'A Fire-type lizard Pokémon with a flame on its tail. It evolves into Charmeleon at level 16, then into Charizard at level 36.' },
  { id: 7, name: 'Squirtle', type: 'Water', color: '#6890F0', description: 'A Water-type turtle Pokémon that hides in its shell. It evolves into Wartortle at level 16, then into Blastoise at level 36.' },
]

export const others = [
  { id: 25, name: 'Pikachu', type: 'Electric', color: '#F8D030', description: 'An Electric-type mouse Pokémon that stores power in its cheeks. It evolves into Raichu when exposed to a Thunder Stone.' },
  { id: 74, name: 'Geodude', type: 'Rock', color: '#B8A038', description: 'A Rock-type boulder Pokémon often found on mountain paths. It evolves into Graveler at level 25, then into Golem when traded.' },
  { id: 133, name: 'Eevee', type: 'Normal', color: '#A8A878', description: 'A Normal-type Pokémon with unstable genes. It can evolve into Vaporeon, Jolteon or Flareon using Water, Thunder or Fire Stones.' },
]

export const roster = [...starters, ...others]

export const artworkUrl = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`