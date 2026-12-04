import { randomUUID } from "node:crypto";

export function createRecordId(resource) {
  return `${resource}-${randomUUID()}`;
}
