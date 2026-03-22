/**
 * Premium Three.js Hero Background — Abstract Metallic Scene
 * Features: Sleek, shining metallic geometry, environmental reflections,
 * soft lighting, and smooth mouse-hover parallax interacting. No clicks required.
 */
(function () {
    const canvas = document.getElementById('canvas3d');
    if (!canvas) return;

    const container = canvas.parentElement;
    const W = () => container.offsetWidth;
    const H = () => container.offsetHeight;

    // Remove interaction tooltip
    const tooltip = document.querySelector('.interaction-tooltip');
    if (tooltip) tooltip.style.display = 'none';

    // Ensure model is behind text
    container.style.zIndex = "0";
    if (container.parentElement) {
        container.parentElement.style.position = "relative";
    }    // ── Renderer Setup with Fail-safe ──
    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ 
            canvas, 
            antialias: true, 
            alpha: true, 
            powerPreference: 'high-performance',
            failIfMajorPerformanceCaveat: true 
        });
    } catch (e) {
        console.warn("WebGL not supported or performance caveat. 3D Background disabled.");
        container.style.background = "linear-gradient(135deg, #0a0f14 0%, #052c14 100%)";
        return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W(), H());
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W() / H(), 0.1, 200);
    camera.position.set(0, 0, 15);

    // ── Mouse tracking for smooth hover parallax ──
    const mouse = { x: 0, y: 0 };
    const targetRotation = { x: 0, y: 0 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    // ── Lighting for Metallic Shine ──
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));

    const mainLight = new THREE.DirectionalLight(0xffffff, 2.0);
    mainLight.position.set(10, 20, 10);
    scene.add(mainLight);

    const backLight = new THREE.DirectionalLight(0x00ff88, 3.0);
    backLight.position.set(-10, -10, -10);
    scene.add(backLight);

    const fillLight = new THREE.PointLight(0x00aaff, 2.5, 50);
    fillLight.position.set(5, 0, 5);
    scene.add(fillLight);

    // ── Core Object: Smooth Metallic Icosahedron (Optimized) ──
    const coreGeometry = new THREE.IcosahedronGeometry(3.5, 3); // Detail level 3 (lower poly than 5 for stability)
    const coreMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.1, // Even glossier
        metalness: 1.0, // Full metallic
        emissive: 0x111111,
        emissiveIntensity: 0.1
    });
    
    // Create a dynamic shimmering effect using lights rather than PMREM which crashes on some drivers
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    scene.add(core);

    // ── Orbiting Elements (Simplified) ──
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const torusGeo = new THREE.TorusGeometry(5.2, 0.03, 12, 64); // Reduced segments
    const torusMat = new THREE.MeshStandardMaterial({
        color: 0x00ff88,
        emissive: 0x00ff88,
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.8
    });
    const ring1 = new THREE.Mesh(torusGeo, torusMat);
    ring1.rotation.x = Math.PI / 3;
    orbitGroup.add(ring1);

    const ring2 = new THREE.Mesh(torusGeo, torusMat);
    ring2.rotation.y = Math.PI / 3;
    ring2.scale.set(0.9, 0.9, 0.9);
    orbitGroup.add(ring2);

    const ring3 = new THREE.Mesh(torusGeo, torusMat);
    ring3.rotation.z = Math.PI / 4;
    ring3.scale.set(1.1, 1.1, 1.1);
    orbitGroup.add(ring3);

    // Optimized particles
    const particleCount = 60; // Reduced from 80
    const partGeo = new THREE.SphereGeometry(0.04, 6, 6);
    const partMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
    for(let i=0; i<particleCount; i++) {
        const p = new THREE.Mesh(partGeo, partMat);
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos((Math.random() * 2) - 1);
        const r = 6.0 + Math.random() * 5;
        p.position.set(
            r * Math.sin(phi) * Math.cos(theta),
            r * Math.sin(phi) * Math.sin(theta),
            r * Math.cos(phi)
        );
        orbitGroup.add(p);
    }

    // ── Animation Loop with Delta Cap ──
    const clock = new THREE.Clock();
    
    function animate() {
        requestAnimationFrame(animate);
        let delta = clock.getDelta();
        if (delta > 0.1) delta = 0.1; // Cap delta to prevent logic "teleports" on stutter
        const time = clock.getElapsedTime();

        // 1. Base smooth animations
        core.rotation.y += delta * 0.12;
        core.rotation.x += delta * 0.06;
        
        // Subtle breathing scale
        const scaleBase = 1.0 + Math.sin(time * 1.2) * 0.02;
        core.scale.set(scaleBase, scaleBase, scaleBase);

        orbitGroup.rotation.y += delta * 0.15;
        orbitGroup.rotation.z += delta * 0.08;

        // 2. Hover Parallax Interactivity (smooth follow)
        targetRotation.x = mouse.y * 0.3;
        targetRotation.y = mouse.x * 0.3;

        scene.rotation.x += (targetRotation.x - scene.rotation.x) * 0.04;
        scene.rotation.y += (targetRotation.y - scene.rotation.y) * 0.04;

        // Shift camera slightly based on mouse
        camera.position.x += (mouse.x * 1.5 - camera.position.x) * 0.04;
        camera.position.y += (-mouse.y * 1.5 - camera.position.y) * 0.04;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();

    // ── Resize Handler ──
    const ro = new ResizeObserver(() => {
        const width = W();
        const height = H();
        if (width === 0 || height === 0) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        
        // Adjust scale for mobile
        if(width < 768) {
            scene.scale.set(0.65, 0.65, 0.65);
        } else {
            scene.scale.set(1, 1, 1);
        }
    });
    ro.observe(container);

})();
