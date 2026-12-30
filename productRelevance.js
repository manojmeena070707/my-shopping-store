const rules = [
  ["shoe care", "shoe polish|shoe cleaner|shoe brush|shoe lace|shoe laces|insoles"],
  ["watch accessories", "watch strap|watch band|watch case|watch straps"],
  ["slippers", "slippers?|flip flops?|flipflops?|chappals?|chapals?|slides?|bath slippers?"],
  ["sandals", "sandals?"],
  ["heels", "heels?|pumps?|stilettos?"],
  ["boots", "boots?"],
  ["shoes", "shoes?|sneakers?|trainers?|loafers?|jootey|jute"],
  ["watches", "smart ?watches|smart ?watch|watches|watch|wristwatch|wrist watch|ghadi"],
  ["handbags", "handbags?|hand bags?|purses?|tote bags?|sling bags?|backpacks?"],
  ["wallets", "wallets?"],
  ["sunglasses", "sunglasses|sun glasses|goggles"],
  ["jewellery", "jewellery|jewelry|earrings?|necklaces?|bracelets?|rings?|bangles?"],
  ["t shirts", "t shirts?|tshirts?|tees?"],
  ["shirts", "shirts?"],
  ["jeans", "jeans|denim pants"],
  ["trousers", "trousers?|pants?|joggers?|leggings?"],
  ["sarees", "sarees?|saris?"],
  ["kurtis", "kurtis?|kurtas?|kurti sets?"],
  ["dresses", "dresses|dress|gowns?|lehenga|lehengas?"],
  ["jackets", "jackets?|hoodies?|sweaters?|sweatshirts?"],
  ["headphones", "headphones?|headsets?|earbuds?|earphones?"],
  ["speakers", "speakers?|soundbars?"],
  ["phone accessories", "phone cases?|mobile covers?|phone covers?|chargers?|charging cables?|screen guards?"],
  ["phones", "smartphones?|mobile phones?|mobiles?|phones?"],
  ["laptops", "laptops?|notebooks?"],
  ["skincare", "serums?|moisturizers?|face wash|sunscreen|creams?"],
  ["makeup", "lipsticks?|mascara|foundation|eyeliner|makeup"],
  ["cookware", "cookware|frying pans?|kettles?|pressure cookers?"],
  ["bedding", "bedsheets?|bed sheets?|pillows?|blankets?|duvets?"],
  ["decor", "vases?|wall art|home decor|cushions?"],
  ["toys", "toys?|dolls?|puzzles?"]
];
const hindi = [
  [/चप्पल|स्लीपर/g, " slippers "], [/जूते|जूता/g, " shoes "],
  [/घड़ी|घड़ी/g, " watch "], [/सैंडल/g, " sandals "]
];
function normalize(value) {
  let s = String(value || "").toLowerCase();
  for (const [pattern, replacement] of hindi) s = s.replace(pattern, replacement);
  return s.replace(/[^a-z0-9]+/g, " ").trim().replace(/ +/g, " ");
}
const compiled = rules.map(([type, pattern]) => ({type, pattern, re: new RegExp("(^| )(" + pattern + ")( |$)")}));
function classifyText(value) {
  const s = normalize(value);
  return compiled.find(rule => rule.re.test(s))?.type || "";
}
function classifyProduct(row) {
  return classifyText(row.name) || classifyText(row.subcategory) || classifyText(row.category);
}
function parseSearch(value) {
  const normalized = normalize(value);
  const rule = compiled.find(r => r.re.test(normalized));
  if (!rule) return {type: "", terms: normalized.split(" ").filter(Boolean)};
  const remainder = normalized.replace(rule.re, " ").trim();
  return {type: rule.type, terms: remainder.split(" ").filter(Boolean)};
}
// The same ordered rules are used for search and recommendations in PostgreSQL.
function typeCase(column) {
  const normalized = "(' ' || trim(regexp_replace(lower(coalesce(" + column + ", '')), '[^a-z0-9]+', ' ', 'g')) || ' ')";
  return "(CASE " + compiled.map(({type, pattern}) =>
    "WHEN " + normalized + " ~ ' (" + pattern + ") ' THEN '" + type + "'"
  ).join(" ") + " ELSE NULL END)";
}
const productTypeSql = "coalesce(" + ["name", "subcategory", "category"].map(typeCase).join(", ") + ")";
module.exports = { normalize, classifyProduct, parseSearch, productTypeSql };
