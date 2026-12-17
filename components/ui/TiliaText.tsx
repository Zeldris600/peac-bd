export function TiliaText({ text }: { text: string }) {
  const parts = text.split(/(Tilia(?:'s)?)/g);
  return parts.map((part, index) =>
    part === "Tilia" || part === "Tilia's" ? (
      <span key={index} className="tilia">{part}</span>
    ) : (
      part
    ),
  );
}
