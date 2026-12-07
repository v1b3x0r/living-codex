# Living Codex

An experimental, framework-independent domain model for portable digital memory and world model interoperability.

Living Codex explores how identities, relationships, contextual roles, and memories can be preserved independently of the software that creates, manages, or consumes them.

**Can a digital world outlive the software that originally created it?**

## Research Objective

The primary objective is to explore world model portability across independent software implementations, programming languages, devices, and runtime environments.

Rather than starting with a database, application framework, or AI model, Living Codex begins by defining the minimum structure and behavior necessary to represent a world.

The long-term experiment is to enable independent applications to exchange, reconstruct, and modify the same world without losing its original identity or context.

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

Each nested capsule follows the same domain model as its parent. A capsule is not limited to a particular organizational level or application-specific object type.

This recursive structure allows a world to contain other contextual worlds.

### Core Concepts

| Concept      | Description                                                                               |
| ------------ | ----------------------------------------------------------------------------------------- |
| Capsule      | An identifiable container representing a contextual world.                                |
| Entity       | A participant within a capsule.                                                           |
| Role         | The contextual role of an entity within a capsule.                                        |
| Memory       | A recorded piece of information, optionally associated with entities.                     |
| Relationship | A hierarchical connection between capsules.                                               |
| Contract     | The public capabilities and expected interface of a component.                            |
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

The current implementation supports shared identifiers across capsule contexts. Global identity resolution across independent worlds remains an open research question.

## Design Principles

- **Offline-first** — Core operations require no network connection.
- **Framework-independent** — The domain model is independent of application frameworks and user interfaces.
- **Contract-first** — Public capabilities are explicitly defined before implementation.
- **Identity preservation** — Restoration preserves existing identifiers rather than generating new ones.
- **Context preservation** — Entities, roles, memories, and relationships are preserved within their respective capsules.
- **Implementation independence** — The portable representation is intended to remain independent of its implementation.
- **Minimal dependencies** — The current domain core requires no external runtime libraries.

## Implementation Architecture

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

Public contracts define the capabilities available to consumers. Concrete implementations manage their internal state.

The engine manages capsule discovery, lifecycle, hierarchical relationships, backup, and restoration.

Each capsule manages its own domain state through explicitly defined operations.

Examples currently act as consumers of these contracts. Desktop UI and CLI consumers are planned.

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

The initial reference scenario demonstrates restoration into a separate engine instance without regenerating the displayed capsule identifiers or memory timestamps.

The preservation of domain semantics across independent software implementations is the next stage of the experiment.

## Project Structure

    living-codex/
    ├── capsule.ts
    ├── engine.ts
    ├── example/
    │   ├── pool-villa-resort-owner.ts
    │   └── multi-branch-restaurant-owner.ts
    ├── package.json
    ├── tsconfig.json
    └── README.md

- `capsule.ts` — Domain types, capsule contract, and reference implementation.
- `engine.ts` — Engine contract, lifecycle management, backup, and restoration.
- `example/` — Reference scenarios used to evaluate the domain model.

## Getting Started

Requirements:

- Node.js 22 or later
- npm

Install development dependencies:

```sh
npm install
```

Validate the TypeScript contracts and implementation:

```sh
npm run check
```

Run the resort example:

```sh
npm run example:resort
```

## Basic Usage

```ts
import { CapsuleEngine } from "./engine";

const engine = new CapsuleEngine();

const result = await engine.createCapsule({
  title: "Canteen",
  purpose: "Food and beverage operations",
});

if (!result.ok) {
  throw new Error(result.why);
}

const capsule = result.value;

const entity = await capsule.addEntity({
  id: "john",
  name: "John the Farmer",
  role: "Manager",
});

if (!entity.ok) {
  throw new Error(entity.why);
}

const memory = await capsule.addMemory({
  content: "John inspected the kitchen.",
  entities: ["john"],
});

if (!memory.ok) {
  throw new Error(memory.why);
}

const backup = await engine.createBackup(capsule.id);

if (!backup.ok) {
  throw new Error(backup.why);
}

const anotherEngine = new CapsuleEngine();

const restored = await anotherEngine.restoreBackup(backup.value);

if (!restored.ok) {
  throw new Error(restored.why);
}
```

## Reference Scenario

The resort example evaluates the following operations:

- Creating a root capsule and nested capsules.
- Discovering root and child capsules.
- Representing an entity in multiple contexts.
- Updating capsule purpose and contextual roles.
- Recording memories with and without entity references.
- Creating a backup of a nested world.
- Restoring that world into another engine instance.

The observed output preserves the displayed capsule identifiers, parent relationships, updated purpose, contextual role, memory identifiers, timestamps, and recorded content after restoration.

## Current Status

Early research prototype — v0.1.0.

The initial TypeScript implementation passed strict type checking and executed the resort reference scenario on December 7, 2026.

| Capability                                  | Status       |
| ------------------------------------------- | ------------ |
| Strict TypeScript type checking             | Passed       |
| Capsule lifecycle                           | Demonstrated |
| Nested capsule relationships                | Demonstrated |
| Contextual entity roles                     | Demonstrated |
| Memory recording                            | Demonstrated |
| In-memory backup and restoration            | Demonstrated |
| Automated round-trip integrity verification | Planned      |
| Portable file format                        | Planned      |
| Cross-language interoperability             | Planned      |

The current results demonstrate restoration between instances of the same reference implementation. They do not yet establish interoperability between independent implementations.

## Research Roadmap

- [x] Define minimum domain types
- [x] Define capsule and engine contracts
- [x] Implement an in-memory reference engine
- [x] Pass strict TypeScript type checking
- [x] Execute the resort reference scenario
- [x] Demonstrate in-memory backup and restoration
- [ ] Implement the multi-branch restaurant scenario
- [ ] Add automated round-trip integrity tests
- [ ] Define a versioned portable file format
- [ ] Validate external backup packages
- [ ] Build an offline desktop reference application
- [ ] Build an independent C++ reference implementation
- [ ] Demonstrate bidirectional cross-language portability
- [ ] Document migration and compatibility guarantees

## Non-Goals

The initial prototype does not attempt to implement:

- AI agents or autonomous cognition
- Embedding-based retrieval
- Distributed execution
- Cloud infrastructure
- Database integration
- A complete digital preservation standard

These concerns are intentionally separated from the initial portability experiment.

## Open Questions

- How should entity identity be resolved across independent worlds?
- How should portable packages evolve across schema versions?
- Which semantic guarantees must independent implementations preserve?
- How should historical context survive changes to entities and relationships?
- How should portable worlds be validated before restoration?

These questions remain open for experimentation and discussion.

## Contributing

Living Codex is an open experiment.

Contributions, alternative implementations, reference scenarios, and discussions about domain semantics and interoperability are welcome.

TypeScript is the initial reference implementation, not a requirement for future implementations.

## License

MIT License.
