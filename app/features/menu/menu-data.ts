export type MenuItem =
  | { name: string; price: number; halfPrice?: never; fullPrice?: never }
  | { name: string; halfPrice: number; fullPrice: number; price?: never };

export type MenuSection = {
  name: string;
  image: string;
  items: MenuItem[];
};

export const menuSections: MenuSection[] = [
  {
    name: "Beverages",
    image: "/images/noodles.jpg",
    items: [
      { name: "Black tea", price: 8 },
      { name: "Milk tea", price: 12 },
      { name: "Green tea", price: 15 },
      { name: "Coffee", price: 20 },
      { name: "Black coffee", price: 20 },
      { name: "Lemon Tea", price: 15 },
    ],
  },
  {
    name: "Breakfast",
    image: "/images/thali.jpg",
    items: [
      { name: "Plain roti (2pc)", price: 15 },
      { name: "Roti sabji (2pc)", price: 30 },
      { name: "Plain Paratha (1pc)", price: 25 },
      { name: "Paratha Sabji (1pc)", price: 35 },
      { name: "Puri Sabji (3pc)", price: 30 },
    ],
  },
  {
    name: "Snacks & Quick Bites",
    image: "/images/momos.jpg",
    items: [
      { name: "French Fries", price: 40 },
      { name: "Chicken Pakora (5pc)", price: 50 },
      { name: "Veg Pakora(5pc)", price: 30 },
      { name: "Paneer Pakora(5pc)", price: 50 },
      { name: "Chicken Drum Stick(5pc)", price: 100 },
      { name: "Veg Cutlet", price: 40 },
      { name: "Onion Pakora (5pc)", price: 30 },
      { name: "Chicken Dry Fry", price: 120 },
      { name: "Plain Omelette", price: 20 },
      { name: "Masala Omlate", price: 30 },
      { name: "Bread Toast (2pc)", price: 20 },
      { name: "Bread Toast With Omlate (2pc)", price: 40 },
    ],
  },
  {
    name: "Chinese – Fried Rice, Pulao & Biryani",
    image: "/images/biryani.jpg",
    items: [
      { name: "Cicken Fried Rice", halfPrice: 50, fullPrice: 100 },
      { name: "Veg Fried Rice", halfPrice: 40, fullPrice: 70 },
      { name: "Egg Fried Rice", halfPrice: 50, fullPrice: 80 },
      { name: "Mixed Fried", halfPrice: 70, fullPrice: 110 },
      { name: "Veg Pulao", halfPrice: 40, fullPrice: 70 },
      { name: "Egg Pulao", halfPrice: 50, fullPrice: 80 },
      { name: "Chicken Pulao", halfPrice: 60, fullPrice: 100 },
      { name: "Veg Biryani", halfPrice: 50, fullPrice: 80 },
      { name: "Egg Biryani", halfPrice: 60, fullPrice: 100 },
      { name: "Chicken Biryani", halfPrice: 70, fullPrice: 120 },
    ],
  },
  {
    name: "Chinese – Hakka Noodles",
    image: "/images/noodles.jpg",
    items: [
      { name: "Chicken Hakka Noodles", halfPrice: 60, fullPrice: 100 },
      { name: "Veg Hakka Noodles", halfPrice: 40, fullPrice: 70 },
      { name: "Egg Hakka Noodles", halfPrice: 50, fullPrice: 80 },
      { name: "Mixed Hakka Noodles", halfPrice: 70, fullPrice: 110 },
    ],
  },
  {
    name: "Chinese – Manchurian",
    image: "/images/curry.jpg",
    items: [
      { name: "Chicken Manchurian", halfPrice: 70, fullPrice: 130 },
      { name: "Veg Manchurian", halfPrice: 40, fullPrice: 70 },
    ],
  },
  {
    name: "Rolls",
    image: "/images/momos.jpg",
    items: [
      { name: "Veg Roll", price: 50 },
      { name: "Egg Roll", price: 60 },
      { name: "Chicken Roll", price: 80 },
    ],
  },
  {
    name: "Momos",
    image: "/images/momos.jpg",
    items: [
      { name: "Chicken Steamed Momo", price: 50 },
      { name: "Chicken Fried momo", price: 60 },
      { name: "Veg Steamed Momo", price: 40 },
      { name: "Veg Fried Momo", price: 45 },
    ],
  },
  {
    name: "Lunch – Curries & Accompaniments",
    image: "/images/curry.jpg",
    items: [
      { name: "Chicken Curry", price: 100 },
      { name: "Chicken Butter Masala", price: 160 },
      { name: "Chilli Chicken (Boneless)", price: 130 },
      { name: "Chilli Chicken (With Bone)", price: 120 },
      { name: "Mutton Curry", price: 150 },
      { name: "Mutton Masala", price: 180 },
      { name: "Fish Curry", price: 50 },
      { name: "Fish Fry", price: 35 },
      { name: "Dal Butter Fry", price: 40 },
      { name: "Dal Tadka", price: 50 },
      { name: "Dal Butter Tadka", price: 60 },
      { name: "Egg Tadka", price: 70 },
      { name: "Egg Curry", price: 50 },
    ],
  },
  {
    name: "Thali",
    image: "/images/thali.jpg",
    items: [
      { name: "Veg Thali", price: 60 },
      { name: "Egg Thali", price: 70 },
      { name: "Fish Thali (Rohu Fish)", price: 90 },
      { name: "Chicken Thali", price: 100 },
      { name: "Mutton Thali", price: 150 },
    ],
  },
];
