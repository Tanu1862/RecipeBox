export const seedUsers=[
  {name:"RecipeBox Admin",username:"admin",email:"admin@recipebox.com",role:"admin",bio:"Keeping the RecipeBox kitchen welcoming."},
  ...Array.from({length:11},(_,i)=>({name:["Asha Mehta","Marco Rossi","Lina Chen","Sofia Alvarez","Noah Williams","Priya Nair","Ethan Cole","Maya Patel","Omar Haddad","Emma Laurent","Kenji Sato"][i],username:`user${i+1}`,email:`user${i+1}@recipebox.com`,role:"user",bio:["Indian comfort-food enthusiast","Italian home cook","Weeknight recipe explorer","Mexican food storyteller","Weekend baker","South Indian flavor lover","Healthy meal prep cook","Plant-forward recipe creator","Middle Eastern food fan","French pastry learner","Japanese home cooking enthusiast"][i]}))
];
export const recipeSeeds=[
 ["Creamy Butter Chicken","Indian","Dinner",["chicken","tomato","cream"],["comfort","protein"],45],["Garden Pesto Pasta","Italian","Dinner",["pasta","basil","parmesan"],["quick","vegetarian"],25],
 ["Ginger Fried Rice","Chinese","Lunch",["rice","ginger","peas"],["quick","vegan"],20],["Roasted Vegetable Tacos","Mexican","Dinner",["tortilla","bell pepper","beans"],["vegan","weeknight"],30],
 ["Blueberry Oat Pancakes","Continental","Breakfast",["oats","blueberry","milk"],["breakfast","family"],20],["Masala Dosa","Indian","Breakfast",["rice","lentils","potato"],["south-indian","vegetarian"],60],
 ["Lemon Herb Salmon","Continental","Dinner",["salmon","lemon","herbs"],["healthy","protein"],28],["Chickpea Buddha Bowl","Mediterranean","Lunch",["chickpea","quinoa","spinach"],["vegan","healthy"],25],
 ["Shakshuka Skillet","Middle Eastern","Breakfast",["egg","tomato","pepper"],["brunch","one-pan"],35],["Apple Cinnamon Galette","French","Dessert",["apple","flour","cinnamon"],["baking","dessert"],70],
 ["Miso Udon Soup","Japanese","Dinner",["udon","miso","mushroom"],["soup","quick"],25],["Mango Lassi","Indian","Beverage",["mango","yogurt","cardamom"],["drink","summer"],8],
 ["Classic Margherita Pizza","Italian","Dinner",["flour","tomato","mozzarella"],["family","baking"],90],["Black Bean Enchiladas","Mexican","Dinner",["beans","tortilla","cheese"],["vegetarian","comfort"],50],
 ["Thai Coconut Curry","Thai","Dinner",["coconut milk","tofu","vegetables"],["vegan","curry"],35],["French Onion Soup","French","Lunch",["onion","stock","bread"],["soup","comfort"],75],
 ["Avocado Toast Trio","Continental","Breakfast",["avocado","bread","lemon"],["quick","breakfast"],12],["Paneer Tikka Skewers","Indian","Snack",["paneer","yogurt","pepper"],["protein","party"],40],
 ["Sesame Soba Salad","Japanese","Lunch",["soba","sesame","cucumber"],["quick","healthy"],22],["Chocolate Lava Cakes","French","Dessert",["chocolate","butter","egg"],["dessert","baking"],30],
 ["Mediterranean Grain Bowl","Mediterranean","Lunch",["farro","tomato","feta"],["healthy","meal-prep"],35],["Spiced Lentil Soup","Indian","Lunch",["lentils","carrot","cumin"],["vegan","soup"],40],
];
export const imageUrls=["https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&q=80","https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80"];
