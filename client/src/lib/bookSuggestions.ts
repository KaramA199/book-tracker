const BOOK_SUGGESTIONS = [
  "Dune",
  "The Hobbit",
  "Pride and Prejudice",
  "1984",
  "The Great Gatsby",
  "To Kill a Mockingbird",
  "The Catcher in the Rye",
  "Brave New World",
  "The Alchemist",
  "Slaughterhouse-Five",
];

export function randomBookSuggestion(): string {
  return BOOK_SUGGESTIONS[Math.floor(Math.random() * BOOK_SUGGESTIONS.length)];
}
