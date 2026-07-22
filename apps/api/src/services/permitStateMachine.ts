import { PermitStatus } from "shared-types";
import { AppError } from "../utils/AppError.js";

const VALID_TRANSITIONS: Record<PermitStatus, PermitStatus[]> = {
  [PermitStatus.DRAFT]: [PermitStatus.PENDING],
  [PermitStatus.PENDING]: [PermitStatus.APPROVED, PermitStatus.REJECTED],
  [PermitStatus.APPROVED]: [PermitStatus.EXPIRED, PermitStatus.CLOSED],
  [PermitStatus.REJECTED]: [PermitStatus.CLOSED],
  [PermitStatus.EXPIRED]: [PermitStatus.CLOSED],
  [PermitStatus.CLOSED]: []
};

export function validatePermitTransition(current: PermitStatus, next: PermitStatus): void {
  const allowed = VALID_TRANSITIONS[current] || [];
  if (!allowed.includes(next)) {
    throw new AppError(
      `Invalid permit state transition: Cannot transition from ${current} to ${next}.`,
      409
    );
  }
}
