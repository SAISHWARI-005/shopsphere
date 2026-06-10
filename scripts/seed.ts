// scripts/seed.ts
const categories = [
  { name: 'Clothing',   section: 'men',   icon: '👕' },
  { name: 'Footwear',   section: 'men',   icon: '👟' },
  { name: 'Eyewear',    section: 'men',   icon: '🕶️' },
  { name: 'Watches',    section: 'men',   icon: '⌚' },
  { name: 'Clothing',   section: 'women', icon: '👗' },
  { name: 'Footwear',   section: 'women', icon: '👠' },
  { name: 'Eyewear',    section: 'women', icon: '🕶️' },
  { name: 'Watches',    section: 'women', icon: '⌚' },
  { name: 'Clothing',   section: 'kids',  icon: '🧒' },
  { name: 'Footwear',   section: 'kids',  icon: '👟' },
  { name: 'Eyewear',    section: 'kids',  icon: '🕶️' },
  { name: 'Watches',    section: 'kids',  icon: '⌚' },
];
// POST each to /api/categories after server starts