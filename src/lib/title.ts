/** Capitalises the first letter of each word. Words that already hold a capital (API, iPhone) and emails or web addresses are left alone. */
export const toTitleCase = (text: string) =>
  text
    .split(" ")
    .map((word) => {
      if (/[A-Z@]/.test(word) || word.includes("www.") || word.startsWith("http")) return word;
      return word.replace(/(^[^a-z0-9]*|[-/])([a-z])/g, (_, before: string, letter: string) => before + letter.toUpperCase());
    })
    .join(" ");
