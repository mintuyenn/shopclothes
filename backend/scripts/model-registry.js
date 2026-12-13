import Cart from "../src/models/cartModel.js";
import Category from "../src/models/categogyModel.js";
import Discount from "../src/models/discountModel.js";
import Order from "../src/models/orderModel.js";
import Product from "../src/models/productModel.js";
import Review from "../src/models/reviewModel.js";
import User from "../src/models/userModel.js";
import Wishlist from "../src/models/wishlistModel.js";

export const models = [
  Category,
  Product,
  User,
  Order,
  Review,
  Cart,
  Wishlist,
  Discount,
];
