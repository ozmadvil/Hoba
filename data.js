// Static lists for the site. Products and price history live in data/products.json.
window.HOBA_DATA = {
  departments: [
    { id: "women", name: "Women", icon: "👗", img: "assets/img/d-women.jpg" },
    { id: "men", name: "Men", icon: "👔", img: "assets/img/p4.jpg" },
    { id: "kids", name: "Kids", icon: "🧸", img: "assets/img/d-toys.jpg" },
    { id: "bags", name: "Bags", icon: "👜", img: "assets/img/d-bags.jpg" },
    { id: "sport", name: "Sports & Outdoors", icon: "⛺", img: "assets/img/p10.jpg" },
    { id: "beauty", name: "Beauty", icon: "💄", img: "assets/img/d-beauty.jpg" },
    { id: "home", name: "Home & Kitchen", icon: "🏠", img: "assets/img/p6.jpg" },
    { id: "electronics", name: "Electronics", icon: "🎧", img: "assets/img/d-electronics.jpg" },
    { id: "toys", name: "Toys", icon: "🪁", img: "assets/img/p8.jpg" },
    { id: "gaming", name: "Gaming", icon: "🎮", img: "assets/img/p11.jpg" },
    { id: "garden", name: "Garden & Tools", icon: "🛠️", img: "assets/img/p9.jpg" },
    { id: "pets", name: "Pets", icon: "🐾" },
    { id: "car", name: "Car", icon: "🚗" },
    { id: "office", name: "Office", icon: "🖊️" }
  ],
  // Short names used in the top menu, in menu order.
  menu: [
    ["women", "women"], ["men", "men"], ["kids", "kids"], ["bags", "bags"], ["beauty", "beauty"],
    ["sport", "sport & outdoors"], ["home", "home & kitchen"], ["electronics", "electronics"], ["toys", "toys"]
  ],
  popularCategories: [
    { name: "Wireless earbuds", img: "assets/img/p1.jpg", dept: "electronics" },
    { name: "Robot vacuums", img: "assets/img/p2.jpg", dept: "home" },
    { name: "Smartwatches", img: "assets/img/p3.jpg", dept: "electronics" },
    { name: "Running shoes", img: "assets/img/p4.jpg", dept: "men" },
    { name: "Coats", img: "assets/img/p5.jpg", dept: "women" },
    { name: "Backpacks", img: "assets/img/p13.jpg", dept: "bags" },
    { name: "Chargers", img: "assets/img/p7.jpg", dept: "electronics" },
    { name: "Building sets", img: "assets/img/p8.jpg", dept: "toys" },
    { name: "Kitchen knives", img: "assets/img/p12.jpg", dept: "home" },
    { name: "Monitors", img: "assets/img/p14.jpg", dept: "electronics" }
  ],
  trendingCategories: [
    "Winter coats", "Boots", "Jumpers", "Pyjamas", "Hair stylers", "Diffusers",
    "Tablets", "Portable speakers", "Security cameras", "LED lamps", "Pillows & duvets",
    "Suitcases", "Insulated bottles", "Kids' bikes", "Board games"
  ],
  everyday: [
    { name: "Cleaning", icon: "spray" },
    { name: "Laundry", icon: "washer" },
    { name: "Baby essentials", icon: "baby" },
    { name: "Pet food", icon: "paw" },
    { name: "Personal care", icon: "bottle" },
    { name: "Batteries", icon: "battery" },
    { name: "Stationery", icon: "pencil" }
  ],
  brands: [
    "Samsung", "Xiaomi", "Philips", "Lenovo", "Nike", "Adidas", "LEGO",
    "Dyson", "Sony", "JBL", "Bosch", "Tefal", "Anker", "Logitech"
  ],
  finestBrands: [
    "Samsung", "Sony", "Philips", "Bosch",
    "Nike", "Adidas", "Puma", "New Balance",
    "Apple", "Lenovo", "HP", "Logitech",
    "LEGO", "Hasbro", "Mattel", "Ravensburger",
    "Dyson", "Tefal", "Ninja", "KitchenAid",
    "Anker", "JBL", "Garmin", "Xiaomi"
  ]
};
