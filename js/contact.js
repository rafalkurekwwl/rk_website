// =========================================================================
// ===             GŁÓWNY SKRYPT DLA PODSTRONY KONTAKT             ===
// =========================================================================

if (window.gsap) {
    gsap.registerPlugin(ScrollToPlugin);
}

// --- UNIWERSALNA FUNKCJA DO AKTUALIZACJI WYSOKOŚCI ---
function updateActivePanelHeight() {
    const panelsContainer = document.querySelector('.contact-panels');
    const activeButton = document.querySelector('.contact-option-btn.active');
    
    if (!panelsContainer || !activeButton) return;

    const activePanel = document.getElementById(activeButton.dataset.target);

    if (activePanel) {
        gsap.to(panelsContainer, {
            height: activePanel.scrollHeight,
            duration: 0.5,
            ease: "power2.inOut",
            onComplete: () => {
                if (window.ScrollTrigger) {
                    ScrollTrigger.refresh();
                }
            }
        });
    }
}


/**
 * Inicjalizuje interaktywny przełącznik formularzy kontaktowych.
 */
function initContactFormSwitcher() {
    const optionsContainer = document.querySelector('.contact-options');
    if (!optionsContainer) return;

    const scrollTarget = document.querySelector('.one_half_fluid h4');
    const buttons = optionsContainer.querySelectorAll('.contact-option-btn');
    const panelsContainer = document.querySelector('.contact-panels');
    const panels = Array.from(document.querySelectorAll('.contact-panel'));
    const promptMessage = document.querySelector('.contact-prompt');

    if (!panelsContainer || panels.length === 0 || !scrollTarget) return;

    /* Wyłącz interaktywność wszystkich paneli na starcie */
    panels.forEach(p => { p.style.pointerEvents = 'none'; });

    let activePanel = null;
    let isAnimating = false;
    let firstClick = true;

    buttons.forEach(button => {
        button.addEventListener('click', () => {
            if (isAnimating) return;
            if (firstClick && promptMessage) {
                promptMessage.classList.add('is-hidden');
                firstClick = false;
            }

            const targetPanelId = button.dataset.target;
            const targetPanel = document.getElementById(targetPanelId);

            if (targetPanel === activePanel) return;
            
            isAnimating = true;
            buttons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const expandNewPanel = () => {
                const tl = gsap.timeline({
                    onComplete: () => {
                        // Usunęliśmy set 'auto', zostawiamy tylko odświeżenie i flagę
                        ScrollTrigger.refresh();
                        isAnimating = false;
                    }
                });

                if (targetPanel) {
                    // --- OSTATECZNA POPRAWKA ---
                    // Mierzymy wysokość PRZED animacją
                    const targetHeight = targetPanel.scrollHeight;

                    // Używamy fromTo dla PEŁNEJ kontroli.
                    tl.fromTo(panelsContainer,
                        { height: panelsContainer.offsetHeight }, // Startuj od obecnej wysokości (0)
                        { height: targetHeight, duration: 1.0, ease: "power2.inOut" } // Animuj do DOKŁADNEJ zmierzonej wartości
                    );
                    
                    tl.to(targetPanel, { maxHeight: targetHeight, duration: 0.8, ease: "power2.inOut" }, "<");
                    tl.to(targetPanel, { opacity: 1, duration: 0.5, ease: "power2.out" }, "-=0.5");
                    tl.call(() => {
                        targetPanel.style.pointerEvents = 'auto';
                        targetPanel.style.overflow = 'visible';
                        panelsContainer.style.height = 'auto';
                        if (window.ScrollTrigger) ScrollTrigger.refresh();
                    });
                }
                activePanel = targetPanel;
            };
            
            const startScrollAndExpand = () => {
                if (window.lenis) {
                    const gridMargin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grid-margin'));
                    window.lenis.scrollTo(scrollTarget, {
                        offset: -gridMargin,
                        duration: 1.5,
                        ease: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                    });
                }
                expandNewPanel();
            };
            
            const collapseOldPanel = gsap.timeline({ onComplete: startScrollAndExpand });

            if (activePanel) {
                activePanel.style.pointerEvents = 'none';
                activePanel.style.overflow = 'hidden';
                collapseOldPanel.to(activePanel, { opacity: 0, duration: 0.3, ease: "power2.in" });
                collapseOldPanel.to(panelsContainer, { height: 0, duration: 0.8, ease: "power2.in" }, ">-0.1");
                collapseOldPanel.to(activePanel, { maxHeight: 0, paddingTop: 0, paddingBottom: 0, duration: 0.8, ease: "power2.in" }, "<");
            } else {
                startScrollAndExpand();
            }
        });
    });
}

/**
 * Inicjalizuje uniwersalny, interaktywny selektor opcji z inteligentnym zamykaniem.
 */
function initInteractiveSelector(selectorId, allowMultiple) {
    const wrapper = document.getElementById(selectorId);
    if (!wrapper) return;

    const trigger = wrapper.querySelector('.selector-label-area');
    const buttons = wrapper.querySelectorAll('.selector-btn');
    const hiddenInput = wrapper.querySelector('input[type="hidden"]');
    
    let isOpen = false;
    let selectedValues = [];

    trigger.addEventListener('click', () => {
        const isSelected = wrapper.classList.contains('is-selected');
        
        if (isSelected) {
            isOpen = true; // Jeśli coś wybrano, kliknięcie w etykietę zawsze otwiera
        } else {
            isOpen = !isOpen; // Jeśli puste, działa jak przełącznik
        }
        
        wrapper.classList.toggle('is-open', isOpen);
        setTimeout(updateActivePanelHeight, 50);
    });

    buttons.forEach(button => {
        button.addEventListener('click', (event) => {
            event.stopPropagation();
            const value = button.dataset.value;

            if (allowMultiple) {
                button.classList.toggle('active');
                if (selectedValues.includes(value)) {
                    selectedValues = selectedValues.filter(v => v !== value);
                } else {
                    selectedValues.push(value);
                }
            } else { // Logika dla jednego wyboru
                if (button.classList.contains('active')) {
                    button.classList.remove('active');
                    selectedValues = [];
                } else {
                    buttons.forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');
                    selectedValues = [value];
                }
            }
            
            hiddenInput.value = selectedValues.join(', ');
            wrapper.classList.toggle('is-selected', selectedValues.length > 0);
        });
    });

    document.addEventListener('click', (event) => {
        const isSelected = wrapper.classList.contains('is-selected');
        
        // Zamykaj po kliknięciu na zewnątrz TYLKO wtedy, gdy nic nie jest wybrane
        if (isOpen && !wrapper.contains(event.target) && !isSelected) {
            isOpen = false;
            wrapper.classList.remove('is-open');
            setTimeout(updateActivePanelHeight, 50);
        }
    });
}


/**
 * Inicjalizuje wysyłkę formularza "Nowy Projekt" z walidacją.
 */
function initProjektAjaxForm() {
    const form = document.getElementById('form-projekt');
    if (!form) return;

    // --- NOWA FUNKCJA POMOCNICZA DO OBSŁUGI DYMKÓW ---
    const showTooltip = (fieldWrapper, message) => {
        // Ukryj wszystkie inne dymki
        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));

        const tooltip = fieldWrapper.querySelector('.validation-tooltip');
        if (tooltip) {
            tooltip.innerHTML = `<span class="icon">!</span> ${message}`;
            tooltip.classList.add('is-visible');
            // Dymek zniknie po 4 sekundach
            setTimeout(() => tooltip.classList.remove('is-visible'), 4000);
        }
    };
    
    // Pola do walidacji
    const imieInput = document.getElementById('projekt-imie');
    const emailInput = document.getElementById('projekt-email');
    const uslugiInput = document.getElementById('projekt-uslugi');
    const budzetInput = document.getElementById('projekt-budzet-hidden');
    const wiadomoscInput = document.getElementById('projekt-wiadomosc');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        // --- NOWA LOGIKA WALIDACJI ---
        if (imieInput.value.trim() === '') {
            showTooltip(imieInput.closest('.form-group'), 'Wpisz imię lub nazwę firmy.');
            return;
        }
        if (emailInput.value.trim() === '' || !/^\S+@\S+\.\S+$/.test(emailInput.value)) {
            showTooltip(emailInput.closest('.form-group'), 'Podaj poprawny e-mail.');
            return;
        }
        if (uslugiInput.value.trim() === '') {
            showTooltip(uslugiInput.closest('.form-interactive-selector'), 'Wybierz rodzaj projektu.');
            return;
        }
        if (budzetInput.value.trim() === '') {
            showTooltip(budzetInput.closest('.form-interactive-selector'), 'Określ szacowany budżet.');
            return;
        }
        if (wiadomoscInput.value.trim() === '') {
            showTooltip(wiadomoscInput.closest('.form-group'), 'Opowiedz więcej o projekcie.');
            return;
        }
        
        // Ukryj wszystkie dymki przed wysłaniem
        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));
        
      
        if (typeof grecaptcha !== 'undefined') {
            grecaptcha.ready(function() {
            grecaptcha.execute('6Lfy1ssrAAAAAETjyQuFUu0Jh5oMg7Zj_Idd4IA4', { action: 'submit_projekt' }).then(function(token) {
            const formData = new FormData(form);
            formData.append('recaptcha_response', token);
            sendFormData(form, formData);
        });
        });
        } else {
            console.warn('Google reCAPTCHA została zablokowana. Wysyłanie formularza bez tokenu.');
            const formData = new FormData(form);
            formData.append('recaptcha_response', 'adblock_blocked'); 
            sendFormData(form, formData);
        }
    });
}

function initWspolpracaAjaxForm() {
    const form = document.getElementById('form-wspolpraca');
    if (!form) return;

    // --- NOWA LOGIKA WALIDACJI ---
    const showTooltip = (fieldWrapper, message) => {
        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));
        const tooltip = fieldWrapper.querySelector('.validation-tooltip');
        if (tooltip) {
            tooltip.innerHTML = `<span class="icon">!</span> ${message}`;
            tooltip.classList.add('is-visible');
            setTimeout(() => tooltip.classList.remove('is-visible'), 4000);
        }
    };
    
    const imieInput = document.getElementById('wspolpraca-imie');
    const emailInput = document.getElementById('wspolpraca-email');
    const charakterInput = document.getElementById('wspolpraca-charakter-hidden');
    const wiadomoscInput = document.getElementById('wspolpraca-wiadomosc');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        // Walidacja
        if (imieInput.value.trim() === '') {
            showTooltip(imieInput.closest('.form-group'), 'Wpisz imię lub nazwę firmy.');
            return;
        }
        if (emailInput.value.trim() === '' || !/^\S+@\S+\.\S+$/.test(emailInput.value)) {
            showTooltip(emailInput.closest('.form-group'), 'Podaj poprawny e-mail.');
            return;
        }
        if (charakterInput.value.trim() === '') {
            showTooltip(charakterInput.closest('.form-interactive-selector'), 'Wybierz charakter współpracy.');
            return;
        }
        if (wiadomoscInput.value.trim() === '') {
            showTooltip(wiadomoscInput.closest('.form-group'), 'Opisz krótko swoją propozycję.');
            return;
        }

        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));
        
        if (typeof grecaptcha !== 'undefined') {
            grecaptcha.ready(function() {
            grecaptcha.execute('6Lfy1ssrAAAAAETjyQuFUu0Jh5oMg7Zj_Idd4IA4', { action: 'submit_projekt' }).then(function(token) {
            const formData = new FormData(form);
            formData.append('recaptcha_response', token);
            sendFormData(form, formData);
        });
        });
        } else {
            console.warn('Google reCAPTCHA została zablokowana. Wysyłanie formularza bez tokenu.');
            const formData = new FormData(form);
            formData.append('recaptcha_response', 'adblock_blocked'); 
            sendFormData(form, formData);
        }
    });
}

/**
 * Inicjalizuje wysyłkę formularza "Ogólne Zapytanie".
 */
function initOgolneAjaxForm() {
    const form = document.getElementById('form-ogolne');
    if (!form) return;

    const showTooltip = (fieldWrapper, message) => {
        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));
        const tooltip = fieldWrapper.querySelector('.validation-tooltip');
        if (tooltip) {
            tooltip.innerHTML = `<span class="icon">!</span> ${message}`;
            tooltip.classList.add('is-visible');
            setTimeout(() => tooltip.classList.remove('is-visible'), 4000);
        }
    };
    
    const imieInput = document.getElementById('ogolne-imie');
    const emailInput = document.getElementById('ogolne-email');
    const wiadomoscInput = document.getElementById('ogolne-wiadomosc');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        if (imieInput.value.trim() === '') {
            showTooltip(imieInput.closest('.form-group'), 'Proszę, przedstaw się.');
            return;
        }
        if (emailInput.value.trim() === '' || !/^\S+@\S+\.\S+$/.test(emailInput.value)) {
            showTooltip(emailInput.closest('.form-group'), 'Podaj poprawny e-mail.');
            return;
        }
        if (wiadomoscInput.value.trim() === '') {
            showTooltip(wiadomoscInput.closest('.form-group'), 'Napisz, w czym mogę pomóc.');
            return;
        }

        form.querySelectorAll('.validation-tooltip.is-visible').forEach(tt => tt.classList.remove('is-visible'));
        
        if (typeof grecaptcha !== 'undefined') {
            grecaptcha.ready(function() {
            grecaptcha.execute('6Lfy1ssrAAAAAETjyQuFUu0Jh5oMg7Zj_Idd4IA4', { action: 'submit_projekt' }).then(function(token) {
            const formData = new FormData(form);
            formData.append('recaptcha_response', token);
            sendFormData(form, formData);
        });
        });
        } else {
            console.warn('Google reCAPTCHA została zablokowana. Wysyłanie formularza bez tokenu.');
            const formData = new FormData(form);
            formData.append('recaptcha_response', 'adblock_blocked'); 
            sendFormData(form, formData);
        }
    });
}

/**
 * Funkcja pomocnicza do wysyłania danych z formularza.
 */
function sendFormData(form, formData) {
    const submitButton = form.querySelector('button[type="submit"]');
    const buttonTextSpan = submitButton
        ? (submitButton.querySelector('.btn-text span') || submitButton.querySelector('.modern-cta-text'))
        : null;
    const originalText = buttonTextSpan ? buttonTextSpan.textContent : '';

    if (buttonTextSpan) buttonTextSpan.textContent = 'Wysyłanie...';
    if (submitButton)   submitButton.disabled = true;

    fetch(form.action, {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        /* Pokaż komunikat jeśli jest kontener wiadomości */
        const messageContainer = form.querySelector('.form-messages');
        if (messageContainer) {
            messageContainer.textContent = data.message;
            messageContainer.className   = 'form-messages ' + data.status;
        } else if (data.status === 'success') {
            /* Brak kontenera — pokaż alert lub zastąp formularz */
            alert(data.message);
        }

        if (data.status === 'success') {
            form.reset();
            form.querySelectorAll('.selector-btn.active').forEach(btn => btn.classList.remove('active'));
            form.querySelectorAll('.form-interactive-selector.is-selected, .form-interactive-selector.is-open')
                .forEach(sel => sel.classList.remove('is-selected', 'is-open'));
        }
    })
    .catch(() => {
        const messageContainer = form.querySelector('.form-messages');
        const msg = 'Wystąpił błąd sieci. Spróbuj ponownie.';
        if (messageContainer) {
            messageContainer.textContent = msg;
            messageContainer.className   = 'form-messages error';
        } else {
            alert(msg);
        }
    })
    .finally(() => {
        if (buttonTextSpan) buttonTextSpan.textContent = originalText;
        if (submitButton)   submitButton.disabled = false;
    });
}


/**
 * Inicjalizuje auto-rosnące pola textarea.
 */
function initAutoGrowTextarea() {
    const textareas = document.querySelectorAll('textarea[style*="resize: none;"]');

    textareas.forEach(textarea => {
        const updateHeight = () => {
            textarea.style.height = '1px'; 
            textarea.style.height = textarea.scrollHeight + 'px';
            updateActivePanelHeight();
        };

        textarea.addEventListener('input', updateHeight);

        const form = textarea.closest('form');
        if (form) {
            form.addEventListener('reset', () => {
                setTimeout(updateHeight, 10);
            });
        }
        updateHeight();
    });
}


// --- GŁÓWNY PUNKT WEJŚCIOWY SKRYPTU ---
document.addEventListener("DOMContentLoaded", () => {
    const checkReady = setInterval(() => {
        if (window.gsap && (window.lenis || document.body.scrollHeight <= window.innerHeight)) {
            clearInterval(checkReady);
            
            initContactFormSwitcher();
            initInteractiveSelector("service-selector", true);
            initInteractiveSelector("budget-selector", false);
            initInteractiveSelector("wspolpraca-charakter", false); // <<< DODAJ WYWOŁANIE DLA NOWEGO SELEKTORA
            initWspolpracaAjaxForm();
            initProjektAjaxForm();
            initOgolneAjaxForm(); 
            initAutoGrowTextarea();
        }
    }, 100);
});