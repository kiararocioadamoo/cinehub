export type Gender = 'male' | 'female';

export interface Character {
  id: string;
  name: string;
  movie: string;
  gender: Gender;
  image: string;
}

export interface CharacterPair {
  male: Character;
  female: Character;
}

export const CHARACTERS: CharacterPair[] = [
  {
    male: {
      id: 'nick-dunne',
      name: 'Nick Dunne',
      movie: 'Gone Girl',
      gender: 'male',
      image: 'assets/characters/nick-dunne.jpeg',
    },
    female: {
      id: 'amy-dunne',
      name: 'Amy Dunne',
      movie: 'Gone Girl',
      gender: 'female',
      image: 'assets/characters/amy-dunne.jpeg',
    },
  },
  {
    male: {
      id: 'sebastian',
      name: 'Sebastian',
      movie: 'La La Land',
      gender: 'male',
      image: 'assets/characters/sebastian.jpeg',
    },
    female: {
      id: 'mia',
      name: 'Mia',
      movie: 'La La Land',
      gender: 'female',
      image: 'assets/characters/mia.jpeg',
    },
  },
  {
    male: {
      id: 'mark',
      name: 'Mark',
      movie: 'Possession',
      gender: 'male',
      image: 'assets/characters/mark.jpeg',
    },
    female: {
      id: 'anna',
      name: 'Anna',
      movie: 'Possession',
      gender: 'female',
      image: 'assets/characters/anna.jpeg',
    },
  },
  {
    male: {
      id: 'tom',
      name: 'Tom',
      movie: '(500) Days of Summer',
      gender: 'male',
      image: 'assets/characters/tom.jpeg',
    },
    female: {
      id: 'summer',
      name: 'Summer',
      movie: '(500) Days of Summer',
      gender: 'female',
      image: 'assets/characters/summer.jpeg',
    },
  },
  {
    male: {
      id: 'billy',
      name: 'Billy',
      movie: "Buffalo '66",
      gender: 'male',
      image: 'assets/characters/billy.jpeg',
    },
    female: {
      id: 'layla',
      name: 'Layla',
      movie: "Buffalo '66",
      gender: 'female',
      image: 'assets/characters/layla.jpeg',
    },
  },
  {
    male: {
      id: 'noah',
      name: 'Noah',
      movie: 'The Notebook',
      gender: 'male',
      image: 'assets/characters/noah.jpeg',
    },
    female: {
      id: 'allie',
      name: 'Allie',
      movie: 'The Notebook',
      gender: 'female',
      image: 'assets/characters/allie.jpeg',
    },
  },
  {
    male: {
      id: 'jesse',
      name: 'Jesse',
      movie: 'Before Sunrise',
      gender: 'male',
      image: 'assets/characters/jesse.jpeg',
    },
    female: {
      id: 'celine',
      name: 'Celine',
      movie: 'Before Sunrise',
      gender: 'female',
      image: 'assets/characters/celine.jpeg',
    },
  },
];
