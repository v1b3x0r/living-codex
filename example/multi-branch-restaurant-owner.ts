/**
 * Reference Scenario 02: Multi-branch Restaurant
 *
 * Problem Domain
 * --------------
 * A restaurant group is jointly owned by three people
 * and operates two branches.
 *
 * The organization maintains a management department
 * and an accounting department.
 *
 * Each branch contains a kitchen, food service,
 * and cashier department.
 *
 * Each department contains one or two participants.
 * A participant may appear in multiple organizational
 * contexts under different roles.
 *
 * Domain Requirements
 * -------------------
 * 1. Each organizational unit has its own identity,
 *    purpose, entities, and memories.
 *
 * 2. Entity identifiers may be shared across contexts.
 *
 * 3. Changing an entity's role within one capsule
 *    must not affect its role in another capsule.
 *
 * 4. Memories belong to the context in which
 *    they are recorded.
 *
 * 5. Different departments may record different
 *    perspectives of the same real-world event.
 *
 * Preservation Requirements
 * -------------------------
 * 6. The entire organization can be backed up
 *    and restored into another engine instance.
 *
 * 7. Each branch can be backed up independently.
 *
 * 8. Restoration preserves identities, internal
 *    relationships, roles, memory identifiers,
 *    timestamps, and content.
 *
 * Scope
 * -----
 * Organizational memory and contextual relationships.
 *
 * Order processing, payment calculation, packet routing,
 * and restaurant automation are excluded.
 */

import type { CapsuleContract, OperationResponse } from "../capsule";

import type { EngineContract } from "../engine";

// Operation result handling

function unwrap<T>(result: OperationResponse<T>): T {
  if (!result.ok) {
    throw new Error(`${result.error}: ${result.why}`);
  }

  return result.value;
}

// Reference world

export async function createRestaurantWorld(
  engine: EngineContract,
): Promise<CapsuleContract> {
  // --------------------------------------------------
  // 1. Organization
  // --------------------------------------------------

  const restaurant = unwrap(
    await engine.createCapsule({
      title: "Mackerel House",
      purpose: "Multi-branch restaurant operations",
    }),
  );

  const management = unwrap(
    await engine.createCapsule({
      title: "Management",
      purpose: "Business planning and operations",
    }),
  );

  const accounting = unwrap(
    await engine.createCapsule({
      title: "Accounting",
      purpose: "Financial records and budgeting",
    }),
  );

  const branchA = unwrap(
    await engine.createCapsule({
      title: "Branch A",
      purpose: "Restaurant operations at Branch A",
    }),
  );

  const branchB = unwrap(
    await engine.createCapsule({
      title: "Branch B",
      purpose: "Restaurant operations at Branch B",
    }),
  );

  // --------------------------------------------------
  // 2. Branch A departments
  // --------------------------------------------------

  const kitchenA = unwrap(
    await engine.createCapsule({
      title: "Kitchen",
      purpose: "Food preparation at Branch A",
    }),
  );

  const serviceA = unwrap(
    await engine.createCapsule({
      title: "Food Service",
      purpose: "Customer service at Branch A",
    }),
  );

  const cashierA = unwrap(
    await engine.createCapsule({
      title: "Cashier",
      purpose: "Sales records at Branch A",
    }),
  );

  // --------------------------------------------------
  // 3. Branch B departments
  // --------------------------------------------------

  const kitchenB = unwrap(
    await engine.createCapsule({
      title: "Kitchen",
      purpose: "Food preparation at Branch B",
    }),
  );

  const serviceB = unwrap(
    await engine.createCapsule({
      title: "Food Service",
      purpose: "Customer service at Branch B",
    }),
  );

  const cashierB = unwrap(
    await engine.createCapsule({
      title: "Cashier",
      purpose: "Sales records at Branch B",
    }),
  );

  // --------------------------------------------------
  // 4. Organizational relationships
  // --------------------------------------------------

  unwrap(await engine.setParentCapsule(management.id, restaurant.id));

  unwrap(await engine.setParentCapsule(accounting.id, management.id));

  unwrap(await engine.setParentCapsule(branchA.id, restaurant.id));

  unwrap(await engine.setParentCapsule(branchB.id, restaurant.id));

  unwrap(await engine.setParentCapsule(kitchenA.id, branchA.id));

  unwrap(await engine.setParentCapsule(serviceA.id, branchA.id));

  unwrap(await engine.setParentCapsule(cashierA.id, branchA.id));

  unwrap(await engine.setParentCapsule(kitchenB.id, branchB.id));

  unwrap(await engine.setParentCapsule(serviceB.id, branchB.id));

  unwrap(await engine.setParentCapsule(cashierB.id, branchB.id));

  // --------------------------------------------------
  // 5. Co-owners
  // --------------------------------------------------

  unwrap(
    await restaurant.addEntity({
      id: "john",
      name: "John the Farmer",
      role: "Co-owner",
    }),
  );

  unwrap(
    await restaurant.addEntity({
      id: "mary",
      name: "Mary on a Cross",
      role: "Co-owner",
    }),
  );

  unwrap(
    await restaurant.addEntity({
      id: "peter",
      name: "Peter",
      role: "Co-owner",
    }),
  );

  // --------------------------------------------------
  // 6. Management and accounting
  // --------------------------------------------------

  unwrap(
    await management.addEntity({
      id: "john",
      name: "John the Farmer",
      role: "General Manager",
    }),
  );

  unwrap(
    await management.addEntity({
      id: "mary",
      name: "Mary on a Cross",
      role: "Operations Manager",
    }),
  );

  unwrap(
    await accounting.addEntity({
      id: "peter",
      name: "Peter",
      role: "Accountant",
    }),
  );

  // --------------------------------------------------
  // 7. Branch A population
  // --------------------------------------------------

  unwrap(
    await branchA.addEntity({
      id: "mary",
      name: "Mary on a Cross",
      role: "Branch Manager",
    }),
  );

  unwrap(
    await kitchenA.addEntity({
      id: "alice",
      name: "Alice",
      role: "Head Chef",
    }),
  );

  unwrap(
    await kitchenA.addEntity({
      id: "bob",
      name: "Bob",
      role: "Assistant Chef",
    }),
  );

  unwrap(
    await serviceA.addEntity({
      id: "lucy",
      name: "Lucy",
      role: "Waiter",
    }),
  );

  unwrap(
    await cashierA.addEntity({
      id: "emma",
      name: "Emma",
      role: "Cashier",
    }),
  );

  // --------------------------------------------------
  // 8. Branch B population
  // --------------------------------------------------

  unwrap(
    await branchB.addEntity({
      id: "john",
      name: "John the Farmer",
      role: "Branch Manager",
    }),
  );

  unwrap(
    await kitchenB.addEntity({
      id: "david",
      name: "David",
      role: "Chef",
    }),
  );

  unwrap(
    await serviceB.addEntity({
      id: "anna",
      name: "Anna",
      role: "Waiter",
    }),
  );

  unwrap(
    await cashierB.addEntity({
      id: "james",
      name: "James",
      role: "Cashier",
    }),
  );

  // --------------------------------------------------
  // 9. Organizational memories
  //
  // Reference event:
  // Introduction of a new mackerel wrap menu.
  // --------------------------------------------------

  unwrap(
    await restaurant.addMemory({
      content: "All three owners approved the new menu.",
      entities: ["john", "mary", "peter"],
    }),
  );

  unwrap(
    await management.addMemory({
      content: "Branch A will introduce the new menu first.",
      entities: ["john", "mary"],
    }),
  );

  unwrap(
    await accounting.addMemory({
      content: "The ingredient budget was approved.",
      entities: ["peter"],
    }),
  );

  // --------------------------------------------------
  // 10. Branch A memories
  // --------------------------------------------------

  unwrap(
    await branchA.addMemory({
      content: "The new mackerel wrap menu launched today.",
      entities: ["mary"],
    }),
  );

  unwrap(
    await kitchenA.addMemory({
      content: "Prepared 20 portions of mackerel wraps.",
      entities: ["alice", "bob"],
    }),
  );

  unwrap(
    await serviceA.addMemory({
      content: "Customers requested extra vegetables.",
      entities: ["lucy"],
    }),
  );

  unwrap(
    await cashierA.addMemory({
      content: "Recorded sales of 18 portions today.",
      entities: ["emma"],
    }),
  );

  // --------------------------------------------------
  // 11. Branch B memories
  // --------------------------------------------------

  unwrap(
    await branchB.addMemory({
      content: "The new menu will launch next week.",
      entities: ["john"],
    }),
  );

  unwrap(
    await kitchenB.addMemory({
      content: "Tested the new mackerel wrap recipe.",
      entities: ["david"],
    }),
  );

  unwrap(
    await serviceB.addMemory({
      content: "Reviewed the new menu with service staff.",
      entities: ["anna"],
    }),
  );

  unwrap(
    await cashierB.addMemory({
      content: "Received the new menu price list.",
      entities: ["james"],
    }),
  );

  // Return the root of the created world.

  return restaurant;
}
