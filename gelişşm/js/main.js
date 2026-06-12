// ALATRON - Ana JavaScript Dosyası
console.log('ALATRON JS Yüklendi');

/* ================================================================
   ANDROID / iOS VIEWPORT YÜKSEKLİK DÜZELTMESİ
   ================================================================ */
(function fixViewportHeight() {
    const supportsDvh = CSS && CSS.supports && CSS.supports('height', '100dvh');
    if (!supportsDvh) {
        function setVhVar() {
            const vh = window.innerHeight * 0.01;
            document.documentElement.style.setProperty('--vh', vh + 'px');
        }
        setVhVar();
        window.addEventListener('resize', setVhVar, { passive: true });
        window.addEventListener('orientationchange', function() {
            setTimeout(setVhVar, 300);
        });
    }
})();

// ========== BAŞLATICI ==========
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    initMobileMenu();
    initNavbarScroll();
    initFormHandling();
    initGalleryLightbox();
    initReferenceSlider();
    setActivePage();
    initHeroStatsScroll();
    addWhatsAppButton();
    initCookieConsent();
}

// ========== MOBİL MENÜ ==========
function initMobileMenu() {
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    if (!mobileBtn || !navMenu) return;

    mobileBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        toggleMenu();
    });

    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => closeMenu());
    });

    document.addEventListener('click', function(e) {
        if (!navMenu.contains(e.target) && !mobileBtn.contains(e.target)) closeMenu();
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeMenu();
    });

    function toggleMenu() {
        navMenu.classList.toggle('active');
        updateMenuIcon();
    }

    function closeMenu() {
        navMenu.classList.remove('active');
        updateMenuIcon();
        document.body.style.overflow = '';
    }

    function updateMenuIcon() {
        const icon = mobileBtn.querySelector('i');
        if (!icon) return;
        if (navMenu.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
            document.body.style.overflow = 'hidden';
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    }
}

// ========== NAVBAR SCROLL ==========
function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    let ticking = false;

    function updateNavbar() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        if (scrollTop > 50) navbar.classList.add('scrolled');
        else navbar.classList.remove('scrolled');
        ticking = false;
    }

    window.addEventListener('scroll', function() {
        if (!ticking) {
            window.requestAnimationFrame(updateNavbar);
            ticking = true;
        }
    }, { passive: true });
}

// ========== FORM HANDLING (FORMSPREE + TELEFON DOĞRULAMA) ==========
function initFormHandling() {
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const nameInput    = this.querySelector('input[name="name"]');
        const emailInput   = this.querySelector('input[name="email"]');
        const subjectInput = this.querySelector('input[name="subject"]');
        const messageInput = this.querySelector('textarea[name="message"]');
        const phoneInput   = this.querySelector('input[name="phone"]');
        const submitBtn    = this.querySelector('button[type="submit"]');

        if (!validateForm(nameInput, emailInput, subjectInput, messageInput, phoneInput)) return;

        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Gönderiliyor...';

        try {
            const response = await fetch('https://formspree.io/f/mzdoglbj', {
                method: 'POST',
                body: new FormData(this),
                headers: { 'Accept': 'application/json' }
            });

            const data = await response.json();

            if (response.ok) {
                showSuccessMessage('Mesajınız başarıyla gönderildi! En kısa sürede dönüş yapacağız.');
                contactForm.reset();
            } else {
                const errMsg = (data.errors && data.errors.map(e => e.message).join(', ')) || 'Bir hata oluştu. Lütfen tekrar deneyin.';
                showErrorMessage(errMsg);
            }
        } catch (error) {
            console.error('Form hatası:', error);
            showErrorMessage('Bağlantı hatası. İnternet bağlantınızı kontrol edin.');
        } finally {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    });
}

function validateForm(nameInput, emailInput, subjectInput, messageInput, phoneInput) {
    if (!nameInput.value.trim()) {
        showErrorMessage('Lütfen adınızı girin');
        nameInput.focus();
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value)) {
        showErrorMessage('Lütfen geçerli bir e-posta adresi girin');
        emailInput.focus();
        return false;
    }
    if (!subjectInput.value.trim()) {
        showErrorMessage('Lütfen konu girin');
        subjectInput.focus();
        return false;
    }
    if (!messageInput.value.trim()) {
        showErrorMessage('Lütfen mesajınızı yazın');
        messageInput.focus();
        return false;
    }
    const phoneValue = phoneInput ? phoneInput.value.trim() : '';
    if (phoneValue !== '') {
        const digitsOnly = phoneValue.replace(/\D/g, '');
        const isValid = /^(05[0-9]{9})$/.test(digitsOnly) || /^(5[0-9]{9})$/.test(digitsOnly) || /^(905[0-9]{9})$/.test(digitsOnly);
        if (!isValid) {
            showErrorMessage('Geçerli bir telefon numarası giriniz (örn: 05XX XXX XX XX)');
            phoneInput.focus();
            return false;
        }
    }
    return true;
}

function showSuccessMessage(message) {
    const div = document.createElement('div');
    div.className = 'success-message';
    div.innerHTML = `<div style="display: flex; align-items: center; gap: 12px;"><i class="fas fa-check-circle" style="font-size: 24px; color: #c9a03d;"></i><div><h4 style="margin:0;color:white;">Başarılı!</h4><p style="margin:4px 0 0;color:rgba(255,255,255,0.9);">${message}</p></div></div>`;
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 500);
    }, 5000);
}

function showErrorMessage(message) {
    const div = document.createElement('div');
    div.className = 'success-message';
    div.style.background = '#dc2626';
    div.innerHTML = `<div style="display: flex; align-items: center; gap: 12px;"><i class="fas fa-exclamation-circle" style="font-size: 24px; color: white;"></i><div><h4 style="margin:0;color:white;">Hata</h4><p style="margin:4px 0 0;color:rgba(255,255,255,0.9);">${message}</p></div></div>`;
    document.body.appendChild(div);
    setTimeout(() => {
        div.classList.add('fade-out');
        setTimeout(() => div.remove(), 500);
    }, 4000);
}

// ========== GALERİ LIGHTBOX ==========
function initGalleryLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    if (galleryItems.length === 0) return;

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            openLightbox(this.querySelector('img'), index, galleryItems);
        });
    });
}

function openLightbox(img, currentIndex, allItems) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox-overlay';
    lightbox.innerHTML = `
        <div class="lightbox-content">
            <button class="lightbox-close">&times;</button>
            <img src="${img.src}" alt="${img.alt}" style="max-width: 100%; max-height: 80vh; object-fit: contain; border-radius: 8px;">
            <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); color: white; font-size: 14px;">${currentIndex + 1} / ${allItems.length}</div>
        </div>
    `;
    document.body.appendChild(lightbox);

    lightbox.querySelector('.lightbox-close').addEventListener('click', () => closeLightbox(lightbox));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(lightbox); });

    const escHandler = (e) => {
        if (e.key === 'Escape') { closeLightbox(lightbox); document.removeEventListener('keydown', escHandler); }
    };
    document.addEventListener('keydown', escHandler);

    const arrowHandler = (e) => {
        if (e.key === 'ArrowRight') {
            const nextIndex = (currentIndex + 1) % allItems.length;
            closeLightbox(lightbox);
            openLightbox(allItems[nextIndex].querySelector('img'), nextIndex, allItems);
        } else if (e.key === 'ArrowLeft') {
            const prevIndex = (currentIndex - 1 + allItems.length) % allItems.length;
            closeLightbox(lightbox);
            openLightbox(allItems[prevIndex].querySelector('img'), prevIndex, allItems);
        }
    };
    document.addEventListener('keydown', arrowHandler);
}

function closeLightbox(lightbox) {
    lightbox.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => lightbox.remove(), 300);
}

// ========== REFERANS SLİDER ==========
function initReferenceSlider() {
    const track = document.getElementById('sliderTrack');
    const nextBtn = document.getElementById('nextBtn');
    const prevBtn = document.getElementById('prevBtn');
    const cards = document.querySelectorAll('.ref-card');
    if (!track || !nextBtn || !prevBtn || cards.length === 0) return;

    let currentIndex = 0;
    let autoSlideInterval = null;

    function updateSlider() {
        if (cards.length === 0) return;
        const cardWidth = cards[0].offsetWidth;
        const gap = 30;
        track.style.transform = `translateX(-${currentIndex * (cardWidth + gap)}px)`;
    }

    function getVisibleCards() {
        const containerWidth = track.parentElement.offsetWidth;
        const cardWidth = cards[0].offsetWidth + 30;
        return Math.max(1, Math.floor(containerWidth / cardWidth));
    }

    function nextSlide() {
        const visibleCards = getVisibleCards();
        const maxIndex = Math.max(0, cards.length - visibleCards);
        currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
        updateSlider();
    }

    function prevSlide() {
        const visibleCards = getVisibleCards();
        const maxIndex = Math.max(0, cards.length - visibleCards);
        currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
        updateSlider();
    }

    function startAutoSlide() { autoSlideInterval = setInterval(nextSlide, 5000); }
    function stopAutoSlide() { if (autoSlideInterval) clearInterval(autoSlideInterval); }

    nextBtn.addEventListener('click', () => { stopAutoSlide(); nextSlide(); startAutoSlide(); });
    prevBtn.addEventListener('click', () => { stopAutoSlide(); prevSlide(); startAutoSlide(); });
    window.addEventListener('resize', () => { currentIndex = 0; updateSlider(); }, { passive: true });

    updateSlider();
    startAutoSlide();
    track.parentElement.addEventListener('mouseenter', stopAutoSlide);
    track.parentElement.addEventListener('mouseleave', startAutoSlide);
}

// ========== AKTİF SAYFA ==========
function setActivePage() {
    let currentPage = window.location.pathname.split('/').pop() || 'index.html';
    if (!currentPage || currentPage === '') currentPage = 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html')) link.classList.add('active');
        else link.classList.remove('active');
    });
}

// ========== SCROLL TO TOP (HERO OK) ==========
function initScrollToTop() {
    const scrollDown = document.querySelector('.scroll-down');
    if (scrollDown) {
        scrollDown.addEventListener('click', () => {
            window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
        });
    }
}
window.addEventListener('load', initScrollToTop);

// ========== LAZY LOADING ==========
function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}
document.addEventListener('DOMContentLoaded', initLazyLoading);

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// ========== HERO STATS SCROLL ==========
function initHeroStatsScroll() {
    const hero = document.querySelector('.hero');
    const heroStats = document.querySelector('.hero-stats');
    if (!hero || !heroStats) return;
    function checkScroll() {
        if (window.scrollY > 80) document.body.classList.add('scrolled-past-hero');
        else document.body.classList.remove('scrolled-past-hero');
    }
    window.addEventListener('scroll', checkScroll, { passive: true });
    checkScroll();
}

// ========== WHATSAPP FLOATING BUTTON ==========
function addWhatsAppButton() {
    if (document.querySelector('.whatsapp-float')) return;
    const whatsappLink = document.createElement('a');
    whatsappLink.href = 'https://wa.me/905445500980';
    whatsappLink.className = 'whatsapp-float';
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    whatsappLink.setAttribute('aria-label', 'WhatsApp ile iletişime geç');
    whatsappLink.innerHTML = '<i class="fab fa-whatsapp"></i>';
    document.body.appendChild(whatsappLink);
}

// ========== COOKIE CONSENT (KVKK) ==========
function initCookieConsent() {
    if (localStorage.getItem('alatron_cookie_consent')) return;

    const banner = document.createElement('div');
    banner.className = 'cookie-consent';
    banner.innerHTML = `
        <div class="cookie-content">
            <div class="cookie-text">
                Bu web sitesi, size en iyi deneyimi sunmak için çerezler kullanmaktadır. 
                KVKK kapsamında kişisel verilerinizin işlenmesi hakkında detaylı bilgi için 
                <a href="#" id="kvkkLink">Aydınlatma Metni</a>'ni inceleyebilirsiniz.
            </div>
            <div class="cookie-buttons">
                <button class="cookie-btn cookie-btn-reject" id="cookieReject">Reddet</button>
                <button class="cookie-btn cookie-btn-accept" id="cookieAccept">Kabul Et</button>
            </div>
        </div>
    `;
    document.body.appendChild(banner);
    setTimeout(() => banner.classList.add('show'), 100);

    document.getElementById('cookieAccept').addEventListener('click', () => {
        localStorage.setItem('alatron_cookie_consent', 'accepted');
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 400);
    });

    document.getElementById('cookieReject').addEventListener('click', () => {
        localStorage.setItem('alatron_cookie_consent', 'rejected');
        banner.classList.remove('show');
        setTimeout(() => banner.remove(), 400);
    });

   document.getElementById('kvkkLink').addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = '/kvkk.html';
});
}
// ========== KVKK MODAL (Açılır Pencere) ==========
function showKVKKModal() {
    let modal = document.getElementById('kvkkModal');
    if (!modal) {
        const modalHTML = `
            <div id="kvkkModal" class="kvkk-modal">
                <div class="kvkk-modal-content">
                    <span class="kvkk-close">&times;</span>
                    <h2>KVKK Aydınlatma Metni</h2>
                    <p><strong>Veri Sorumlusu:</strong> ALATRON Ltd. Şti.</p>
                    <p><strong>Adres:</strong> Lojman 1. Sok. No:6/A, Alacahan Köyü, Kangal, Sivas</p>
                    <p><strong>E-posta:</strong> info@alatron.com.tr</p>
                    <p><strong>Telefon:</strong> +90 (544) 550 0980</p>
                    <h3>Kişisel Verilerinizin İşlenme Amacı</h3>
                    <p>İletişim formu aracılığıyla paylaştığınız ad, soyad, e-posta, telefon gibi kişisel verileriniz, taleplerinizi almak, değerlendirmek ve size geri dönüş sağlamak amacıyla işlenmektedir.</p>
                    <h3>Kişisel Verilerin Aktarılması</h3>
                    <p>Verileriniz, yasal yükümlülüklerin yerine getirilmesi veya hizmet sağlayıcılarımızla sınırlı olarak üçüncü taraflara aktarılabilir.</p>
                    <h3>Haklarınız</h3>
                    <p>KVKK madde 11 uyarınca; verilerinizin işlenip işlenmediğini öğrenme, eksik veya yanlış işlenmişse düzeltilmesini isteme, silinmesini isteme gibi haklara sahipsiniz. Bu haklarınız için bize ulaşabilirsiniz.</p>
                    <p><em>Son güncelleme: 01.01.2024</em></p>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('kvkkModal');
        modal.querySelector('.kvkk-close').onclick = () => modal.style.display = 'none';
        window.onclick = (event) => { if (event.target === modal) modal.style.display = 'none'; };
    }
    modal.style.display = 'block';
}

console.log('ALATRON Web Sitesi Hazır!');