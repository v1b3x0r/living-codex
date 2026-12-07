import type {
  CapsuleContract,
  CapsuleSummary,
  CapsuleSnapshot,
  OperationResponse,
} from "./capsule";
import { Capsule } from "./capsule";

// Engine-specific types

export interface CreateCapsuleOptions {
  title: string;
  purpose: string;
}

export interface CapsuleBackup {
  readonly id: string;
  readonly createdAt: string;

  version: number;
  capsule: CapsuleSnapshot;
}

export interface EngineContract {
  createCapsule(
    options: CreateCapsuleOptions,
  ): Promise<OperationResponse<CapsuleContract>>;

  getCapsule(id: string): CapsuleContract | undefined;

  getCapsuleList(): CapsuleSummary[];
  getRootCapsuleList(): CapsuleSummary[];

  setParentCapsule(
    childId: string,
    parentId: string | null,
  ): Promise<OperationResponse>;

  removeCapsule(id: string): Promise<OperationResponse>;

  createBackup(id: string): Promise<OperationResponse<CapsuleBackup>>;

  restoreBackup(backup: CapsuleBackup): Promise<OperationResponse>;
}

export class CapsuleEngine implements EngineContract {
  #capsules = new Map<string, Capsule>();

  // Lifecycle

  async createCapsule(
    options: CreateCapsuleOptions,
  ): Promise<OperationResponse<CapsuleContract>> {
    if (!options.title.trim()) {
      return {
        ok: false,
        error: "INVALID_TITLE",
        why: "Capsule title cannot be empty.",
      };
    }

    const capsule = new Capsule(
      crypto.randomUUID(),
      options.title,
      options.purpose,
    );

    this.#capsules.set(capsule.id, capsule);

    return {
      ok: true,
      value: capsule,
    };
  }

  // Discovery

  getCapsule(id: string): CapsuleContract | undefined {
    return this.#capsules.get(id);
  }

  getCapsuleList(): CapsuleSummary[] {
    return Array.from(this.#capsules.values()).map((capsule) =>
      capsule.getSummary(),
    );
  }

  getRootCapsuleList(): CapsuleSummary[] {
    return this.getCapsuleList().filter((capsule) => capsule.parentId === null);
  }

  // Topology

  async setParentCapsule(
    childId: string,
    parentId: string | null,
  ): Promise<OperationResponse> {
    const child = this.#capsules.get(childId);

    if (!child) {
      return {
        ok: false,
        error: "CAPSULE_NOT_FOUND",
        why: `Child capsule ${childId} does not exist.`,
      };
    }

    const parent = parentId === null ? undefined : this.#capsules.get(parentId);

    if (parentId !== null && !parent) {
      return {
        ok: false,
        error: "PARENT_NOT_FOUND",
        why: `Parent capsule ${parentId} does not exist.`,
      };
    }

    // Prevent circular relationships

    let currentId = parentId;

    while (currentId !== null) {
      if (currentId === childId) {
        return {
          ok: false,
          error: "CIRCULAR_RELATIONSHIP",
          why: "A capsule cannot become its own ancestor.",
        };
      }

      currentId = this.#capsules.get(currentId)?.getParentCapsule() ?? null;
    }

    // Detach from previous parent

    const previousParentId = child.getParentCapsule();

    if (previousParentId !== null) {
      this.#capsules.get(previousParentId)?.detachChild(childId);
    }

    // Attach to new parent

    if (parent) {
      parent.attachChild(child);
    }

    return { ok: true, value: undefined };
  }

  // Removal

  async removeCapsule(id: string): Promise<OperationResponse> {
    const capsule = this.#capsules.get(id);

    if (!capsule) {
      return {
        ok: false,
        error: "CAPSULE_NOT_FOUND",
        why: `Capsule ${id} does not exist.`,
      };
    }

    if (capsule.getChildCapsuleList().length > 0) {
      return {
        ok: false,
        error: "CAPSULE_HAS_CHILDREN",
        why: "Move or remove child capsules before removing their parent.",
      };
    }

    const parentId = capsule.getParentCapsule();

    if (parentId !== null) {
      this.#capsules.get(parentId)?.detachChild(id);
    }

    this.#capsules.delete(id);

    return { ok: true, value: undefined };
  }

  // Backup

  async createBackup(id: string): Promise<OperationResponse<CapsuleBackup>> {
    const capsule = this.#capsules.get(id);

    if (!capsule) {
      return {
        ok: false,
        error: "CAPSULE_NOT_FOUND",
        why: `Cannot back up an unknown capsule: ${id}.`,
      };
    }

    const backup: CapsuleBackup = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),

      version: 1,
      capsule: capsule.export(),
    };

    return {
      ok: true,
      value: backup,
    };
  }

  // Restore

  async restoreBackup(backup: CapsuleBackup): Promise<OperationResponse> {
    if (backup.version !== 1) {
      return {
        ok: false,
        error: "UNSUPPORTED_BACKUP_VERSION",
        why: `Backup version ${backup.version} is not supported.`,
      };
    }

    // Check identity conflicts before restoring

    const ids = new Set<string>();

    const validate = (snapshot: CapsuleSnapshot): boolean => {
      if (ids.has(snapshot.id) || this.#capsules.has(snapshot.id)) {
        return false;
      }

      ids.add(snapshot.id);

      return snapshot.children.every(validate);
    };

    if (!validate(backup.capsule)) {
      return {
        ok: false,
        error: "CAPSULE_ID_CONFLICT",
        why: "The backup contains duplicate or existing capsule identities.",
      };
    }

    const root = Capsule.fromSnapshot(backup.capsule);

    // Register every capsule in the restored world

    this.#registerTree(root);

    return { ok: true, value: undefined };
  }

  // Internal operations

  #registerTree(root: Capsule): void {
    // Rebuild the engine index from the restored tree.

    this.#capsules.set(root.id, root);

    for (const child of root.getChildren()) {
      this.#registerTree(child);
    }
  }
}
