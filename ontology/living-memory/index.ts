// Public contracts and domain types
export type {
  OperationResponse,
  Entity,
  Memory,
  MemoryInput,
  CapsuleSummary,
  CapsuleDataModel,
  CapsuleSnapshot,
  CapsuleContract,
} from "./capsule";

export type {
  EngineContract,
  CreateCapsuleOptions,
  CapsuleBackup,
} from "./engine";

// Reference implementations
export { Capsule } from "./capsule";
export { CapsuleEngine } from "./engine";
