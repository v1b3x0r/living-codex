import { CapsuleEngine } from "../engine";

import type { CapsuleContract, OperationResponse } from "../capsule";

import { createRestaurantWorld } from "./multi-branch-restaurant-owner";

function unwrap<T>(result: OperationResponse<T>): T {
  if (!result.ok) {
    throw new Error(`${result.error}: ${result.why}`);
  }

  return result.value;
}

function assert(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }

  console.log(`PASS: ${message}`);
}

// --------------------------------------------------
// 1. Create the reference world
// --------------------------------------------------

const engine = new CapsuleEngine();

const restaurant = await createRestaurantWorld(engine);

console.table(engine.getCapsuleList());

assert(
  engine.getCapsuleList().length === 11,
  "Organization contains 11 capsules",
);

assert(
  engine.getRootCapsuleList().length === 1,
  "Organization contains one root capsule",
);

// --------------------------------------------------
// 2. Discover Branch A
// --------------------------------------------------

const branchASummary = restaurant
  .getChildCapsuleList()
  .find((capsule) => capsule.title === "Branch A");

if (!branchASummary) {
  throw new Error("Branch A not found.");
}

const branchA: CapsuleContract | undefined = engine.getCapsule(
  branchASummary.id,
);

if (!branchA) {
  throw new Error("Branch A is unavailable.");
}

// --------------------------------------------------
// 3. Verify contextual role isolation
// --------------------------------------------------

unwrap(await branchA.setEntityRole("mary", "Regional Manager"));

assert(
  branchA.getEntityList().find((entity) => entity.id === "mary")?.role ===
    "Regional Manager",
  "Mary's role changed within Branch A",
);

assert(
  restaurant.getEntityList().find((entity) => entity.id === "mary")?.role ===
    "Co-owner",
  "Mary remains a co-owner at the organization level",
);

// --------------------------------------------------
// 4. Full organization backup
// --------------------------------------------------

const backup = unwrap(await engine.createBackup(restaurant.id));

const restoredEngine = new CapsuleEngine();

unwrap(await restoredEngine.restoreBackup(backup));

assert(restoredEngine.getCapsuleList().length === 11, "All capsules restored");

const restoredBackup = unwrap(await restoredEngine.createBackup(restaurant.id));

// Compare domain snapshots, not backup metadata.

assert(
  JSON.stringify(backup.capsule) === JSON.stringify(restoredBackup.capsule),
  "Full organization snapshot preserved",
);

// --------------------------------------------------
// 5. Independent branch backup
// --------------------------------------------------

const branchBackup = unwrap(await engine.createBackup(branchA.id));

const branchEngine = new CapsuleEngine();

unwrap(await branchEngine.restoreBackup(branchBackup));

assert(
  branchEngine.getCapsuleList().length === 4,
  "Branch A restored with its three departments",
);

assert(
  branchEngine.getRootCapsuleList()[0]?.id === branchA.id,
  "Branch A becomes an independent root",
);

const restoredBranchBackup = unwrap(
  await branchEngine.createBackup(branchA.id),
);

assert(
  JSON.stringify(branchBackup.capsule) ===
    JSON.stringify(restoredBranchBackup.capsule),
  "Branch snapshot preserved",
);

console.table(branchEngine.getCapsuleList());

console.log("Restaurant reference scenario completed.");
