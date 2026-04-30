import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const CONFIG = {
    spiral: { a: 3, b: 0.25, zSeparation: 10 },
    camera: { fov: 60, near: 0.1, far: 1000, initialPos: [0, 20, 80] },
    colors: {
        // Colores asignados a las nuevas categorías
        pionero: 0xf39c12,     // Naranja clásico
        leyenda: 0xe74c3c,     // Rojo intenso
        olimpia: 0x3498db,     // Azul moderno
        entrenador: 0x9b59b6,  // Morado estratégico
        default: 0xffffff,
        connection: 0x88ccff, 
        background: 0x0a0e27
    }
};

export class ConstellationScene {
    constructor(containerId, callbacks) {
        this.container = document.getElementById(containerId);
        this.callbacks = callbacks;
        
        this.scene = new THREE.Scene();
        this.nodes = [];
        this.connections = [];
        this.showAllConnections = false;
        this.animationTime = 0;
        this.hoveredNode = null;

        this.init();
    }

    init() {
        const width = this.container.clientWidth;
        const height = this.container.clientHeight;

        // Configuración básica
        this.scene.background = new THREE.Color(CONFIG.colors.background);
        this.scene.fog = new THREE.FogExp2(CONFIG.colors.background, 0.008);
        this.camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, width / height, CONFIG.camera.near, CONFIG.camera.far);
        this.camera.position.set(...CONFIG.camera.initialPos);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;

        this.setupLighting();
        this.createStarfield();
        this.setupInteraction();

        window.addEventListener('resize', () => this.onResize());
    }

    setupLighting() {
        this.scene.add(new THREE.AmbientLight(0x404060, 0.4));
        const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
        mainLight.position.set(50, 50, 50);
        this.scene.add(mainLight);
        const pointLight = new THREE.PointLight(0xffffff, 0.5, 150);
        pointLight.position.set(0, 10, 0);
        this.scene.add(pointLight);
    }

    createStarfield() {
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(2000 * 3);
        for(let i=0; i<6000; i++) positions[i] = (Math.random() - 0.5) * 600;
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({ size: 0.5, color: 0xffffff, transparent: true, opacity: 0.6 });
        this.scene.add(new THREE.Points(geo, mat));
    }

    loadData(historicalData) {
        // Limpiar escena previa si existe
        this.nodes.forEach(n => this.scene.remove(n));
        this.nodes = [];

        historicalData.events.forEach(event => this.createNode(event));
        this.createConnections();
    }

    createNode(data) {
        const cent = (data.año - 1500) / 100;
        const angle = cent * 2 * Math.PI;
        const r = CONFIG.spiral.a * Math.exp(CONFIG.spiral.b * cent);
        const catIdx = Object.keys(CONFIG.colors).indexOf(data.categoria);
        const z = Math.max(0, catIdx) * CONFIG.spiral.zSeparation - 20;
        
        const pos = new THREE.Vector3(r * Math.cos(angle), r * Math.sin(angle), z);
        const color = CONFIG.colors[data.categoria] || CONFIG.colors.default;
        const radius = 0.4 + data.importancia * 0.12;

        const mesh = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 32, 32),
            new THREE.MeshPhongMaterial({ color, emissive: color, emissiveIntensity: 0.5 })
        );
        mesh.position.copy(pos);
        mesh.userData = { ...data, baseRadius: radius };
        
        this.scene.add(mesh);
        this.nodes.push(mesh);
    }

    createConnections() {
        this.nodes.forEach(source => {
            if (!source.userData.conexiones) return;
            source.userData.conexiones.forEach(targetId => {
                const target = this.nodes.find(n => n.userData.id === targetId);
                if (!target) return;

                const start = source.position.clone();
                const end = target.position.clone();
                const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
                mid.z += 6;

                const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
                const line = new THREE.Line(
                    new THREE.BufferGeometry().setFromPoints(curve.getPoints(50)),
                    new THREE.LineBasicMaterial({ color: CONFIG.colors.connection, transparent: true, opacity: 0 })
                );
                this.scene.add(line);
                this.connections.push({ source, target, mesh: line });
            });
        });
    }

    setupInteraction() {
        const raycaster = new THREE.Raycaster();
        const mouse = new THREE.Vector2();

        const updateMouse = (e) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
            raycaster.setFromCamera(mouse, this.camera);
            return raycaster.intersectObjects(this.nodes);
        };

        this.renderer.domElement.addEventListener('mousemove', (e) => {
            const intersects = updateMouse(e);
            if (intersects.length > 0) {
                this.renderer.domElement.style.cursor = 'pointer';
                if(this.hoveredNode !== intersects[0].object) {
                    if(this.hoveredNode) this.hoveredNode.scale.setScalar(1);
                    this.hoveredNode = intersects[0].object;
                    this.hoveredNode.scale.setScalar(1.4);
                    if(this.callbacks.onNodeHover) this.callbacks.onNodeHover(this.hoveredNode.userData, e);
                }
            } else {
                this.renderer.domElement.style.cursor = 'default';
                if(this.hoveredNode) this.hoveredNode.scale.setScalar(1);
                this.hoveredNode = null;
                if(this.callbacks.onNodeHoverOut) this.callbacks.onNodeHoverOut();
            }
        });

        this.renderer.domElement.addEventListener('click', (e) => {
            const intersects = updateMouse(e);
            if (intersects.length > 0 && this.callbacks.onNodeClick) {
                this.callbacks.onNodeClick(intersects[0].object.userData);
                this.controls.autoRotate = false; // Detener rotación al seleccionar
            }
        });
    }

    toggleConnections() {
        this.showAllConnections = !this.showAllConnections;
    }

    resetCamera() {
        this.camera.position.set(...CONFIG.camera.initialPos);
        this.controls.target.set(0, 0, 0);
        this.controls.autoRotate = true;
    }

    filterNodes(category, query = '') {
        const lowerQuery = query.toLowerCase();
        this.nodes.forEach(node => {
            const d = node.userData;
            const matchCat = category === 'all' || d.categoria === category;
            const matchQuery = !query || d.nombre.toLowerCase().includes(lowerQuery);
            node.visible = matchCat && matchQuery;
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        this.animationTime = performance.now() * 0.001;

        // Actualizar opacidad de conexiones basada en distancia
        this.connections.forEach(conn => {
            if (this.showAllConnections) {
                conn.mesh.material.opacity = 0.4;
            } else {
                const dist = Math.min(
                    this.camera.position.distanceTo(conn.source.position),
                    this.camera.position.distanceTo(conn.target.position)
                );
                conn.mesh.material.opacity = dist < 30 ? Math.min(0.6, (30 - dist) / 20) : 0;
            }
        });

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }
}