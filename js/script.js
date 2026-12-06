(() => {
  const mobile = window.matchMedia('(max-width: 820px)');

  /* Menu mobile */
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });

  /* Visionneuse */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox.querySelector('img');
  let lastFocus = null;
  const openLightbox = (photo) => {
    lastFocus = document.activeElement;
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt;
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightbox.querySelector('.lightbox-close').focus();
  };
  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  lightbox.addEventListener('click', (e) => { if (e.target !== lightboxImg) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!lightbox.hidden) closeLightbox(); else setMenu(false);
  });

  /* Carrousel des tirages : 4 photos par page sur ordinateur, 2 sur mobile */
  const photos = [
    { src: 'assets/tirage-banc.jpg', alt: 'Personne assise sur un banc au milieu de la végétation, de nuit' },
    { src: 'assets/tirage-telephone.jpg', alt: 'Main décrochant un téléphone ancien' },
    { src: 'assets/tirage-foret.jpg', alt: 'Silhouette éclairée sur un chemin en forêt, en noir et blanc' },
    { src: 'assets/tirage-balcon.jpg', alt: 'Deux personnes sur un balcon ensoleillé' },
    { src: 'assets/DSCF4912-2.jpg', alt: 'Toutou qui saute' },
    { src: 'assets/DSCF4915-5.jpg', alt: 'Photo paysage' },
    { src: 'assets/DSCF7205-2.jpg', alt: 'Silhouette debout au milieu d\'un champ, en noir et blanc' },
    { src: 'assets/sans titre 7 11.jpg', alt: 'Collier doré photographié en gros plan' }
  ];
  const track = document.querySelector('.carousel-track');
  const dots = document.querySelector('.carousel-dots');
  const viewport = document.querySelector('.carousel-viewport');
  let page = 0;
  let pageCount = 0;
  let swiped = false;

  const go = (n) => {
    page = (n + pageCount) % pageCount;
    track.style.transform = `translateX(${-100 * page}%)`;
    [...track.children].forEach((el, i) => { el.inert = i !== page; });
    [...dots.children].forEach((el, i) => el.setAttribute('aria-current', String(i === page)));
  };

  const build = () => {
    const perPage = mobile.matches ? 2 : 4;
    pageCount = Math.ceil(photos.length / perPage);
    track.replaceChildren();
    dots.replaceChildren();
    for (let p = 0; p < pageCount; p++) {
      const group = document.createElement('div');
      group.className = 'carousel-page';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', `Page ${p + 1} sur ${pageCount}`);
      photos.slice(p * perPage, (p + 1) * perPage).forEach((photo) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'tile';
        const frame = document.createElement('span');
        frame.className = 'tile-photo';
        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.alt;
        img.loading = 'lazy';
        frame.appendChild(img);
        const caption = document.createElement('span');
        caption.className = 'tile-caption';
        caption.textContent = 'Cliquez pour voir plus';
        tile.append(frame, caption);
        tile.addEventListener('click', () => { if (!swiped) openLightbox(photo); });
        group.appendChild(tile);
      });
      track.appendChild(group);

      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Afficher la page ${p + 1}`);
      dot.addEventListener('click', () => go(p));
      dots.appendChild(dot);
    }
    go(Math.min(page, pageCount - 1));
  };

  document.querySelector('.carousel-arrow--prev').addEventListener('click', () => go(page - 1));
  document.querySelector('.carousel-arrow--next').addEventListener('click', () => go(page + 1));

  let startX = null;
  viewport.addEventListener('pointerdown', (e) => { startX = e.clientX; swiped = false; });
  viewport.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) {
      swiped = true;
      go(page + (dx < 0 ? 1 : -1));
      setTimeout(() => { swiped = false; }, 0);
    }
  });
  viewport.addEventListener('pointercancel', () => { startX = null; });

  mobile.addEventListener('change', () => { setMenu(false); build(); });
  build();

  /* Formulaire : rien n'est envoyé tant qu'aucun service d'envoi n'est branché */
  const form = document.querySelector('.contact-form');
  const status = form.querySelector('.form-status');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      status.textContent = 'Merci de renseigner votre nom, un email valide et votre message.';
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    status.textContent = 'Formulaire de démonstration : l\'envoi des messages n\'est pas encore activé.';
  });
})();
