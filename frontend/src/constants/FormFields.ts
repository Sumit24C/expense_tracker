export const formFields = [
  {
    name: "vegetables",
    label: "Vegetables",
    items: [
      "Tomato",
      "Spinach",
      "Potato",
      "Onion",
      "Carrot",
      "Cabbage",
      "Cauliflower",
    ],
  },
  {
    name: "ration",
    label: "Ration",
    items: [
      "Rice",
      "Wheat",
      "Toor Dal",
      "Moong Dal",
      "Chana Dal",
      "Sugar",
      "Salt",
      "Oil",
    ],
  },
  {
    name: "dailyGoods",
    label: "Daily Goods",
    items: ["Milk", "Curd", "Bread", "Eggs", "Tea", "Coffee"],
  },
  {
    name: "otherEssentials",
    label: "Other Essentials",
    items: ["Soap", "Shampoo", "Detergent", "Toothpaste", "Dishwash"],
  },
] as const;

export type ExpenseCategory = (typeof formFields)[number]["name"];

export type FormValues = {
  date: string;
} & {
  [K in ExpenseCategory]: Partial<
    Record<(typeof formFields)[number]["items"][number], number>
  >;
};
