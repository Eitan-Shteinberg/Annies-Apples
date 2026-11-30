import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

type PbrSetKey =
  | 'painted_plaster_wall'
  | 'oak_veneer_01'
  | 'concrete_pavers_02'
  | 'asphalt_02'
  | 'floor_tiles_06'
  | 'bark_brown_02';

/**
 * Loads real photoscanned CC0 1K PBR diffuse + OpenGL normal + roughness maps
 * downloaded locally into public/textures/ (works 100% offline on GitHub Pages).
 */
export function usePbrSet(key: PbrSetKey, repeat: [number, number] = [2, 2]) {
  const [map, normalMap, roughnessMap] = useTexture([
    `./textures/${key}_diff.jpg`,
    `./textures/${key}_nor.jpg`,
    `./textures/${key}_rough.jpg`,
  ]);

  return useMemo(() => {
    const configure = (tex: THREE.Texture, isColor: boolean) => {
      const cloned = tex.clone();
      cloned.wrapS = THREE.RepeatWrapping;
      cloned.wrapT = THREE.RepeatWrapping;
      cloned.repeat.set(repeat[0], repeat[1]);
      cloned.anisotropy = 8;
      cloned.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      cloned.needsUpdate = true;
      return cloned;
    };
    return {
      map: configure(map, true),
      normalMap: configure(normalMap, false),
      roughnessMap: configure(roughnessMap, false),
    };
  }, [map, normalMap, roughnessMap, repeat[0], repeat[1]]);
}
