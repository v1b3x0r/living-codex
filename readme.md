# Living Codex

A collection of executable ontologies, system contracts, reference implementations, and verification scenarios.

Living Codex is an open repository for exploring, formalizing, and preserving the understanding of systems.

Rather than documenting systems exclusively through prose or diagrams, Living Codex expresses system knowledge through human-readable specifications, executable contracts, and working reference implementations.

The repository is not a single application, framework, or runtime.

## Purpose

Living Codex explores how system knowledge can remain understandable, verifiable, and reusable independently of the products and technologies that implement it.

A software implementation may change, but the underlying understanding of its domain should remain accessible.

Each ontology is intended to serve as a reference for both human developers and AI-assisted development.

## Knowledge Structure

Each ontology may contain five complementary layers of knowledge.

```mermaid
flowchart TD
    P["Problem Domain"]
    O["Ontology"]
    C["System Contracts"]
    I["Reference Implementation"]
    V["Verification Scenarios"]

    P --> O
    O --> C
    C --> I
    I --> V
    V -.->|Refine understanding| O
```

| Layer                    | Purpose                                                                   |
| ------------------------ | ------------------------------------------------------------------------- |
| Problem Domain           | Describes the original problem and its context.                           |
| Ontology                 | Defines concepts, identities, relationships, and boundaries.              |
| System Contracts         | Defines expected capabilities and behavior.                               |
| Reference Implementation | Provides an executable interpretation of the contracts.                   |
| Verification Scenarios   | Evaluates whether the implementation satisfies the intended requirements. |

These layers may coexist within the same source file when doing so improves readability and understanding.

## Ontology Catalog

| Ontology                                            | Domain                                                                              | Status       |
| --------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------ |
| [Living Memory](./ontology/living-memory/README.md) | Portable digital memory, contextual identity, nested world models, and preservation | Experimental |

Additional ontologies may be introduced as independent domains of study.

## Repository Structure

    living-codex/
    ├── README.md
    ├── LICENSE
    ├── package.json
    ├── tsconfig.json
    └── ontology/
        └── living-memory/
            ├── README.md
            ├── index.ts
            ├── capsule.ts
            ├── engine.ts
            └── example/
                ├── pool-villa-resort-owner.ts
                ├── multi-branch-restaurant-owner.ts
                └── run-restaurant.ts

Each ontology maintains its own documentation, public contracts, reference implementation, and examples.

Ontologies are not required to share a runtime, programming language, or dependency graph.

## From Knowledge to Applications

Living Codex separates the understanding of a system from the applications that implement it.

```mermaid
flowchart LR
    subgraph Codex["Living Codex"]
        P["Problem Specification"]
        C["System Contracts"]
        R["Reference Implementation"]
        V["Verification Scenarios"]

        P --> C
        C --> R
        R --> V
    end

    C --> A["Desktop Application"]
    C --> B["CLI Application"]
    C --> D["Alternative Implementation"]

    V -.-> A
    V -.-> B
    V -.-> D
```

External applications may use an ontology as a reference without adopting its original implementation.

The objective is to preserve domain semantics rather than enforce a particular programming language or software architecture.

## Design Principles

- **Problem-first** — Preserve the original problem before introducing abstractions.
- **Explicit semantics** — Make concepts, relationships, and behavioral expectations understandable.
- **Executable knowledge** — Provide working examples wherever practical.
- **Verifiable behavior** — Use observable results and assertions to evaluate understanding.
- **Implementation independence** — Avoid treating one implementation as the only valid interpretation.
- **Independent domains** — Allow each ontology to evolve according to its own requirements.
- **Progressive formalization** — Introduce additional constraints when supported by a concrete problem.

## Reading an Ontology

A suggested reading order:

1. Read the problem specification.
2. Examine the domain concepts and relationships.
3. Read the public contracts.
4. Explore the reference implementation.
5. Execute the examples.
6. Review the verification results and unresolved questions.

The examples are intended to be readable as educational material, not merely as automated tests.

## Getting Started

The initial ontology uses TypeScript.

Requirements:

- Node.js 22 or later
- npm

Install development dependencies:

```sh
npm install
```

Check the current TypeScript implementations:

```sh
npm run check
```

Run the Living Memory reference scenarios:

```sh
npm run example:resort
npm run example:restaurant
```

Individual ontologies may introduce their own execution environments and requirements in the future.

## Scope

Living Codex is a knowledge repository, not a production application.

It does not prescribe:

- A universal ontology for every system.
- A single programming language.
- A mandatory application framework.
- A shared execution engine.
- A particular deployment environment.

Reference implementations exist to explore and verify domain understanding.

## Contributing

Contributions may include problem specifications, domain models, contracts, reference implementations, verification scenarios, and alternative interpretations.

A contribution should make its assumptions, intended behavior, and unresolved questions explicit.

Prefer preserving the reasoning behind a system over introducing unnecessary implementation complexity.

## License

MIT License.
