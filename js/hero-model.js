/**
 * Centered 3D Hero Model — "The Core"
 * Optimized Three.js implementation of a Metallic Torus Knot with Neon Wireframe.
 */
(function() {
    const container = document.getElementById('hero-3d-model');
    if (!container) return;

    let scene, camera, renderer, knot, wireframe;
    let width = container.offsetWidth;
    let height = container.offsetHeight;

    const mouse = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    function init() {
        scene = new THREE.Scene();
        
        camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
        camera.position.z = 4.5;

        renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true,
            powerPreference: "high-performance" 
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);

        // Lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        scene.add(ambientLight);

        const pointLight = new THREE.PointLight(0x00ffaa, 3, 20); // Stronger, brighter green
        pointLight.position.set(2, 2, 6);
        scene.add(pointLight);

        // Geometry: Torus Knot - MUCH larger for better visibility
        const geometry = new THREE.TorusKnotGeometry(1.5, 0.45, 128, 16);
        
        // Material 1: Metallic Main Body
        const material = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            metalness: 0.8,
            roughness: 0.1,
            emissive: 0x003311,
            emissiveIntensity: 0.45 // Brighter core
        });
        knot = new THREE.Mesh(geometry, material);
        scene.add(knot);

        // Material 2: Neon Green Wireframe - much fully visible
        const wireMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffaa,
            wireframe: true,
            transparent: true,
            opacity: 0.6 // Vibrant lines
        });
        wireframe = new THREE.Mesh(geometry, wireMaterial);
        wireframe.scale.set(1.02, 1.02, 1.02); 
        knot.add(wireframe);

        // Responsive Mouse Handling
        window.addEventListener('mousemove', (e) => {
            target.x = (e.clientX / window.innerWidth) * 2 - 1;
            target.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        animate();
    }

    function animate() {
        requestAnimationFrame(animate);

        // ZERO Constant Rotation
        // The model now ONLY moves when the user moves the mouse.

        // Smooth Hover Parallax (Tilting)
        // Less damping (0.05) for faster tracking
        mouse.x += (target.x - mouse.x) * 0.05;
        mouse.y += (target.y - mouse.y) * 0.05;

        // Apply tilt based on mouse position
        // Increased strength (0.8) for very noticeable, cool interactivity
        knot.rotation.x = mouse.y * 0.8;
        knot.rotation.y = mouse.x * 0.8;
        
        // Very slow, subtle pulse
        const time = Date.now() * 0.001;
        wireframe.material.opacity = 0.5 + Math.sin(time) * 0.25; // Brighter pulse

        renderer.render(scene, camera);
    }

    function onWindowResize() {
        width = container.offsetWidth;
        height = container.offsetHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    }

    window.addEventListener('resize', onWindowResize);

    // Initial check for Three.js (re-poll if needed)
    if (typeof THREE !== 'undefined') {
        init();
    } else {
        const checkThree = setInterval(() => {
            if (typeof THREE !== 'undefined') {
                clearInterval(checkThree);
                init();
            }
        }, 100);
    }
})();
