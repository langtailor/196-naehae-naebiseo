import cards from "./cards.json";

export const services = cards.map(card => ({
  ...card,
  href: card.id === "saju" && card.status === "available" ? "/persona/saju" : null,
}));
