import { teachingProfile } from "../virtual-instruments/models";
export function probeLoad(enabled: boolean, ratio: 1 | 10) {
  if (ratio !== 1 && ratio !== 10) throw new RangeError("프로브 비율");
  return enabled ? teachingProfile.scopeInputOhm * ratio : Infinity;
}
