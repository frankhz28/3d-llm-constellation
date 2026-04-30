export class UIManager {
    constructor(callbacks) {
        this.callbacks = callbacks; // { onFilter, onSearch, onToggleConnections, onReset, onSendMessage }
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Controles Superiores
        document.getElementById('btn-connections').addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            e.target.textContent = e.target.classList.contains('active') ? 'Ocultar Conexiones' : 'Ver Conexiones';
            if (this.callbacks.onToggleConnections) this.callbacks.onToggleConnections();
        });

        document.getElementById('btn-reset').addEventListener('click', () => {
            if (this.callbacks.onReset) this.callbacks.onReset();
            this.hideInfoPanel();
        });

        document.getElementById('filter-category').addEventListener('change', (e) => {
            if (this.callbacks.onFilter) this.callbacks.onFilter(e.target.value);
        });

        document.getElementById('search-node').addEventListener('input', (e) => {
            if (this.callbacks.onSearch) this.callbacks.onSearch(e.target.value);
        });

        // Paneles y Chat
        document.getElementById('info-close').addEventListener('click', () => this.hideInfoPanel());
        document.getElementById('chat-close').addEventListener('click', () => this.hideChatPanel());
        
        document.getElementById('btn-chat').addEventListener('click', () => {
            if (this.callbacks.onOpenChat) this.callbacks.onOpenChat();
        });

        const chatInput = document.getElementById('chat-input');
        const sendBtn = document.getElementById('chat-send');

        const triggerSend = () => {
            const text = chatInput.value.trim();
            if (text && this.callbacks.onSendMessage) {
                this.callbacks.onSendMessage(text);
                chatInput.value = '';
            }
        };

        sendBtn.addEventListener('click', triggerSend);
        chatInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') triggerSend(); });
    }

    // --- Manejo del Tooltip ---
    showTooltip(data, mouseEvent) {
        const tooltip = document.getElementById('tooltip');
        tooltip.innerHTML = `
            <div class="tooltip-name">${data.nombre}</div>
            <div class="tooltip-year">${data.año}</div>
            <div class="tooltip-summary">${data.resumen.substring(0, 80)}...</div>
        `;
        tooltip.style.left = (mouseEvent.clientX + 15) + 'px';
        tooltip.style.top = (mouseEvent.clientY + 15) + 'px';
        tooltip.classList.remove('hidden');
    }

    hideTooltip() {
        document.getElementById('tooltip').classList.add('hidden');
    }

    // --- Manejo del Panel de Info ---
    showInfoPanel(data) {
        const panel = document.getElementById('info-panel');
        document.getElementById('info-title').textContent = data.nombre;
        document.getElementById('info-year').textContent = `Año: ${data.año}`;
        document.getElementById('info-summary').textContent = data.resumen;
        
        const catEl = document.getElementById('info-category');
        catEl.textContent = data.categoria.toUpperCase();
        
        const chatBtn = document.getElementById('btn-chat');
        chatBtn.style.display = data.prompt_personaje ? 'block' : 'none';
        
        panel.classList.remove('hidden');
    }

    hideInfoPanel() {
        document.getElementById('info-panel').classList.add('hidden');
    }

    // --- Manejo del Chat ---
    openChatPanel(characterData) {
        document.getElementById('chat-avatar').src = characterData.avatar;
        document.getElementById('chat-name').textContent = `${characterData.nombre} (${characterData.año})`;
        document.getElementById('chat-messages').innerHTML = ''; // Limpiar chat anterior
        
        this.addChatMessage('system', `Estás conversando con **${characterData.nombre}**.`);
        document.getElementById('chat-panel').classList.remove('hidden');
    }

    hideChatPanel() {
        document.getElementById('chat-panel').classList.add('hidden');
    }

    addChatMessage(type, text) {
        const container = document.getElementById('chat-messages');
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${type}`;
        
        if (type === 'system' || type === 'loading') {
            msgDiv.innerHTML = text;
        } else {
            msgDiv.textContent = text;
        }
        
        container.appendChild(msgDiv);
        container.scrollTop = container.scrollHeight;
    }

    removeLoadingMessage() {
        const loading = document.querySelector('#chat-messages .loading');
        if (loading) loading.remove();
    }
}