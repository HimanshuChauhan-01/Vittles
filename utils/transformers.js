import { resolveMediaUrl } from "./media";

export function transformVendorToRestaurant(vendor) {
  const cuisineTypes = [
    "North Indian",
    "South Indian",
    "Chinese",
    "Italian",
    "Mexican",
    "Thai",
    "Bakery",
    "Burger",
    "Pizza",
    "Chai"
  ];
  const defaultCuisine = cuisineTypes[Math.floor(Math.random() * cuisineTypes.length)];

  return {
    id: vendor.id?.toString() || Math.random().toString(),
    name: vendor.name || "Gourmet Kitchen",
    cuisine: vendor.cuisine || defaultCuisine,
    rating: vendor.rating || (4 + Math.random() * 0.9).toFixed(1),
    distance: vendor.distance || `${(Math.random() * 5 + 0.5).toFixed(1)} km`,
    time: vendor.delivery_time || vendor.time || `${Math.floor(Math.random() * 20 + 20)} mins`,
    price: vendor.price || "Rs 200 for one",
    discount: vendor.discount || null,
    isPureVeg: Boolean(vendor.isPureVeg),
    image: resolveMediaUrl(vendor.image) || null,
    menu: vendor.menu || [],
    vendorData: vendor
  };
}

export function transformMenuItem(item) {
  const numericPrice = Number(item.price || item.item_price || 0);
  return {
    id: item.id?.toString() || item.menu_id?.toString() || Math.random().toString(),
    name: item.itemName || item.name || "Menu Item",
    description: item.description || "Freshly prepared with authentic spices.",
    price: numericPrice,
    formattedPrice: `Rs ${numericPrice}`,
    image: resolveMediaUrl(item.image || item.image_url),
    category: item.category || "Recommended",
    bestseller: Boolean(item.bestseller),
    available: item.available !== undefined ? item.available : true,
    isVeg: item.foodType ? item.foodType.toLowerCase() === "veg" : Boolean(item.isVeg)
  };
}
