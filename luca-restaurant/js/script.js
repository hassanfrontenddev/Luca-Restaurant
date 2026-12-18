/* ==========================================================================
   LUCA — Italian Kitchen · script.js
   Vanilla JavaScript, no dependencies.

   01. Menu data              06. Order drawer
   02. Helpers                07. Gallery lightbox
   03. Image fallback         08. Form validation
   04. Header & navigation    09. Scroll reveal & back to top
   05. Menu: render/filter    10. Initialisation
   ========================================================================== */

(function () {
  'use strict';

  /* 01. Menu data --------------------------------------------------------- */
  // Prices are fictional demonstration prices in Moroccan dirham (MAD).
  const CATEGORY_LABELS = {
    'starters': 'Starters',
    'pizza': 'Pizza',
    'pasta': 'Pasta',
    'main-courses': 'Main Courses',
    'desserts': 'Desserts',
    'drinks': 'Drinks'
  };

  const MENU_ITEMS = [
    { id: 'bruschetta', name: 'Bruschetta', category: 'starters', price: 45, image: 'dish-bruschetta.jpg', alt: 'Toasted bruschetta topped with tomato, olives and basil on a wooden board', description: 'Grilled country bread, marinated tomatoes, basil and extra virgin olive oil.' },
    { id: 'caesar-salad', name: 'Caesar Salad', category: 'starters', price: 55, image: 'dish-caesar-salad.jpg', alt: 'Caesar salad with romaine lettuce, croutons and creamy dressing', description: 'Crisp romaine, shaved parmesan, garlic croutons and house Caesar dressing.' },
    { id: 'garlic-bread', name: 'Garlic Bread', category: 'starters', price: 30, image: 'dish-garlic-bread.jpg', alt: 'Golden garlic bread slices with melted cheese and herbs', description: 'Oven-baked with garlic butter, parsley and a blanket of melted mozzarella.' },
    { id: 'margherita-pizza', name: 'Margherita Pizza', category: 'pizza', price: 75, bestseller: true, image: 'dish-margherita-pizza.jpg', alt: 'Margherita pizza with tomato sauce, mozzarella and fresh basil', description: 'San Marzano tomato, fior di latte and fresh basil on 48-hour dough.' },
    { id: 'pepperoni-pizza', name: 'Pepperoni Pizza', category: 'pizza', price: 90, image: 'dish-pepperoni-pizza.jpg', alt: 'Pepperoni pizza covered with beef pepperoni slices', description: 'Tomato, mozzarella and generous slices of spiced beef pepperoni.' },
    { id: 'four-cheese-pizza', name: 'Four Cheese Pizza', category: 'pizza', price: 95, image: 'dish-four-cheese-pizza.jpg', alt: 'Cheese pizza with a golden bubbling crust, cut into slices', description: 'Mozzarella, gorgonzola, parmesan and ricotta with a drizzle of honey.' },
    { id: 'chicken-alfredo', name: 'Chicken Alfredo', category: 'pasta', price: 85, image: 'dish-chicken-alfredo.jpg', alt: 'Creamy Alfredo pasta served in a ceramic bowl', description: 'Fettuccine in parmesan cream with grilled chicken and cracked pepper.' },
    { id: 'spaghetti-bolognese', name: 'Spaghetti Bolognese', category: 'pasta', price: 90, bestseller: true, image: 'dish-spaghetti-bolognese.jpg', alt: 'Spaghetti Bolognese topped with parmesan and a basil leaf', description: 'Slow-simmered beef ragù, tomato, parmesan and fresh basil.' },
    { id: 'creamy-mushroom-pasta', name: 'Creamy Mushroom Pasta', category: 'pasta', price: 80, image: 'dish-creamy-mushroom-pasta.jpg', alt: 'Pappardelle with mushrooms and sage on a white plate', description: 'Hand-cut pappardelle, wild mushrooms, sage and a light cream sauce.' },
    { id: 'grilled-salmon', name: 'Grilled Salmon', category: 'main-courses', price: 130, image: 'dish-grilled-salmon.jpg', alt: 'Grilled salmon fillet on greens with a wedge of lime', description: 'Seared salmon fillet, sautéed greens and lemon butter.' },
    { id: 'ribeye-steak', name: 'Ribeye Steak', category: 'main-courses', price: 165, bestseller: true, image: 'dish-ribeye-steak.jpg', alt: 'Sliced grilled ribeye steak on a wooden board', description: 'Chargrilled ribeye, rosemary, sea salt and roasted garlic jus.' },
    { id: 'chocolate-lava-cake', name: 'Chocolate Lava Cake', category: 'desserts', price: 50, bestseller: true, image: 'dish-chocolate-lava-cake.jpg', alt: 'Warm chocolate cake topped with vanilla ice cream and chocolate sauce', description: 'Warm dark chocolate cake with a molten centre and vanilla gelato.' },
    { id: 'tiramisu', name: 'Tiramisù', category: 'desserts', price: 45, image: 'dish-tiramisu.jpg', alt: 'Slice of tiramisu dusted with cocoa on a plate', description: 'Espresso-soaked savoiardi, mascarpone cream and bitter cocoa.' },
    { id: 'fresh-lemonade', name: 'Fresh Lemonade', category: 'drinks', price: 25, image: 'dish-lemonade.jpg', alt: 'Tall glass of lemonade with lemon slices and mint', description: 'Pressed lemons, mint and a touch of cane sugar over ice.' },
    { id: 'orange-spritz', name: 'Orange Spritz', category: 'drinks', price: 35, image: 'dish-orange-spritz.jpg', alt: 'Sparkling orange spritz being poured into a stemmed glass', description: 'Alcohol-free bitter orange, sparkling water and a fresh orange slice.' },
    { id: 'italian-espresso', name: 'Italian Espresso', category: 'drinks', price: 20, image: 'dish-espresso.jpg', alt: 'Cup of espresso seen from above on a dark stone surface', description: 'A short, intense shot from our house blend of arabica beans.' }
  ];

  const IMAGE_PATH = 'assets/images/';
  const FALLBACK_IMAGE = IMAGE_PATH + 'fallback.svg';
  const ORDER_STORAGE_KEY = 'luca-order';
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_PATTERN = /^\+?[\d\s().-]{8,20}$/;
  const MAX_GUESTS = 12;

  /* 02. Helpers ----------------------------------------------------------- */
  const select = (selector, scope = document) => scope.querySelector(selector);
  const selectAll = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /** Creates an element with optional class name and text content. */
  function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  /** Returns today's date as YYYY-MM-DD in the visitor's local time zone. */
  function getLocalDateString(date = new Date()) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  let toastTimer;
  function showToast(message) {
    const toast = select('#toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  /** Keeps Tab focus inside an open dialog-like container. */
  function trapFocus(container, event) {
    if (event.key !== 'Tab') return;
    const focusable = selectAll('a[href], button:not([disabled]), input, textarea', container)
      .filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* 03. Image fallback ---------------------------------------------------- */
  /** Swaps a broken photo for the local placeholder graphic (once). */
  function applyImageFallback(image) {
    if (image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = 'true';
    image.classList.add('is-fallback');
    image.src = FALLBACK_IMAGE;
  }

  function initImageFallbacks() {
    // "error" does not bubble, so listen during the capture phase.
    document.addEventListener('error', (event) => {
      if (event.target instanceof HTMLImageElement) applyImageFallback(event.target);
    }, true);
    // Catch images that already failed before this script ran.
    selectAll('img').forEach((image) => {
      if (image.complete && image.naturalWidth === 0 && image.getAttribute('src')) applyImageFallback(image);
    });
  }

  /* 04. Header & navigation ----------------------------------------------- */
  function initHeader() {
    const header = select('#site-header');
    const nav = select('#site-nav');
    const toggle = select('#nav-toggle');

    const updateHeaderState = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    updateHeaderState();
    window.addEventListener('scroll', updateHeaderState, { passive: true });

    function setMobileMenu(open) {
      nav.classList.toggle('is-open', open);
      header.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      document.body.classList.toggle('is-locked', open);
    }

    toggle.addEventListener('click', () => setMobileMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => {
      if (event.target.closest('.nav-link')) setMobileMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMobileMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1024 && nav.classList.contains('is-open')) setMobileMenu(false);
    });

    // Highlight the nav link of the section currently in view.
    const links = selectAll('.nav-link');
    const sections = links.map((link) => select(link.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((link) => {
            const isCurrent = link.getAttribute('href') === `#${entry.target.id}`;
            link.classList.toggle('is-active', isCurrent);
            if (isCurrent) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach((section) => observer.observe(section));
    }
  }

  /* 05. Menu: render, filter, search -------------------------------------- */
  const menuState = { category: 'all', query: '' };

  function createDishCard(item, index) {
    const listItem = createElement('li');
    const card = createElement('article', 'dish-card');
    card.style.animationDelay = `${Math.min(index, 8) * 40}ms`;

    const media = createElement('div', 'dish-media');
    const image = createElement('img');
    image.src = IMAGE_PATH + item.image;
    image.alt = item.alt;
    image.loading = 'lazy';
    image.width = 900;
    image.height = 675;
    media.appendChild(image);
    if (item.bestseller) media.appendChild(createElement('span', 'dish-badge', 'Bestseller'));

    const body = createElement('div', 'dish-body');
    body.appendChild(createElement('span', 'dish-category', CATEGORY_LABELS[item.category]));
    const head = createElement('div', 'dish-head');
    head.appendChild(createElement('h3', 'dish-name', item.name));
    const price = createElement('p', 'dish-price', `${item.price} `);
    price.appendChild(createElement('small', '', 'MAD'));
    head.appendChild(price);
    body.appendChild(head);
    body.appendChild(createElement('p', 'dish-desc', item.description));

    const addButton = createElement('button', 'dish-add', 'Add to Order');
    addButton.type = 'button';
    addButton.dataset.addId = item.id;
    addButton.setAttribute('aria-label', `Add ${item.name} to order`);
    body.appendChild(addButton);

    card.append(media, body);
    listItem.appendChild(card);
    return listItem;
  }

  function getFilteredMenuItems() {
    const query = menuState.query.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const matchesCategory = menuState.category === 'all' || item.category === menuState.category;
      const searchable = `${item.name} ${item.description} ${CATEGORY_LABELS[item.category]}`.toLowerCase();
      return matchesCategory && (!query || searchable.includes(query));
    });
  }

  function renderMenu() {
    const grid = select('#menu-grid');
    const items = getFilteredMenuItems();
    grid.replaceChildren(...items.map(createDishCard));
    select('#menu-empty').hidden = items.length > 0;

    const categoryText = menuState.category === 'all' ? 'all categories' : CATEGORY_LABELS[menuState.category];
    const queryText = menuState.query.trim() ? ` matching “${menuState.query.trim()}”` : '';
    select('#menu-status').textContent =
      `Showing ${items.length} ${items.length === 1 ? 'dish' : 'dishes'} in ${categoryText}${queryText}.`;
  }

  function setMenuCategory(category) {
    menuState.category = category;
    selectAll('.filter-btn').forEach((button) => {
      const isActive = button.dataset.filter === category;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    renderMenu();
  }

  function resetMenu() {
    menuState.query = '';
    select('#menu-search').value = '';
    setMenuCategory('all');
  }

  function initMenu() {
    renderMenu();

    select('#menu-filters').addEventListener('click', (event) => {
      const button = event.target.closest('.filter-btn');
      if (button) setMenuCategory(button.dataset.filter);
    });

    select('#menu-search').addEventListener('input', (event) => {
      menuState.query = event.target.value;
      renderMenu();
    });

    select('#menu-reset').addEventListener('click', resetMenu);

    select('#menu-grid').addEventListener('click', (event) => {
      const button = event.target.closest('[data-add-id]');
      if (!button) return;
      addToOrder(button.dataset.addId);
      button.textContent = 'Added ✓';
      button.classList.add('is-added');
      setTimeout(() => {
        button.textContent = 'Add to Order';
        button.classList.remove('is-added');
      }, 1200);
    });

    // Category cards and footer menu links pre-select a filter.
    selectAll('[data-category-link]').forEach((link) => {
      link.addEventListener('click', () => {
        menuState.query = '';
        select('#menu-search').value = '';
        setMenuCategory(link.dataset.categoryLink);
      });
    });
  }

  /* 06. Order drawer ------------------------------------------------------ */
  // The order is a { dishId: quantity } object saved in localStorage (demo only).
  let order = {};
  let lastFocusedBeforeDrawer = null;

  function loadOrder() {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDER_STORAGE_KEY)) || {};
      order = {};
      Object.keys(saved).forEach((id) => {
        const quantity = Number(saved[id]);
        if (MENU_ITEMS.some((item) => item.id === id) && Number.isInteger(quantity) && quantity > 0) order[id] = quantity;
      });
    } catch (error) {
      order = {};
    }
  }

  function saveOrder() {
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch (error) {
      /* Storage unavailable (e.g. private mode): the order simply lasts for this visit. */
    }
  }

  function getOrderCount() {
    return Object.values(order).reduce((sum, quantity) => sum + quantity, 0);
  }

  function getOrderTotal() {
    return Object.keys(order).reduce((sum, id) => {
      const item = MENU_ITEMS.find((menuItem) => menuItem.id === id);
      return sum + item.price * order[id];
    }, 0);
  }

  function createOrderRow(item, quantity) {
    const row = createElement('li', 'order-item');
    const image = createElement('img');
    image.src = IMAGE_PATH + item.image;
    image.alt = '';
    image.width = 64;
    image.height = 64;

    const details = createElement('div');
    details.appendChild(createElement('p', 'order-item-name', item.name));
    details.appendChild(createElement('p', 'order-item-price', `${item.price} MAD each`));
    const quantityControl = createElement('div', 'qty');
    const decrease = createElement('button', '', '−');
    decrease.type = 'button';
    decrease.dataset.quantityChange = '-1';
    decrease.dataset.id = item.id;
    decrease.setAttribute('aria-label', `Remove one ${item.name}`);
    const increase = createElement('button', '', '+');
    increase.type = 'button';
    increase.dataset.quantityChange = '1';
    increase.dataset.id = item.id;
    increase.setAttribute('aria-label', `Add one more ${item.name}`);
    quantityControl.append(decrease, createElement('span', '', String(quantity)), increase);
    details.appendChild(quantityControl);

    row.append(image, details, createElement('p', 'order-item-total', `${item.price * quantity} MAD`));
    return row;
  }

  function renderOrder() {
    const count = getOrderCount();
    const rows = Object.keys(order).map((id) => createOrderRow(MENU_ITEMS.find((item) => item.id === id), order[id]));
    select('#order-list').replaceChildren(...rows);
    select('#order-empty').hidden = count > 0;
    select('#order-clear').disabled = count === 0;
    select('#order-total').textContent = `${getOrderTotal()} MAD`;
    select('#order-count').textContent = String(count);
    select('#order-count-text').textContent = `${count} ${count === 1 ? 'item' : 'items'} in your order`;
  }

  function changeOrderQuantity(id, change) {
    const next = (order[id] || 0) + change;
    if (next <= 0) delete order[id]; else order[id] = next;
    saveOrder();
    renderOrder();
  }

  function addToOrder(id) {
    const item = MENU_ITEMS.find((menuItem) => menuItem.id === id);
    if (!item) return;
    changeOrderQuantity(id, 1);
    const badge = select('#order-count');
    badge.classList.remove('is-bumped');
    void badge.offsetWidth; // restart the animation
    badge.classList.add('is-bumped');
    showToast(`${item.name} added to your order`);
  }

  function setOrderDrawer(open) {
    const drawer = select('#order-drawer');
    const backdrop = select('#drawer-backdrop');
    const toggle = select('#order-toggle');
    if (open) {
      lastFocusedBeforeDrawer = document.activeElement;
      backdrop.hidden = false;
      requestAnimationFrame(() => backdrop.classList.add('is-visible'));
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      select('#order-close').focus();
    } else {
      backdrop.classList.remove('is-visible');
      setTimeout(() => { if (!drawer.classList.contains('is-open')) backdrop.hidden = true; }, 350);
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (lastFocusedBeforeDrawer) lastFocusedBeforeDrawer.focus();
    }
    toggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('is-locked', open);
  }

  function initOrder() {
    loadOrder();
    renderOrder();

    const drawer = select('#order-drawer');
    select('#order-toggle').addEventListener('click', () => setOrderDrawer(true));
    select('#order-close').addEventListener('click', () => setOrderDrawer(false));
    select('#drawer-backdrop').addEventListener('click', () => setOrderDrawer(false));
    select('#order-reserve').addEventListener('click', () => {
      lastFocusedBeforeDrawer = null;
      setOrderDrawer(false);
    });
    select('#order-clear').addEventListener('click', () => {
      order = {};
      saveOrder();
      renderOrder();
      showToast('Your order was cleared');
    });
    select('#order-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-quantity-change]');
      if (button) changeOrderQuantity(button.dataset.id, Number(button.dataset.quantityChange));
    });
    drawer.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setOrderDrawer(false);
      trapFocus(drawer, event);
    });
  }

  /* 07. Gallery lightbox -------------------------------------------------- */
  function initLightbox() {
    const lightbox = select('#lightbox');
    const lightboxImage = select('#lightbox-image');
    const items = selectAll('.gallery-item');
    let currentIndex = 0;
    let lastFocusedBeforeLightbox = null;

    function showPhoto(index) {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      delete lightboxImage.dataset.fallbackApplied;
      lightboxImage.classList.remove('is-fallback');
      lightboxImage.src = item.dataset.full;
      lightboxImage.alt = select('img', item).alt;
      select('#lightbox-caption').textContent = item.dataset.caption;
      select('#lightbox-counter').textContent = `${currentIndex + 1} / ${items.length}`;
    }

    function openLightbox(index) {
      lastFocusedBeforeLightbox = document.activeElement;
      showPhoto(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      select('#lightbox-close').focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocusedBeforeLightbox) lastFocusedBeforeLightbox.focus();
    }

    items.forEach((item, index) => item.addEventListener('click', () => openLightbox(index)));
    select('#lightbox-close').addEventListener('click', closeLightbox);
    select('#lightbox-prev').addEventListener('click', () => showPhoto(currentIndex - 1));
    select('#lightbox-next').addEventListener('click', () => showPhoto(currentIndex + 1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox(); // click on the dark backdrop
    });
    lightbox.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowLeft') showPhoto(currentIndex - 1);
      if (event.key === 'ArrowRight') showPhoto(currentIndex + 1);
      trapFocus(lightbox, event);
    });
  }

  /* 08. Form validation --------------------------------------------------- */
  /** Each validator returns an error message, or an empty string when valid. */
  const validators = {
    name(value) {
      if (!value) return 'Please enter your full name.';
      if (value.length < 2) return 'Your name must be at least 2 characters.';
      return '';
    },
    email(value) {
      if (!value) return 'Please enter your email address.';
      if (!EMAIL_PATTERN.test(value)) return 'Please enter a valid email, e.g. name@example.com.';
      return '';
    },
    phone(value) {
      if (!value) return 'Please enter your phone number.';
      if (!PHONE_PATTERN.test(value) || value.replace(/\D/g, '').length < 8) return 'Please enter a valid phone number (at least 8 digits).';
      return '';
    },
    guests(value) {
      if (!value) return 'Please enter the number of guests.';
      const guests = Number(value);
      if (!Number.isInteger(guests) || guests < 1) return 'Guests must be a whole number of at least 1.';
      if (guests > MAX_GUESTS) return `Online reservations are limited to ${MAX_GUESTS} guests.`;
      return '';
    },
    date(value) {
      if (!value) return 'Please choose a reservation date.';
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Please enter a valid date.';
      if (value < getLocalDateString()) return 'The reservation date cannot be in the past.';
      return '';
    },
    time(value, form) {
      if (!value) return 'Please choose a reservation time.';
      if (value < '12:00' || value > '22:30') return 'Please choose a time between 12:00 and 22:30.';
      const dateValue = form.elements.date.value;
      if (dateValue === getLocalDateString()) {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        if (value <= currentTime) return 'That time has already passed today.';
      }
      return '';
    },
    message(value) {
      if (!value) return 'Please write a message.';
      if (value.length < 10) return 'Your message must be at least 10 characters.';
      return '';
    }
  };

  function setFieldError(input, message) {
    const errorElement = document.getElementById(`${input.id}-error`);
    if (errorElement) errorElement.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  function validateField(input, form) {
    const validate = validators[input.name];
    if (!validate) return true;
    const message = validate(input.value.trim(), form);
    setFieldError(input, message);
    return !message;
  }

  /**
   * Wires up validation for a form.
   * @param {HTMLFormElement} form
   * @param {HTMLElement} feedback  live region for the success message
   * @param {(data: Object) => {title: string, text: string}} buildSuccessMessage
   */
  function initValidatedForm(form, feedback, buildSuccessMessage) {
    const inputs = selectAll('input, textarea', form).filter((input) => validators[input.name]);

    inputs.forEach((input) => {
      input.addEventListener('blur', () => validateField(input, form));
      input.addEventListener('input', () => {
        if (input.hasAttribute('aria-invalid')) validateField(input, form);
        feedback.hidden = true;
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const invalidInputs = inputs.filter((input) => !validateField(input, form));
      if (invalidInputs.length) {
        feedback.hidden = true;
        invalidInputs[0].focus();
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      const message = buildSuccessMessage(data);
      feedback.replaceChildren(createElement('strong', '', message.title), document.createTextNode(message.text));
      feedback.hidden = false;
      form.reset();
      inputs.forEach((input) => setFieldError(input, ''));
      feedback.focus();
    });
  }

  function formatReservationDate(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function initForms() {
    const reservationForm = select('#reservation-form');
    const dateInput = select('#res-date');
    dateInput.min = getLocalDateString(); // the date picker cannot go into the past

    initValidatedForm(reservationForm, select('#reservation-feedback'), (data) => ({
      title: `Grazie, ${data.name.trim()} — your details are valid.`,
      text: `Request summary: table for ${Number(data.guests)} on ${formatReservationDate(data.date)} at ${data.time}. ` +
        'This is a front-end demonstration, so nothing was sent and no table has been booked or confirmed. ' +
        'A real reservation would require a backend or a reservation service.'
    }));

    initValidatedForm(select('#contact-form'), select('#contact-feedback'), (data) => ({
      title: `Thank you, ${data.name.trim()}.`,
      text: 'Your message passed validation. This is a demo form, so it was not sent to anyone — a real contact form needs a backend or email service.'
    }));

    // Newsletter: single-field validation with inline feedback.
    const newsletterForm = select('#newsletter-form');
    const newsletterInput = select('#newsletter-email');
    const newsletterFeedback = select('#newsletter-feedback');
    newsletterForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const error = validators.email(newsletterInput.value.trim());
      newsletterFeedback.classList.toggle('is-error', Boolean(error));
      if (error) {
        newsletterInput.setAttribute('aria-invalid', 'true');
        newsletterFeedback.textContent = error;
        newsletterInput.focus();
        return;
      }
      newsletterInput.removeAttribute('aria-invalid');
      newsletterFeedback.textContent = 'Valid email — demo only, you have not been subscribed to anything.';
      newsletterForm.reset();
    });
  }

  /* 09. Scroll reveal & back to top --------------------------------------- */
  function initScrollReveal() {
    const elements = selectAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    elements.forEach((element) => observer.observe(element));
  }

  function initBackToTop() {
    const button = select('#back-to-top');
    const updateVisibility = () => button.classList.toggle('is-visible', window.scrollY > 700);
    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* 10. Initialisation ---------------------------------------------------- */
  function init() {
    document.documentElement.classList.add('js');
    select('#current-year').textContent = String(new Date().getFullYear());
    initImageFallbacks();
    initHeader();
    initMenu();
    initOrder();
    initLightbox();
    initForms();
    initScrollReveal();
    initBackToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
