import { describe, expect, it, jest } from "@jest/globals";
import Cart from "../src/models/cartModel.js";
import Category from "../src/models/categogyModel.js";
import Discount from "../src/models/discountModel.js";
import Order from "../src/models/orderModel.js";
import Product from "../src/models/productModel.js";
import Review from "../src/models/reviewModel.js";
import User from "../src/models/userModel.js";
import Wishlist from "../src/models/wishlistModel.js";
import {
  assertNoDuplicateCarts,
  assertNoDuplicateUserPhones,
  ensureModelIndexes,
} from "../scripts/ensure-indexes.js";

function declaresIndex(model, keys, requiredOptions = {}) {
  return model.schema.indexes().some(([declaredKeys, options]) => {
    if (JSON.stringify(declaredKeys) !== JSON.stringify(keys)) {
      return false;
    }

    return Object.entries(requiredOptions).every(
      ([key, value]) => options[key] === value,
    );
  });
}

describe("MongoDB index declarations", () => {
  it("declares indexes for observed product, order, and review queries", () => {
    expect(Product.schema.options.timestamps).toBe(true);
    expect(declaresIndex(Product, { categoryId: 1, createdAt: -1 })).toBe(true);
    expect(declaresIndex(Product, { categoryId: 1, price: 1 })).toBe(true);
    expect(declaresIndex(Product, { createdAt: -1 })).toBe(true);

    expect(declaresIndex(Order, { orderCode: 1 }, { unique: true })).toBe(true);
    expect(declaresIndex(Order, { userId: 1, createdAt: -1 })).toBe(true);
    expect(declaresIndex(Order, { createdAt: -1 })).toBe(true);
    expect(declaresIndex(Order, { orderStatus: 1, createdAt: -1 })).toBe(true);

    expect(
      declaresIndex(
        Review,
        { userId: 1, productId: 1, orderId: 1 },
        { unique: true },
      ),
    ).toBe(true);
    expect(declaresIndex(Review, { productId: 1, createdAt: -1 })).toBe(true);
  });

  it("declares only non-redundant lookup indexes for relevant collections", () => {
    expect(declaresIndex(Cart, { userId: 1 }, { unique: true })).toBe(true);
    expect(declaresIndex(Wishlist, { userId: 1 }, { unique: true })).toBe(true);
    expect(declaresIndex(Discount, { code: 1 }, { unique: true })).toBe(true);
    expect(declaresIndex(Discount, { code: 1, isActive: 1 })).toBe(false);
    expect(
      declaresIndex(Discount, { isActive: 1, startDate: 1, endDate: 1 }),
    ).toBe(true);
    expect(
      declaresIndex(Discount, { discountType: 1, createdAt: -1 }),
    ).toBe(true);
    expect(declaresIndex(Category, { parentId: 1 })).toBe(true);
    expect(declaresIndex(User, { role: 1, createdAt: -1 })).toBe(true);
    expect(declaresIndex(User, { username: 1 }, { unique: true })).toBe(true);
    expect(declaresIndex(User, { email: 1 }, { unique: true })).toBe(true);
  });
});

describe("additive index creation", () => {
  it("is idempotent and reports created indexes without dropping existing ones", async () => {
    const indexNames = ["_id_"];
    const model = {
      modelName: "Category",
      collection: {
        name: "categories",
        indexes: jest.fn(async () => indexNames.map((name) => ({ name }))),
      },
      db: {
        db: {
          listCollections: jest.fn(() => ({
            toArray: async () => [{ name: "categories" }],
          })),
        },
      },
      createIndexes: jest.fn(async () => {
        if (!indexNames.includes("parentId_1")) {
          indexNames.push("parentId_1");
        }
      }),
    };

    const firstRun = await ensureModelIndexes([model]);
    const secondRun = await ensureModelIndexes([model]);

    expect(firstRun).toEqual([
      { model: "Category", created: ["parentId_1"] },
    ]);
    expect(secondRun).toEqual([{ model: "Category", created: [] }]);
    expect(model.createIndexes).toHaveBeenCalledTimes(2);
    expect(model.collection.dropIndex).toBeUndefined();
  });

  it("rejects a unique Cart index when duplicate user carts exist", async () => {
    const cartModel = {
      aggregate: jest.fn().mockResolvedValue([{ _id: "user-1", count: 2 }]),
    };

    await expect(assertNoDuplicateCarts(cartModel)).rejects.toThrow(
      "duplicate userId documents exist",
    );
  });

  it("rejects a unique User phone index when duplicate phone values exist", async () => {
    const userModel = {
      aggregate: jest.fn().mockResolvedValue([{ _id: "redacted", count: 2 }]),
    };

    await expect(assertNoDuplicateUserPhones(userModel)).rejects.toThrow(
      "duplicate phone documents exist",
    );
  });
});
