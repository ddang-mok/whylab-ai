import { canonical } from "@/lib/i18n/canonical";
import { teachingProfile } from "../virtual-instruments/models";
export function probeLoad(enabled: boolean, ratio: 1 | 10) {
  if (ratio !== 1 && ratio !== 10) throw new RangeError(canonical("m0974"));
  return enabled ? teachingProfile.scopeInputOhm * ratio : Infinity;
}
