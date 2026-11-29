import draft from '../../../03-Data/prototype3d-bridge-draft.json';
import { parsePrototype3d, type Prototype3dConfig } from './prototype3d-config';

/** Local opt-in blockout; keep the stock room and its measurements isolated. */
export function withBridgeDraft(stock: Prototype3dConfig): Prototype3dConfig {
  const index = stock.platforms.findIndex((p) => p.id === draft.replacePlatform);
  const rail = stock.walls.findIndex((w) => w.x === draft.rail.x && w.z === draft.rail.z);
  if (index < 0 || rail < 0) throw new Error('Cầu thử cần nền phòng Trạm phản lực hiện hành.');
  return parsePrototype3d({
    ...stock,
    platforms: [
      ...stock.platforms.slice(0, index),
      ...draft.platforms,
      ...stock.platforms.slice(index + 1),
    ],
    walls: stock.walls.map((wall, i) =>
      i === rail
        ? { ...wall, z: draft.rail.replacementZ, depth: draft.rail.replacementDepth }
        : wall,
    ),
  });
}

/** The narrow alternative rejoins the route, but must not steal its guiding arrows. */
export function isBridgeSidePlatform(id: string) {
  return draft.optionalPlatforms.includes(id);
}
