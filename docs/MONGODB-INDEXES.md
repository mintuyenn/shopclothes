# MongoDB indexes

The application disables Mongoose automatic index creation in production.
Review the model index declarations before creating indexes in MongoDB Atlas.

The `backend/scripts/ensure-indexes.js` script uses `Model.createIndexes()`:
it adds declared indexes and does not drop existing indexes. It requires an
explicit `INDEX_DB_URI` and `--confirm`; it also checks for duplicate Cart
documents and duplicate User phone values before attempting to add unique
indexes.

```powershell
Set-Location backend
node scripts/ensure-indexes.js --confirm
```

The script loads `backend/.env`; alternatively, provide `INDEX_DB_URI` through
the process environment or deployment secret store. Do not put the connection
string in source control or paste it into logs/chat.
Creating indexes on a populated Atlas database can consume resources while
MongoDB builds them. Review the target database, check existing index definitions
and duplicate data, and run the command during an appropriate maintenance window.
The script reports index names it observed being added; it does not report query
performance measurements.

The GitHub Actions workflow `.github/workflows/mongodb-indexes.yml` runs after
changes to the relevant model/index scripts are pushed to `main`. Configure
`INDEX_DB_URI` as a secret in the GitHub `production` environment. The workflow
uses the Node.js 20 runtime and refuses to connect if the secret is missing.

The existing `User.phone` field is declared unique. Atlas currently contains
duplicate phone values, so its unique index cannot be created until those
records are reviewed and corrected. The script checks this condition before
creating indexes and stops without changing data if duplicates remain. Until
the duplicates are resolved, the workflow will fail safely before creating
indexes on a deployment that includes these model changes.

## Index-to-query inventory

| Collection | Index | Query supported |
|---|---|---|
| `Category` | `{ parentId: 1 }` | Build category tree / children lookup |
| `Product` | `{ categoryId: 1, createdAt: -1 }` | Category listing and related products by newest |
| `Product` | `{ categoryId: 1, price: 1 }` | Category listing sorted/filtered by price |
| `Product` | `{ createdAt: -1 }` | Latest products |
| `Order` | `{ userId: 1, createdAt: -1 }` | User order history |
| `Order` | `{ createdAt: -1 }` | Admin order listing |
| `Order` | `{ orderStatus: 1, createdAt: -1 }` | Status-filtered dashboard orders |
| `Review` | `{ productId: 1, createdAt: -1 }` | Product reviews, newest first |
| `Cart` | unique `{ userId: 1 }` | One cart lookup per user |
| `Wishlist` | unique `{ userId: 1 }` | Wishlist lookup per user |
| `Discount` | `{ isActive: 1, startDate: 1, endDate: 1 }` | Active discount/date filtering |
| `Discount` | `{ discountType: 1, createdAt: -1 }` | Discount-type listing, newest first |
| `User` | `{ role: 1, createdAt: -1 }` | Admin user listing |

Existing unique lookup indexes on user identity fields, order code, review
uniqueness, and discount code are retained. The redundant `{ code: 1,
isActive: 1 }` index is not declared because the unique `{ code: 1 }` index
already supports voucher-code lookup. Search indexes are out of scope here.
