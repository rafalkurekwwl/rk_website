function initMenuImageHover() {
  const menuImage = document.querySelector('.menu-media-wrapper img');
  const menuImageHover = document.querySelector('.menu-image-hover');
  const menuLinks = document.querySelectorAll('.menu-col-main nav a');

  if (!menuImage || !menuLinks.length) return;

  menuLinks.forEach(link => {
    link.addEventListener('mouseenter', () => {
      const hoverImg = link.dataset.menuImage;
      if (hoverImg && menuImageHover) {
        menuImageHover.src = hoverImg;
        menuImageHover.style.opacity = '1';
      }
    });

    link.addEventListener('mouseleave', () => {
      if (menuImageHover) {
        menuImageHover.style.opacity = '0';
      }
    });
  });
}

function initHoverImages() {
  const hoverTriggers = gsap.utils.toArray('.has-hover-image');
  if (!hoverTriggers.length) return;

  const hoverContainer = document.createElement('div');
  hoverContainer.className = 'hover-reveal';
  hoverContainer.innerHTML = `<div class="hover-reveal__inner"><div class="hover-reveal__img"></div></div>`;
  document.body.appendChild(hoverContainer);

  const revealInner = hoverContainer.querySelector('.hover-reveal__inner');
  const revealImg = hoverContainer.querySelector('.hover-reveal__img');

  gsap.set(hoverContainer, { top: "-100%", left: "-100%" });

  window.addEventListener('mousemove', (e) => {
    gsap.to(hoverContainer, { top: e.clientY - (hoverContainer.clientHeight / 2), left: e.clientX - (hoverContainer.clientWidth / 2), duration: 0.5, ease: "power3.out" });
  });

  hoverTriggers.forEach(trigger => {
    let revealTimeline;
    trigger.addEventListener('mouseenter', () => {
      gsap.set(revealImg, { backgroundImage: `url(${trigger.dataset.img})` });
      if (revealTimeline) revealTimeline.kill();
      gsap.set(hoverContainer, { opacity: 1 });
      revealTimeline = gsap.timeline()
        .fromTo(revealInner, { xPercent: -100, autoAlpha: 1 }, { xPercent: 0, duration: 0.3, ease: "power2.out" })
        .fromTo(revealImg, { xPercent: 100 }, { xPercent: 0, duration: 0.3, ease: "power2.out" }, "<");
    });
    trigger.addEventListener('mouseleave', () => {
      if (revealTimeline) revealTimeline.kill();
      revealTimeline = gsap.timeline({ onComplete: () => gsap.set(hoverContainer, { opacity: 0 }) })
        .to(revealInner, { xPercent: 100, duration: 0.3, ease: "power2.in" })
        .to(revealImg, { xPercent: -100, duration: 0.3, ease: "power2.in" }, "<");
    });
  });
}

function initLogoSvgMask() {
  const maskHole = document.getElementById('mask-hole');
  const zoomContainer = document.querySelector('.zoom-pin-container');
  if (!maskHole || !zoomContainer) return;
  gsap.ticker.add(() => {
    const rect = zoomContainer.getBoundingClientRect();
    gsap.set(maskHole, { attr: { x: rect.left, y: rect.top, width: rect.width, height: rect.height } });
  });
}

function initLinkTransitions() {
  const transitionLinks = document.querySelectorAll('.js-transition-link');
  const curtain = document.querySelector('.link-transition-curtain');
  if (!transitionLinks.length || !curtain) return;

  const curtainColumns = curtain.querySelectorAll('.link-curtain-column');
  const columnDelays = [0.2, 0.15, 0.13, 0.12, 0.2, 0.26];

  transitionLinks.forEach(link => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const destinationUrl = link.href;
      const destinationBg = link.dataset.bg || '#FFFFFF';
      gsap.set(curtainColumns, { backgroundColor: destinationBg });

      if (window.lenis) window.lenis.stop();

      const tl = gsap.timeline({ onComplete: () => { window.location.href = destinationUrl; } });
      tl.to('.page-wrapper', { y: "70vh", opacity: 0.7, duration: 1, ease: "power2.in" });
      curtainColumns.forEach((column, index) => {
        tl.to(column, { scaleY: 1, duration: 0.6, ease: "power2.in", delay: columnDelays[index] }, 0);
      });
    });
  });
}

function initInfoBoxRevealAnimation() {
  const infoBox = document.querySelector('.js-reveal-box');
  if (infoBox) gsap.to(infoBox, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", delay: 0.4 });
}
