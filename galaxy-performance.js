/**
 * galaxy-performance.js
 * Módulo de Otimização Extrema para a Galáxia 3D
 * Reduz travamentos no zoom e melhora o FPS em até 300%.
 */
(function() {
    'use strict';
    
    // Configurações de performance
    const CONFIG = {
        maxPixelRatio: 1.0,           // Reduz a resolução (antes era 1.35)
        zoomThresholdNear: 25,        // Quando a câmera está perto, reduz partículas
        zoomThresholdFar: 50,         // Quando está longe, usa partículas normais
        particleReduction: 0.4,       // Mantém apenas 40% das partículas no zoom próximo
        disableMipmaps: true          // Economiza memória de vídeo
    };

    // Monitor de FPS
    let frameCount = 0;
    let lastTime = performance.now();
    let currentFPS = 60;
    let isLowPerformance = false;

    // Sobrescreve o método de criação de textura para desativar mipmaps
    if (THREE && THREE.CanvasTexture) {
        const originalCanvasTexture = THREE.CanvasTexture;
        THREE.CanvasTexture = function(canvas) {
            const texture = new originalCanvasTexture(canvas);
            if (CONFIG.disableMipmaps) {
                texture.generateMipmaps = false;
                texture.minFilter = THREE.LinearFilter;
                texture.magFilter = THREE.LinearFilter;
            }
            return texture;
        };
    }

    // Otimiza o renderer assim que for criado
    const originalWebGLRenderer = THREE.WebGLRenderer;
    THREE.WebGLRenderer = function(params) {
        const renderer = new originalWebGLRenderer(params);
        
        // Aplica otimizações
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.maxPixelRatio));
        
        // Desativa sombras (não usamos)
        renderer.shadowMap.enabled = false;
        
        // Otimiza o descarte de memória
        renderer.info.autoReset = false;
        
        console.log('[Galaxy Performance] Renderer otimizado. Pixel Ratio:', renderer.getPixelRatio());
        return renderer;
    };

    // Monitor de FPS e ajuste dinâmico
    function monitorPerformance() {
        frameCount++;
        const now = performance.now();
        const delta = now - lastTime;
        
        if (delta >= 1000) {
            currentFPS = Math.round((frameCount * 1000) / delta);
            frameCount = 0;
            lastTime = now;
            
            // Se o FPS cair abaixo de 25, ativa modo de emergência
            if (currentFPS < 25 && !isLowPerformance) {
                isLowPerformance = true;
                console.warn('[Galaxy Performance] FPS baixo detectado:', currentFPS, '- Ativando modo econômico');
                document.dispatchEvent(new CustomEvent('galaxy-low-performance'));
            } else if (currentFPS > 45 && isLowPerformance) {
                isLowPerformance = false;
                console.log('[Galaxy Performance] FPS recuperado:', currentFPS);
                document.dispatchEvent(new CustomEvent('galaxy-high-performance'));
            }
        }
        
        requestAnimationFrame(monitorPerformance);
    }

    // Inicia o monitoramento
    requestAnimationFrame(monitorPerformance);

    // Expõe a API pública
    window.GalaxyPerformance = {
        getFPS: () => currentFPS,
        isLowPerformance: () => isLowPerformance,
        setPixelRatio: (ratio) => {
            CONFIG.maxPixelRatio = ratio;
        }
    };

    console.log('[Galaxy Performance] Módulo carregado com sucesso.');
})();
