// ============================================
// NAVEGACIÓN ENTRE SECCIONES
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const navLinks = document.querySelectorAll('.main-nav a');
    const sections = document.querySelectorAll('.image-section');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            navLinks.forEach(l => l.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            this.classList.add('active');
            
            const targetId = this.getAttribute('href').substring(1);
            document.getElementById(targetId).classList.add('active');
            
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });
    
    // Doble click en imagen para abrir fullscreen
    document.querySelectorAll('.db-image').forEach(img => {
        img.addEventListener('dblclick', function() {
            const card = this.closest('.item-card') || this.closest('.single-image-container');
            const btn = card.querySelector('.btn-fullscreen');
            if (btn) openFullscreen(btn);
        });
    });
});

// ============================================
// ZOOM EN IMÁGENES DE LA PÁGINA
// ============================================
function zoomImage(button, factor) {
    const card = button.closest('.item-card') || button.closest('.single-image-container');
    const img = card.querySelector('.db-image');
    
    let currentZoom = parseFloat(img.dataset.zoom) || 1;
    let newZoom = currentZoom + factor;
    
    // Limitar zoom entre 0.5x y 5x
    newZoom = Math.max(0.5, Math.min(5, newZoom));
    
    img.style.transform = `scale(${newZoom})`;
    img.dataset.zoom = newZoom;
    
    // Animación visual
    img.classList.add('zoom-animation');
    setTimeout(() => img.classList.remove('zoom-animation'), 300);
}

function resetZoom(button) {
    const card = button.closest('.item-card') || button.closest('.single-image-container');
    const img = card.querySelector('.db-image');
    
    img.style.transform = 'scale(1)';
    img.dataset.zoom = 1;
}

// ============================================
// MODAL FULLSCREEN
// ============================================
let modalCurrentZoom = 1;
let modalImageSrc = '';
let isDragging = false;
let startX, startY, translateX = 0, translateY = 0;

function openFullscreen(button) {
    const card = button.closest('.item-card') || button.closest('.single-image-container');
    const img = card.querySelector('.db-image');
    
    modalImageSrc = img.src;
    modalCurrentZoom = 1;
    translateX = 0;
    translateY = 0;
    
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImage');
    const zoomInfo = document.getElementById('zoomLevel');
    
    modalImg.src = modalImageSrc;
    modalImg.style.transform = 'scale(1) translate(0px, 0px)';
    zoomInfo.textContent = '100%';
    
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('imageModal');
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
}

function modalZoom(factor) {
    modalCurrentZoom += factor;
    modalCurrentZoom = Math.max(0.3, Math.min(10, modalCurrentZoom));
    applyModalTransform();
}

function modalReset() {
    modalCurrentZoom = 1;
    translateX = 0;
    translateY = 0;
    applyModalTransform();
}

function modalFit() {
    const modalImg = document.getElementById('modalImage');
    const modalBody = document.querySelector('.modal-body');
    
    const imgWidth = modalImg.naturalWidth;
    const imgHeight = modalImg.naturalHeight;
    const containerWidth = modalBody.clientWidth - 100;
    const containerHeight = modalBody.clientHeight - 100;
    
    const scaleX = containerWidth / imgWidth;
    const scaleY = containerHeight / imgHeight;
    modalCurrentZoom = Math.min(scaleX, scaleY, 1);
    
    translateX = 0;
    translateY = 0;
    applyModalTransform();
}

function applyModalTransform() {
    const modalImg = document.getElementById('modalImage');
    const zoomInfo = document.getElementById('zoomLevel');
    
    modalImg.style.transform = `scale(${modalCurrentZoom}) translate(${translateX}px, ${translateY}px)`;
    zoomInfo.textContent = Math.round(modalCurrentZoom * 100) + '%';
}

function downloadImage() {
    const link = document.createElement('a');
    link.href = modalImageSrc;
    link.download = 'imagen_documentacion.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ============================================
// ARRASTRAR IMAGEN EN MODAL (PAN)
// ============================================
const modalBody = document.querySelector('.modal-body');

modalBody.addEventListener('mousedown', (e) => {
    if (modalCurrentZoom > 1) {
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        modalBody.style.cursor = 'grabbing';
    }
});

document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    translateX = e.clientX - startX;
    translateY = e.clientY - startY;
    applyModalTransform();
});

document.addEventListener('mouseup', () => {
    isDragging = false;
    modalBody.style.cursor = 'grab';
});

// ============================================
// ZOOM CON RUEDA DEL MOUSE EN MODAL
// ============================================
modalBody.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.2 : 0.2;
    modalZoom(delta);
});

// ============================================
// ATAJOS DE TECLADO
// ============================================
document.addEventListener('keydown', (e) => {
    const modal = document.getElementById('imageModal');
    
    if (!modal.classList.contains('active')) return;
    
    switch(e.key) {
        case 'Escape':
            closeModal();
            break;
        case '+':
        case '=':
            e.preventDefault();
            modalZoom(0.3);
            break;
        case '-':
            e.preventDefault();
            modalZoom(-0.3);
            break;
        case '0':
            modalReset();
            break;
        case 'ArrowUp':
            e.preventDefault();
            translateY += 50;
            applyModalTransform();
            break;
        case 'ArrowDown':
            e.preventDefault();
            translateY -= 50;
            applyModalTransform();
            break;
        case 'ArrowLeft':
            e.preventDefault();
            translateX += 50;
            applyModalTransform();
            break;
        case 'ArrowRight':
            e.preventDefault();
            translateX -= 50;
            applyModalTransform();
            break;
    }
});

// Cerrar modal al hacer click fuera de la imagen
document.getElementById('imageModal').addEventListener('click', (e) => {
    if (e.target.id === 'imageModal' || e.target.classList.contains('modal-body')) {
        closeModal();
    }
});