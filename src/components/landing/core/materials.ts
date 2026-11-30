import { MeshPhysicalMaterial } from 'three';

export function coreMaterials() {
  return [
    new MeshPhysicalMaterial({ color: '#d6dedb', metalness: 1, roughness: .24, clearcoat: .5, clearcoatRoughness: .2 }),
    new MeshPhysicalMaterial({ color: '#153b34', metalness: .75, roughness: .23, clearcoat: 1 }),
    new MeshPhysicalMaterial({ color: '#79d6bc', metalness: .15, roughness: .12, transmission: .5, thickness: .35, ior: 1.45, clearcoat: 1 }),
    new MeshPhysicalMaterial({ color: '#246b59', metalness: .85, roughness: .25, clearcoat: .6 }),
  ];
}
