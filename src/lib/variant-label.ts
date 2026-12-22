/** Texte court décrivant une déclinaison, sans les valeurs « Unique ». */
export function variantLabel(color: string, size: string) {
  return [color, size].filter((v) => v && v.toLowerCase() !== "unique").join(" · ");
}
