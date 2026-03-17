/**
 * Three.js Hero Background — Premium Metallic Interactive
 * Features: MeshPhysicalMaterial for metallic look, vibrant colors,
 * drag-to-rotate interaction, and 60fps optimization.
 */
(function () {
    const canvas = document.getElementById('canvas3d');
    if (!canvas) return;

    const container = canvas.parentElement;
    const W = () => container.offsetWidth;
    const H = () => container.offsetHeight;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); 
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, W() / H(), 0.1, 200);
    camera.position.set(0, 0, 8);

    // ── Lighting ──
    scene.add(new THREE.AmbientLight(0xffffff, 0.4)); // Brighter ambient for metallic reflection

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
    mainLight.position.set(5, 5, 5);
    scene.add(mainLight);

    const greenSpot = new THREE.SpotLight(0x00ff88, 5, 20, Math.PI/4, 0.5, 1);
    greenSpot.position.set(-4, 4, 3);
    scene.add(greenSpot);

    const blueSpot = new THREE.SpotLight(0x00aaff, 4, 20, Math.PI/4, 0.5, 1);
    blueSpot.position.set(4, -4, 3);
    scene.add(blueSpot);

    // ── Central Metallic Torus Knot (Premium Look) ──
    const coreGeo = new THREE.TorusKnotGeometry(1.6, 0.5, 150, 24);
    
    // Vibrant metallic physical material
    const metallicMat = new THREE.MeshPhysicalMaterial({
        color: 0x1da64a, // Vibrant GFG green
        emissive: 0x073014,
        roughness: 0.1,  // Very smooth
        metalness: 0.9,  // Highly metallic
        clearcoat: 1.0,  // Add shiny clearcoat layer
        clearcoatRoughness: 0.1,
        reflectivity: 1.0
    });
    
    const core = new THREE.Mesh(coreGeo, metallicMat);
    scene.add(core);

    // Floating glowing dust particles around it
    const dustGeo = new THREE.BufferGeometry();
    const dustCount = 80;
    const dustPos = new Float32Array(dustCount * 3);
    for(let i=0; i < dustCount*3; i++) {
        dustPos[i] = (Math.random() - 0.5) * 6;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
        color: 0x38ff88,
        size: 0.08,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // ── Interaction: Drag to Rotate ──
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let dragVelocity = { x: 0, y: 0 };
    
    container.style.cursor = 'grab';

    container.addEventListener('mousedown', (e) => {
        isDragging = true;
        container.style.cursor = 'grabbing';
        previousMousePosition = { x: e.offsetX, y: e.offsetY };
    });

    // Make canvas transparent to pointer events but parent container catch them
    canvas.style.pointerEvents = 'none';

    container.addEventListener('mousemove', (e) => {
        if (isDragging) {
            const deltaMove = {
                x: e.offsetX - previousMousePosition.x,
                y: e.offsetY - previousMousePosition.y
            };

            // Direct rotation tracking drag
            core.rotation.y += deltaMove.x * 0.005;
            core.rotation.x += deltaMove.y * 0.005;

            // Store velocity for inertia
            dragVelocity.x = deltaMove.x * 0.005;
            dragVelocity.y = deltaMove.y * 0.005;

            previousMousePosition = { x: e.offsetX, y: e.offsetY };
        }
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });
    
    container.addEventListener('mouseleave', () => {
        isDragging = false;
        container.style.cursor = 'grab';
    });


    // ── Resize ──
    const onResize = () => {
        renderer.setSize(W(), H());
        camera.aspect = W() / H();
        camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // ── Animation Loop ──
    let t = 0;
    let lastFrame = 0;

    function animate(now) {
        requestAnimationFrame(animate);

        // Throttle to 60fps max
        if (now - lastFrame < 14) return;
        lastFrame = now;
        t += 0.01;

        if (!isDragging) {
            // Baseline auto-rotation + inertia
            core.rotation.y += (0.005 + dragVelocity.x);
            core.rotation.x += (0.002 + dragVelocity.y);
            
            // Damping inertia
            dragVelocity.x *= 0.95;
            dragVelocity.y *= 0.95;
            
            // Hover bob effect
            core.position.y = Math.sin(t * 2) * 0.2;
        }

        // Slowly rotate dust cloud
        dust.rotation.y = t * -0.5;
        dust.rotation.z = t * 0.2;

        renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
})();
