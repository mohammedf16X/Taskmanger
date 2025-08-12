// Three.js Background and 3D Effects for TaskFlow Pro

class ThreeBackground {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.particles = [];
        this.geometries = [];
        this.mouse = { x: 0, y: 0 };
        this.windowHalf = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        this.clock = new THREE.Clock();
        
        this.init();
    }

    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createParticles();
        this.createFloatingGeometries();
        this.createInteractiveElements();
        this.bindEvents();
        this.animate();
    }

    createScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x0F0F23, 1, 1000);
    }

    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.z = 50;
    }

    createRenderer() {
        const container = document.getElementById('three-background');
        if (!container) return;

        this.renderer = new THREE.WebGLRenderer({ 
            alpha: true, 
            antialias: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x0F0F23, 0.1);
        
        container.appendChild(this.renderer.domElement);
    }

    createLights() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x6366f1, 0.3);
        this.scene.add(ambientLight);

        // Point lights
        const pointLight1 = new THREE.PointLight(0x6366f1, 1, 100);
        pointLight1.position.set(50, 50, 50);
        this.scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xf59e0b, 0.8, 100);
        pointLight2.position.set(-50, -50, 50);
        this.scene.add(pointLight2);

        const pointLight3 = new THREE.PointLight(0x10b981, 0.6, 100);
        pointLight3.position.set(0, 50, -50);
        this.scene.add(pointLight3);
    }

    createParticles() {
        const particleCount = 1000;
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);

        const colorPalette = [
            new THREE.Color(0x6366f1),
            new THREE.Color(0xf59e0b),
            new THREE.Color(0x10b981),
            new THREE.Color(0xef4444)
        ];

        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Positions
            positions[i3] = (Math.random() - 0.5) * 200;
            positions[i3 + 1] = (Math.random() - 0.5) * 200;
            positions[i3 + 2] = (Math.random() - 0.5) * 200;

            // Colors
            const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;

            // Sizes
            sizes[i] = Math.random() * 3 + 1;
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const material = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                attribute vec3 color;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    
                    // Add floating animation
                    mvPosition.y += sin(time + position.x * 0.01) * 2.0;
                    mvPosition.x += cos(time + position.z * 0.01) * 1.0;
                    
                    gl_PointSize = size * (300.0 / -mvPosition.z);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
                    float alpha = 1.0 - smoothstep(0.0, 0.5, distanceToCenter);
                    gl_FragColor = vec4(vColor, alpha * 0.8);
                }
            `,
            transparent: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    createFloatingGeometries() {
        const geometryTypes = [
            new THREE.BoxGeometry(2, 2, 2),
            new THREE.SphereGeometry(1.5, 16, 16),
            new THREE.ConeGeometry(1, 2, 8),
            new THREE.OctahedronGeometry(1.5),
            new THREE.TetrahedronGeometry(1.5),
            new THREE.IcosahedronGeometry(1.5)
        ];

        const materials = [
            new THREE.MeshPhongMaterial({ 
                color: 0x6366f1, 
                transparent: true, 
                opacity: 0.7,
                wireframe: true 
            }),
            new THREE.MeshPhongMaterial({ 
                color: 0xf59e0b, 
                transparent: true, 
                opacity: 0.6,
                wireframe: true 
            }),
            new THREE.MeshPhongMaterial({ 
                color: 0x10b981, 
                transparent: true, 
                opacity: 0.5,
                wireframe: true 
            }),
            new THREE.MeshPhongMaterial({ 
                color: 0xef4444, 
                transparent: true, 
                opacity: 0.4,
                wireframe: true 
            })
        ];

        for (let i = 0; i < 15; i++) {
            const geometry = geometryTypes[Math.floor(Math.random() * geometryTypes.length)];
            const material = materials[Math.floor(Math.random() * materials.length)];
            const mesh = new THREE.Mesh(geometry, material);

            mesh.position.set(
                (Math.random() - 0.5) * 100,
                (Math.random() - 0.5) * 100,
                (Math.random() - 0.5) * 100
            );

            mesh.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );

            mesh.scale.setScalar(Math.random() * 2 + 0.5);

            // Add custom properties for animation
            mesh.userData = {
                rotationSpeed: {
                    x: (Math.random() - 0.5) * 0.02,
                    y: (Math.random() - 0.5) * 0.02,
                    z: (Math.random() - 0.5) * 0.02
                },
                floatSpeed: Math.random() * 0.01 + 0.005,
                floatRange: Math.random() * 10 + 5,
                originalY: mesh.position.y
            };

            this.geometries.push(mesh);
            this.scene.add(mesh);
        }
    }

    createInteractiveElements() {
        // Create a central interactive sphere
        const sphereGeometry = new THREE.SphereGeometry(3, 32, 32);
        const sphereMaterial = new THREE.MeshPhongMaterial({
            color: 0x6366f1,
            transparent: true,
            opacity: 0.3,
            wireframe: false
        });

        this.centralSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        this.centralSphere.position.set(0, 0, 0);
        this.scene.add(this.centralSphere);

        // Create orbiting elements
        this.orbitingElements = [];
        for (let i = 0; i < 8; i++) {
            const elementGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
            const elementMaterial = new THREE.MeshPhongMaterial({
                color: [0x6366f1, 0xf59e0b, 0x10b981, 0xef4444][i % 4],
                transparent: true,
                opacity: 0.8
            });

            const element = new THREE.Mesh(elementGeometry, elementMaterial);
            const angle = (i / 8) * Math.PI * 2;
            const radius = 8;
            
            element.position.set(
                Math.cos(angle) * radius,
                Math.sin(angle) * radius * 0.5,
                Math.sin(angle) * radius
            );

            element.userData = {
                angle: angle,
                radius: radius,
                speed: 0.01 + Math.random() * 0.01
            };

            this.orbitingElements.push(element);
            this.scene.add(element);
        }
    }

    bindEvents() {
        // Mouse movement
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX - this.windowHalf.x) / this.windowHalf.x;
            this.mouse.y = -(event.clientY - this.windowHalf.y) / this.windowHalf.y;
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.onWindowResize();
        });

        // Scroll interaction
        window.addEventListener('scroll', () => {
            const scrollY = window.scrollY;
            const maxScroll = document.body.scrollHeight - window.innerHeight;
            const scrollProgress = scrollY / maxScroll;
            
            // Rotate scene based on scroll
            if (this.scene) {
                this.scene.rotation.y = scrollProgress * Math.PI * 0.5;
            }
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const elapsedTime = this.clock.getElapsedTime();

        // Update particles
        if (this.particles && this.particles.material.uniforms) {
            this.particles.material.uniforms.time.value = elapsedTime;
            this.particles.rotation.y += 0.001;
        }

        // Update floating geometries
        this.geometries.forEach((mesh) => {
            // Rotation
            mesh.rotation.x += mesh.userData.rotationSpeed.x;
            mesh.rotation.y += mesh.userData.rotationSpeed.y;
            mesh.rotation.z += mesh.userData.rotationSpeed.z;

            // Floating motion
            mesh.position.y = mesh.userData.originalY + 
                Math.sin(elapsedTime * mesh.userData.floatSpeed) * mesh.userData.floatRange;
        });

        // Update central sphere
        if (this.centralSphere) {
            this.centralSphere.rotation.x += 0.005;
            this.centralSphere.rotation.y += 0.01;
            
            // Scale based on mouse position
            const targetScale = 1 + Math.abs(this.mouse.x) * 0.3;
            this.centralSphere.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.05);
        }

        // Update orbiting elements
        this.orbitingElements.forEach((element) => {
            element.userData.angle += element.userData.speed;
            
            element.position.x = Math.cos(element.userData.angle) * element.userData.radius;
            element.position.y = Math.sin(element.userData.angle) * element.userData.radius * 0.5;
            element.position.z = Math.sin(element.userData.angle) * element.userData.radius;
            
            element.rotation.x += 0.02;
            element.rotation.y += 0.03;
        });

        // Camera movement based on mouse
        if (this.camera) {
            this.camera.position.x += (this.mouse.x * 5 - this.camera.position.x) * 0.05;
            this.camera.position.y += (-this.mouse.y * 5 - this.camera.position.y) * 0.05;
            this.camera.lookAt(this.scene.position);
        }

        // Render
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }

    onWindowResize() {
        this.windowHalf.x = window.innerWidth / 2;
        this.windowHalf.y = window.innerHeight / 2;

        if (this.camera) {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
        }

        if (this.renderer) {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
    }

    // Method to add task completion effect
    addTaskCompletionEffect(position) {
        const burstGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const burstMaterial = new THREE.MeshBasicMaterial({
            color: 0x10b981,
            transparent: true,
            opacity: 1
        });

        for (let i = 0; i < 20; i++) {
            const burst = new THREE.Mesh(burstGeometry, burstMaterial.clone());
            burst.position.copy(position);
            
            const direction = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            ).normalize();

            burst.userData = {
                velocity: direction.multiplyScalar(Math.random() * 5 + 2),
                life: 1.0,
                decay: Math.random() * 0.02 + 0.01
            };

            this.scene.add(burst);

            // Animate and remove
            const animateBurst = () => {
                burst.position.add(burst.userData.velocity);
                burst.userData.velocity.multiplyScalar(0.98);
                burst.userData.life -= burst.userData.decay;
                burst.material.opacity = burst.userData.life;
                burst.scale.setScalar(burst.userData.life);

                if (burst.userData.life > 0) {
                    requestAnimationFrame(animateBurst);
                } else {
                    this.scene.remove(burst);
                }
            };

            animateBurst();
        }
    }

    // Method to change scene mood based on task status
    setSceneMood(mood) {
        const moods = {
            productive: {
                fog: 0x0F0F23,
                particleColor: 0x10b981,
                intensity: 1.2
            },
            focused: {
                fog: 0x1a1a2e,
                particleColor: 0x6366f1,
                intensity: 0.8
            },
            creative: {
                fog: 0x2d1b69,
                particleColor: 0xf59e0b,
                intensity: 1.5
            },
            relaxed: {
                fog: 0x0f3460,
                particleColor: 0x16a085,
                intensity: 0.6
            }
        };

        const selectedMood = moods[mood] || moods.focused;
        
        if (this.scene.fog) {
            this.scene.fog.color.setHex(selectedMood.fog);
        }

        // Update particle colors gradually
        if (this.particles && this.particles.material.uniforms) {
            // This would require updating the shader or recreating particles
            // For simplicity, we'll just adjust the overall scene lighting
        }
    }

    // Method to dispose of resources
    dispose() {
        if (this.renderer) {
            this.renderer.dispose();
        }

        this.geometries.forEach(mesh => {
            if (mesh.geometry) mesh.geometry.dispose();
            if (mesh.material) mesh.material.dispose();
        });

        if (this.particles) {
            if (this.particles.geometry) this.particles.geometry.dispose();
            if (this.particles.material) this.particles.material.dispose();
        }
    }
}

// Initialize Three.js background when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Check if WebGL is supported
    if (window.WebGLRenderingContext) {
        window.threeBackground = new ThreeBackground();
    } else {
        console.warn('WebGL not supported, Three.js background disabled');
    }
});

// Handle page visibility change to pause/resume animation
document.addEventListener('visibilitychange', () => {
    if (window.threeBackground) {
        if (document.hidden) {
            // Pause animations when tab is not visible
            window.threeBackground.clock.stop();
        } else {
            // Resume animations when tab becomes visible
            window.threeBackground.clock.start();
        }
    }
});

