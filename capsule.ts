// Operation result
export type OperationResponse<T = void> =
  | {
      ok: true;
      value: T;
    }
  | {
      ok: false;
      error: string;
      why: string;
    };

// Domain types

export interface Entity {
  readonly id: string;
  name: string;
  role: string;
}

export interface MemoryInput {
  content: string;
  entities: string[];
}

export interface Memory {
  readonly id: string;
  readonly createdAt: string;

  content: string;
  entities: string[];
}

export interface CapsuleSummary {
  readonly id: string;
  title: string;
  purpose: string;
  parentId: string | null;
}

export interface CapsuleDataModel {
  title: string;
  purpose: string;
  memories: Memory[];

  [key: string]: unknown;
}

// Portable representation

export interface CapsuleSnapshot {
  readonly id: string;

  entities: Entity[];
  data: CapsuleDataModel;
  children: CapsuleSnapshot[];
}

/**
 * Public contract for interacting with a capsule.
 *
 * Read operations expose the currently available state.
 * Mutation operations are asynchronous by contract,
 * allowing implementations to support future storage,
 * native bridges, or remote I/O without changing
 * the consumer-facing interface.
 *
 * The reference implementation operates entirely
 * in memory.
 */
export interface CapsuleContract {
  readonly id: string;

  getTitle(): string;
  getPurpose(): string;

  setTitle(title: string): Promise<OperationResponse>;
  setPurpose(purpose: string): Promise<OperationResponse>;

  getEntityList(): Entity[];

  addEntity(entity: Entity): Promise<OperationResponse>;
  removeEntity(id: string): Promise<OperationResponse>;

  setEntityRole(id: string, role: string): Promise<OperationResponse>;

  getMemoryList(): Memory[];

  addMemory(input: MemoryInput): Promise<OperationResponse<Memory>>;

  getParentCapsule(): string | null;
  getChildCapsuleList(): CapsuleSummary[];
}

export class Capsule implements CapsuleContract {
  readonly #id: string;

  #entities: Entity[] = [];
  #data: CapsuleDataModel;

  #parentId: string | null = null;
  #children: Capsule[] = [];

  constructor(id: string, title: string = "", purpose: string = "") {
    this.#id = id;

    this.#data = {
      title,
      purpose,
      memories: [],
    };
  }

  // Identity

  get id(): string {
    return this.#id;
  }

  // Properties

  getTitle(): string {
    return this.#data.title;
  }

  getPurpose(): string {
    return this.#data.purpose;
  }

  async setTitle(title: string): Promise<OperationResponse> {
    if (!title.trim()) {
      return {
        ok: false,
        error: "INVALID_TITLE",
        why: "Capsule title cannot be empty.",
      };
    }

    this.#data.title = title;

    return { ok: true, value: undefined };
  }

  async setPurpose(purpose: string): Promise<OperationResponse> {
    this.#data.purpose = purpose;

    return { ok: true, value: undefined };
  }

  // Entities

  getEntityList(): Entity[] {
    return structuredClone(this.#entities);
  }

  async addEntity(entity: Entity): Promise<OperationResponse> {
    const exists = this.#entities.some((item) => item.id === entity.id);

    if (exists) {
      return {
        ok: false,
        error: "ENTITY_ALREADY_EXISTS",
        why: `Entity ${entity.id} already exists in this capsule.`,
      };
    }

    this.#entities.push(structuredClone(entity));

    return { ok: true, value: undefined };
  }

  async removeEntity(id: string): Promise<OperationResponse> {
    const index = this.#entities.findIndex((entity) => entity.id === id);

    if (index === -1) {
      return {
        ok: false,
        error: "ENTITY_NOT_FOUND",
        why: `Entity ${id} does not exist in this capsule.`,
      };
    }

    const referenced = this.#data.memories.some((memory) =>
      memory.entities.includes(id),
    );

    if (referenced) {
      return {
        ok: false,
        error: "ENTITY_REFERENCED",
        why: `Entity ${id} is referenced by existing memories.`,
      };
    }

    this.#entities.splice(index, 1);

    return { ok: true, value: undefined };
  }

  async setEntityRole(id: string, role: string): Promise<OperationResponse> {
    const entity = this.#entities.find((item) => item.id === id);

    if (!entity) {
      return {
        ok: false,
        error: "ENTITY_NOT_FOUND",
        why: `Entity ${id} does not exist in this capsule.`,
      };
    }

    entity.role = role;

    return { ok: true, value: undefined };
  }

  // Memories

  getMemoryList(): Memory[] {
    return structuredClone(this.#data.memories);
  }

  async addMemory(input: MemoryInput): Promise<OperationResponse<Memory>> {
    if (!input.content.trim()) {
      return {
        ok: false,
        error: "EMPTY_MEMORY",
        why: "Memory content cannot be empty.",
      };
    }

    for (const id of input.entities) {
      const exists = this.#entities.some((entity) => entity.id === id);

      if (!exists) {
        return {
          ok: false,
          error: "ENTITY_NOT_FOUND",
          why: `Memory references an unknown entity: ${id}.`,
        };
      }
    }

    // System-generated facts

    const memory: Memory = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),

      content: input.content,
      entities: [...input.entities],
    };

    this.#data.memories.push(memory);

    return {
      ok: true,
      value: structuredClone(memory),
    };
  }

  // Relationships

  getChildren(): Capsule[] {
    return [...this.#children];
  }

  getParentCapsule(): string | null {
    return this.#parentId;
  }

  getChildCapsuleList(): CapsuleSummary[] {
    return this.#children.map((child) => child.getSummary());
  }

  getSummary(): CapsuleSummary {
    return {
      id: this.id,
      title: this.getTitle(),
      purpose: this.getPurpose(),
      parentId: this.#parentId,
    };
  }

  // Topology operations used by the engine

  attachChild(child: Capsule): void {
    this.#children.push(child);
    child.#parentId = this.id;
  }

  detachChild(id: string): void {
    const child = this.#children.find((item) => item.id === id);

    if (child) {
      child.#parentId = null;
    }

    this.#children = this.#children.filter((item) => item.id !== id);
  }

  // Portable representation

  export(): CapsuleSnapshot {
    return {
      id: this.id,
      entities: structuredClone(this.#entities),
      data: structuredClone(this.#data),

      children: this.#children.map((child) => child.export()),
    };
  }

  static fromSnapshot(snapshot: CapsuleSnapshot): Capsule {
    const capsule = new Capsule(
      snapshot.id,
      snapshot.data.title,
      snapshot.data.purpose,
    );

    capsule.#entities = structuredClone(snapshot.entities);

    capsule.#data = structuredClone(snapshot.data);

    for (const childSnapshot of snapshot.children) {
      const child = Capsule.fromSnapshot(childSnapshot);

      capsule.attachChild(child);
    }

    return capsule;
  }
}
