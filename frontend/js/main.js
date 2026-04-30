import { ApiService } from './api.js';
import { ConstellationScene } from './scene.js';
import { UIManager } from './ui.js';
import { historicalData } from './data.js';

class Application {
    constructor() {
        this.api = new ApiService();
        this.activeCharacter = null;

        // 1. Inicializar UI e inyectar callbacks (que hacer cuando el usuario interactúa)
        this.ui = new UIManager({
            onFilter: (category) => this.scene.filterNodes(category, document.getElementById('search-node').value),
            onSearch: (query) => this.scene.filterNodes(document.getElementById('filter-category').value, query),
            onToggleConnections: () => this.scene.toggleConnections(),
            onReset: () => this.scene.resetCamera(),
            onOpenChat: () => this.startChat(),
            onSendMessage: (msg) => this.handleUserMessage(msg)
        });

        // 2. Inicializar Escena 3D e inyectar callbacks
        this.scene = new ConstellationScene('canvas-container', {
            onNodeHover: (data, event) => this.ui.showTooltip(data, event),
            onNodeHoverOut: () => this.ui.hideTooltip(),
            onNodeClick: (data) => {
                this.activeCharacter = data;
                this.ui.showInfoPanel(data);
            }
        });

        this.init();
    }

    init() {
        // Cargar los nodos en la escena 3D
        this.scene.loadData(historicalData);
        // Iniciar el loop de renderizado
        this.scene.animate();
    }

    async startChat() {
        if (!this.activeCharacter || !this.activeCharacter.prompt_personaje) return;

        this.api.clearHistory();
        this.ui.openChatPanel(this.activeCharacter);
        this.ui.hideInfoPanel();

        // Pedir saludo inicial a la IA
        this.ui.addChatMessage('loading', 'Conectando a través del tiempo...');
        try {
            const response = await this.api.sendWelcomeMessage(this.activeCharacter.prompt_personaje);
            this.ui.removeLoadingMessage();
            this.ui.addChatMessage('character', response);
        } catch (error) {
            this.ui.removeLoadingMessage();
            this.ui.addChatMessage('error', 'Error en la conexión espacio-temporal.');
        }
    }

    async handleUserMessage(message) {
        if (!this.activeCharacter) return;

        this.ui.addChatMessage('user', message);
        this.ui.addChatMessage('loading', 'Pensando...');

        try {
            // Hablar con Python (FastAPI)
            const response = await this.api.sendChatMessage(message, this.activeCharacter.prompt_personaje);
            this.ui.removeLoadingMessage();
            this.ui.addChatMessage('character', response);
        } catch (error) {
            this.ui.removeLoadingMessage();
            this.ui.addChatMessage('error', `Fallo de conexión: ${error.message}`);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Application();
});