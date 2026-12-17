// web-renderer's `@civ-clone/ui-protocol/yieldMark` stood in for, as it isn't on npm: it marks a yield that the
//  renderer draws as an icon (civ-clone/web-renderer#1995). Marked here as the yield's name in brackets, so a test sees
//  where each mark is.
export const yieldMark = (group: string): string => `[${group}]`;

export default yieldMark;
