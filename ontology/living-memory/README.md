# Living Memory

An executable ontology for portable digital memory and contextual world models.

Part of [Living Codex](../../README.md).

Living Memory explores how identities, relationships, contextual roles, and memories can be preserved independently of the software that creates, manages, or consumes them.

**Can a digital world outlive the software that originally created it?**

## Research Objective

The primary objective is to explore world model portability across independent software implementations, programming languages, devices, and runtime environments.

Rather than starting with a database, application framework, or AI model, this ontology defines the minimum structure and behavior necessary to represent a contextual world.

The long-term experiment is to enable independent applications to exchange, reconstruct, and modify the same world without losing its identity or context.

## World Model

A capsule represents a contextual world containing entities, memories, a purpose, and potentially other capsules.

```mermaid
flowchart TD
    subgraph R["Capsule: Pool Villa Resort"]
        direction TB
        RE["Entities: John, Mary"]
        RP["Purpose: Resort management"]

        subgraph B1["Capsule: Building 1"]
            B1P["Guest accommodation"]
        end

        subgraph B2["Capsule: Building 2"]
            B2P["Guest accommodation"]
        end

        subgraph C["Capsule: Canteen"]
            CP["Breakfast and dining operations"]
            CE["John: Manager"]
            CM["Memories"]
            CM --- M1["John inspected the kitchen."]
            CM --- M2["Breakfast starts at 07:00."]
        end
    end
```

Each nested capsule follows the same domain model as its parent.

A capsule is not limited to a particular organizational level or application-specific object type.

This recursive structure allows a world to contain other contextual worlds.

## Core Concepts

| Concept      | Description                                                                               |
| ------------ | ----------------------------------------------------------------------------------------- |
| Capsule      | An identifiable container representing a contextual world.                                |
| Entity       | A participant within a capsule.                                                           |
| Role         | The contextual role of an entity within a capsule.                                        |
| Memory       | Recorded information, optionally associated with entities.                                |
| Relationship | A hierarchical connection between capsules.                                               |
| Contract     | The public capabilities and expected behavior of a component.                             |
| Snapshot     | A representation of a capsule and its descendants.                                        |
| Backup       | A versioned package containing a capsule snapshot.                                        |
| Engine       | A component responsible for capsule lifecycle, discovery, relationships, and restoration. |

## Identity and Context

An entity may participate in multiple capsules under different roles while retaining the same identifier.

```mermaid
flowchart LR
    J["Entity ID: john"]

    subgraph R["Pool Villa Resort"]
        JR["John: Owner"]
    end

    subgraph C["Canteen"]
        JC["John: Manager"]
    end

    J -.-> JR
    J -.-> JC
```

Identity and contextual role are distinct concepts.

John's role within the canteen can change without requiring his identifier or his role within the resort to change.

The current implementation supports shared identifiers across capsule contexts.

Global identity resolution across independent worlds remains an open research question.

## Contextual Memory

Memories belong to the capsule in which they are recorded.

Different capsules may record different perspectives of the same real-world event.

```mermaid
flowchart TD
    EV["Event: Introduction of a new menu"]

    EV --> O["Organization"]
    EV --> M["Management"]
    EV --> K["Kitchen"]
    EV --> S["Food Service"]
    EV --> C["Cashier"]

    O --> OM["Owners approved the menu"]
    M --> MM["Branch A launches first"]
    K --> KM["Prepared 20 portions"]
    S --> SM["Customers requested extra vegetables"]
    C --> CM["Recorded sales of 18 portions"]
```

The event shown above is a conceptual relationship between observations. The current implementation does not define a shared event identifier or an explicit cross-capsule memory reference.

## Design Principles

- **Offline-first** — Core operations require no network connection.
- **Framework-independent** — The domain model is independent of application frameworks and user interfaces.
- **Contract-first** — Public capabilities are explicitly defined.
- **Identity preservation** — Restoration preserves existing identifiers.
- **Context preservation** — Roles, memories, and relationships retain their respective capsule contexts.
- **Implementation independence** — The representation is intended to remain independent of its implementation.
- **Minimal dependencies** — The current domain core requires no external runtime libraries.

## Reference Implementation Architecture

The initial reference implementation is written in TypeScript using native language features.

```mermaid
flowchart TD
    EX["Example / UI / CLI"]
    EC["EngineContract"]
    E["CapsuleEngine"]
    MAP["Private Capsule Map"]
    CC["CapsuleContract"]
    C["Capsule"]
    D["Private Domain State"]
    B["CapsuleBackup"]

    EX --> EC
    EC --> E
    E --> MAP
    MAP --> C
    EX --> CC
    CC --> C
    C --> D
    E -->|Backup| B
    B -->|Restore| E
```

Public contracts define the capabilities available to consumers.

Concrete implementations manage their internal state.

The engine manages capsule discovery, lifecycle, hierarchical relationships, backup, and restoration.

Each capsule manages its own domain state through explicitly defined operations.

Examples currently act as consumers of these contracts. Desktop and CLI applications are prospective external consumers.

## Operation Semantics

Read operations expose the currently available state.

Mutation operations are asynchronous by contract, allowing alternative implementations to support storage, native bridges, or remote I/O without changing the consumer-facing interface.

```ts
getTitle(): string;

setTitle(title: string): Promise<OperationResponse>;
```

The current reference implementation operates entirely in memory.

An asynchronous contract does not imply that the underlying implementation performs asynchronous I/O.

Successful operation completion does not, by itself, guarantee durable persistence.

## Preservation Lifecycle

A world can be represented as a snapshot independently of its live runtime instance.

```mermaid
sequenceDiagram
    participant A as Engine A
    participant B as Capsule Backup
    participant C as Engine B

    A->>A: Create nested capsules
    A->>A: Add entities and memories
    A->>A: Update purpose and roles
    A->>B: createBackup()
    B->>C: restoreBackup()
    C->>C: Reconstruct world model

    Note over A,C: Preserve identifiers, relationships,<br/>roles, content and timestamps
```

The reference scenarios demonstrate restoration into a separate engine instance while preserving the captured domain state.

Cross-language interoperability remains a future experiment.

## Independent Subworld Preservation

A nested capsule can be backed up independently of its surrounding world.

```mermaid
flowchart LR
    subgraph Original["Original World"]
        R["Mackerel House"]
        R --> M["Management"]
        R --> A["Branch A"]
        R --> B["Branch B"]

        A --> K["Kitchen"]
        A --> S["Food Service"]
        A --> C["Cashier"]
    end

    A -->|Backup and Restore| A2

    subgraph Restored["Independent World"]
        A2["Branch A"]
        A2 --> K2["Kitchen"]
        A2 --> S2["Food Service"]
        A2 --> C2["Cashier"]
    end
```

The restored subtree retains its internal identities, relationships, entities, roles, and memories.

Its original external parent is not included in the snapshot. When restored independently, the subtree becomes a root capsule.

This behavior is demonstrated by the multi-branch restaurant reference scenario.

## Source Structure

    living-memory/
    ├── README.md
    ├── index.ts
    ├── capsule.ts
    ├── engine.ts
    └── example/
        ├── pool-villa-resort-owner.ts
        ├── multi-branch-restaurant-owner.ts
        └── run-restaurant.ts

| File         | Responsibility                                                                 |
| ------------ | ------------------------------------------------------------------------------ |
| `index.ts`   | Public entry point for domain types, contracts, and reference implementations. |
| `capsule.ts` | Capsule ontology, domain types, contract, and implementation.                  |
| `engine.ts`  | Engine contract, lifecycle management, backup, and restoration.                |
| `example/`   | Problem specifications, executable scenarios, and verification.                |

## Reference Scenarios

### 01 — Pool Villa Resort

A linear, educational walkthrough of the public contracts.

[Read the source](./example/pool-villa-resort-owner.ts).

The scenario represents a small resort containing two accommodation buildings and a canteen.

It demonstrates:

- Capsule creation and discovery.
- Parent-child relationships.
- Contextual entity roles.
- Memory recording.
- Domain state modification.
- Backup and restoration.

The scenario intentionally uses explicit operations and response handling to make the public API understandable without additional abstractions.

Run from the repository root:

```sh
npm run example:resort
```

### 02 — Multi-branch Restaurant

A reusable world factory accompanied by an executable verification runner.

[Read the world specification](./example/multi-branch-restaurant-owner.ts).

[Read the verification runner](./example/run-restaurant.ts).

```mermaid
flowchart TD
    R["Mackerel House"]
    R --> M["Management"]
    M --> AC["Accounting"]

    R --> A["Branch A"]
    R --> B["Branch B"]

    A --> AK["Kitchen"]
    A --> AS["Food Service"]
    A --> AP["Cashier"]

    B --> BK["Kitchen"]
    B --> BS["Food Service"]
    B --> BP["Cashier"]
```

The scenario contains:

| Property                      | Count |
| ----------------------------- | ----: |
| Capsules                      |    11 |
| Root capsules                 |     1 |
| Co-owners                     |     3 |
| Branches                      |     2 |
| Unique entity identifiers     |    10 |
| Contextual entity memberships |    15 |
| Recorded memories             |    11 |

The world factory accepts an `EngineContract` supplied by its consumer.

```ts
import { CapsuleEngine } from "./index";

import { createRestaurantWorld } from "./example/multi-branch-restaurant-owner";

const engine = new CapsuleEngine();

const restaurant = await createRestaurantWorld(engine);

console.log(restaurant.getChildCapsuleList());
```

World construction is separated from verification, allowing external applications to reuse the scenario without automatically executing its assertions.

Run from the repository root:

```sh
npm run example:restaurant
```

## Verification Results

The initial reference scenarios were executed on December 7, 2026.

The multi-branch restaurant runner reported nine successful assertions:

```text
PASS: Organization contains 11 capsules
PASS: Organization contains one root capsule
PASS: Mary's role changed within Branch A
PASS: Mary remains a co-owner at the organization level
PASS: All capsules restored
PASS: Full organization snapshot preserved
PASS: Branch A restored with its three departments
PASS: Branch A becomes an independent root
PASS: Branch snapshot preserved
```

Snapshot verification currently compares serialized domain snapshots before and after restoration.

Backup metadata is excluded from this comparison because creating a new backup generates a new backup identifier and timestamp.

The current verification establishes snapshot equality within the TypeScript reference implementation. It does not establish semantic equivalence across independent implementations or serialization formats.

## Current Status

Experimental ontology with an executable TypeScript reference implementation.

| Capability                        | Status               |
| --------------------------------- | -------------------- |
| Domain types and public contracts | Implemented          |
| Nested capsule relationships      | Demonstrated         |
| Contextual entity roles           | Demonstrated         |
| Contextual role isolation         | Verified             |
| Memory recording                  | Demonstrated         |
| Full world restoration            | Verified             |
| Independent subtree restoration   | Verified             |
| Snapshot equality assertions      | Passed               |
| Durable portable file format      | Not yet defined      |
| External package validation       | Incomplete           |
| Cross-language interoperability   | Not yet demonstrated |

## Further Experiments

- [x] Define minimum domain types.
- [x] Define capsule and engine contracts.
- [x] Implement an in-memory reference engine.
- [x] Execute the resort reference scenario.
- [x] Execute the multi-branch restaurant reference scenario.
- [x] Verify contextual role isolation.
- [x] Verify full world restoration.
- [x] Verify independent subtree restoration.
- [ ] Define a versioned portable file format.
- [ ] Define external package validation requirements.
- [ ] Evaluate independent implementations.
- [ ] Demonstrate bidirectional cross-language portability.
- [ ] Document migration and compatibility guarantees.

External desktop and CLI applications may be developed using this ontology as their reference.

These applications are not required to become part of Living Codex.

## Non-Goals

The current ontology does not attempt to implement:

- AI agents or autonomous cognition.
- Embedding-based retrieval.
- Distributed execution.
- Packet routing.
- Cloud infrastructure.
- Database integration.
- Application-specific business logic.
- A complete digital preservation standard.

These concerns are intentionally separated from the initial portability experiment.

## Open Questions

- How should entity identity be resolved across independent worlds?
- How should historical roles and relationships be represented?
- How should portable packages evolve across schema versions?
- Which semantic guarantees must independent implementations preserve?
- How should external packages be validated before restoration?
- How should relationships outside an exported subtree be represented?
- What constitutes semantic equivalence across different implementations?

These questions remain open for experimentation and discussion.

## License

MIT License. See the [repository license](../../LICENSE).
