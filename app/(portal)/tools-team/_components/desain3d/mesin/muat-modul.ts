export async function muatModulTiga() {
  const THREE = await import('three');
  const [{ OrbitControls }, { TransformControls }, { RoomEnvironment }, { CSS2DRenderer, CSS2DObject }, { GLTFExporter }, { GLTFLoader }] = await Promise.all([
    import('three/examples/jsm/controls/OrbitControls.js'),
    import('three/examples/jsm/controls/TransformControls.js'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
    import('three/examples/jsm/renderers/CSS2DRenderer.js'),
    import('three/examples/jsm/exporters/GLTFExporter.js'),
    import('three/examples/jsm/loaders/GLTFLoader.js'),
  ]);
  return { THREE, OrbitControls, TransformControls, RoomEnvironment, CSS2DRenderer, CSS2DObject, GLTFExporter, GLTFLoader };
}

export type ModulTiga = Awaited<ReturnType<typeof muatModulTiga>>;
