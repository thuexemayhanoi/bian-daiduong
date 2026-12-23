/** Cinematic title card texture adapter; no dependency beyond the caller's Three.js. */
export const ids = Array.from({length: 15}, (_, i) => 'DH' + (801 + i));
export function previewURL(id) {
  if (!ids.includes(id)) throw new RangeError('Unknown historical graphic: ' + id);
  return new URL('previews/' + id + '.png', import.meta.url).href;
}
export function build(THREE, id, texture = null) {
  const url = previewURL(id);
  const map = texture || new THREE.TextureLoader().load(url);
  map.colorSpace = THREE.SRGBColorSpace;
  const card = new THREE.Group();
  card.name = id;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 9),
    new THREE.MeshBasicMaterial({map, toneMapped: false}),
  );
  plane.name = id + ' original history plate';
  card.add(plane);
  card.userData.media = 'illustrative historical motion graphic; animate the card or composite directly';
  return card;
}
