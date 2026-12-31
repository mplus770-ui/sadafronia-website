(() => {
  "use strict";

  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const money = new Intl.NumberFormat("he-IL", {
    style: "currency",
    currency: "ILS",
    maximumFractionDigits: 0,
  });

  const header = document.querySelector("[data-header]");
  const progress = document.querySelector(".page-progress span");
  const updateScroll = () => {
    const current = window.scrollY;
    const maximum = document.documentElement.scrollHeight - window.innerHeight;
    header?.classList.toggle("is-scrolled", current > 28);
    if (progress) progress.style.transform = `scaleX(${maximum > 0 ? current / maximum : 0})`;
  };
  updateScroll();
  let scheduled=false;window.addEventListener("scroll",()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;updateScroll();});},{passive:true});

  const menuButton = document.querySelector("[data-menu-button]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");
  const setMenu = (open) => {
    menuButton?.setAttribute("aria-expanded", String(open));
    mobileMenu?.setAttribute("aria-hidden", String(!open));
    mobileMenu?.classList.toggle("is-open", open);
    body.classList.toggle("menu-open", open);
  };
  menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
  mobileMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
      setCart(false);
    }
  });

  const reserveWines = [
    {
      id: "reserve-red",
      name: "SADAFRONIA Reserve Red",
      kicker: "RESERVE · RED",
      price: 119,
      image: "assets/images/generated/reserve-red.webp",
      note: "סדרת האשכול · אדום Reserve",
      description: "יין אדום מובחר מסדרת Reserve, בעל עומק, מבנה וסיומת ארוכה. סמל האשכול האדום הוא סימן ההיכר של הסדרה.",
    },
    {
      id: "reserve-white",
      name: "SADAFRONIA Reserve White",
      kicker: "RESERVE · WHITE",
      price: 119,
      image: "assets/images/generated/reserve-white.webp",
      note: "סדרת האשכול · לבן Reserve",
      description: "יין לבן מובחר מסדרת Reserve, רענן ומדויק, עם עומק ומרקם אלגנטי. סמל האשכול הזהוב־ירוק מייחד את היין הלבן בסדרה.",
    },
    {
      id: "reserve-rose",
      name: "SADAFRONIA Reserve Rosé",
      kicker: "RESERVE · ROSÉ",
      price: 99,
      image: "assets/images/generated/reserve-rose.webp",
      note: "סדרת האשכול · רוזה Reserve",
      description: "רוזה Reserve יבש ומעודן, בעל צבע סלמון אלגנטי, פרי אדום רענן וסיומת נקייה. סמל האשכול הוורוד משלים את זהות הסדרה.",
    },
  ];
  document.querySelectorAll(".product-marquee-group").forEach((group, groupIndex) => {
    reserveWines.forEach((wine) => {
      if(group.querySelector(`[data-id="${wine.id}"]`))return;
      const card = document.createElement("article");
      card.className = "product-card";
      card.dataset.productCard = "";
      if (groupIndex === 0) card.id = wine.id;
      card.innerHTML = `
        <button type="button" class="product-image" data-product-open data-id="${wine.id}" data-name="${wine.name}" data-kicker="${wine.kicker}" data-price="${wine.price}" data-image="${wine.image}" data-note="${wine.note}" data-description="${wine.description}" data-quote="false" aria-label="פרטים על ${wine.name}">
          <img src="${wine.image}" alt="${wine.name}" loading="lazy" /><span class="product-view">לצפייה בפרטים</span>
        </button>
        <div class="product-copy"><small>${wine.kicker}</small><h3>${wine.name}</h3><span>${wine.note}</span><p>${wine.description}</p><div><strong>${money.format(wine.price)}</strong><button type="button" data-product-open data-id="${wine.id}" data-name="${wine.name}" data-kicker="${wine.kicker}" data-price="${wine.price}" data-image="${wine.image}" data-note="${wine.note}" data-description="${wine.description}" data-quote="false">פרטים ובקשת הזמנה</button></div></div>`;
      group.append(card);
    });
  });

  const counters = [...document.querySelectorAll("[data-count]")];
  if (counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = Number(entry.target.dataset.count || 0);
          const started = performance.now();
          const duration = reduceMotion ? 1 : 1100;
          const tick = (now) => {
            const ratio = Math.min((now - started) / duration, 1);
            entry.target.textContent = String(Math.round(target * (1 - (1 - ratio) ** 3)));
            if (ratio < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          countObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((counter) => countObserver.observe(counter));
  }

  document.querySelectorAll("[data-carousel]").forEach((carousel) => {
    const track = carousel.querySelector(".carousel-track");
    const move = (direction) => {
      if (!track) return;
      track.scrollBy({ left: direction * track.clientWidth * 0.78, behavior: reduceMotion ? "auto" : "smooth" });
    };
    carousel.querySelector("[data-carousel-next]")?.addEventListener("click", () => move(-1));
    carousel.querySelector("[data-carousel-prev]")?.addEventListener("click", () => move(1));
  });

  const search = document.querySelector("[data-search]");
  const searchable = [...document.querySelectorAll("[data-searchable]")];
  const noResults = document.querySelector("[data-no-results]");
  search?.addEventListener("input", (event) => {
    const term = event.target.value.trim().toLowerCase();
    let visible = 0;
    searchable.forEach((card) => {
      const matches = !term || card.dataset.searchable.toLowerCase().includes(term);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    if (noResults) noResults.hidden = visible !== 0;
  });

  const toast = document.querySelector("[data-toast]");
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3400);
  };

  const productModal = document.querySelector("[data-product-modal]");
  const productModalImage = document.querySelector("[data-product-modal-image]");
  const productModalName = document.querySelector("[data-product-modal-name]");
  const productModalKicker = document.querySelector("[data-product-modal-kicker]");
  const productModalNote = document.querySelector("[data-product-modal-note]");
  const productModalDescription = document.querySelector("[data-product-modal-description]");
  const productModalPrice = document.querySelector("[data-product-modal-price]");
  const productModalCart = document.querySelector("[data-product-modal-cart]");
  const productModalQuote = document.querySelector("[data-product-modal-quote]");
  const openProduct = (button) => {
    if (!productModal) return;
    const quoteOnly = button.dataset.quote === "true";
    if (productModalImage) {
      productModalImage.src = button.dataset.image || "";
      productModalImage.alt = button.dataset.name || "";
    }
    if (productModalName) productModalName.textContent = button.dataset.name || "";
    if (productModalKicker) productModalKicker.textContent = button.dataset.kicker || "";
    if (productModalNote) productModalNote.textContent = button.dataset.note || "";
    if (productModalDescription) productModalDescription.textContent = button.dataset.description || "";
    if (productModalPrice) productModalPrice.textContent = quoteOnly ? "הצעת מחיר מותאמת" : money.format(Number(button.dataset.price || 0));
    if (productModalCart) {
      productModalCart.hidden = quoteOnly;
      productModalCart.dataset.id = button.dataset.id || "";
      productModalCart.dataset.name = button.dataset.name || "";
      productModalCart.dataset.price = button.dataset.price || "0";
      productModalCart.dataset.image = button.dataset.image || "";
    }
    if (productModalQuote) {
      productModalQuote.hidden = !quoteOnly;
      productModalQuote.href = `contact.html?topic=quote&service=${encodeURIComponent(button.dataset.name || "")}`;
    }
    productModal.classList.add("is-open");
    productModal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
  };
  const closeProduct = () => {
    productModal?.classList.remove("is-open");
    productModal?.setAttribute("aria-hidden", "true");
    body.classList.remove("modal-open");
  };
  document.addEventListener("click", (event) => { const button = event.target.closest("[data-product-open]"); if (button) openProduct(button); });
  document.querySelector("[data-product-close]")?.addEventListener("click", closeProduct);

  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImage = document.querySelector("[data-lightbox-target]");
  const lightboxCaption = document.querySelector("[data-lightbox-caption]");
  const closeLightbox = () => {
    lightbox?.classList.remove("is-open");
    lightbox?.setAttribute("aria-hidden", "true");
    body.classList.remove("modal-open");
  };
  const galleryGrid = document.querySelector(".gallery-grid");
  if (galleryGrid) {
    galleryGrid.querySelector("[data-lightbox-image='assets/images/uploads/reserve-reference.webp']")?.remove();

    [
      {
        image: "assets/images/uploads/wine-house-hospitality.webp",
        title: "אירוח מוקפד בבית היין",
        alt: "אירוח בבית היין",
        label: "אירוח בבית היין",
      },
      {
        image: "assets/images/new/branded-cellar.webp",
        title: "מרתף היין של SADAFRONIA",
        alt: "מרתף יין ממותג",
        label: "המרתף שלנו",
      },
      {
        image: "assets/images/uploads/waldorf-astoria.webp",
        title: "אירוח יין באווירה אלגנטית",
        alt: "אירוח יין אלגנטי",
        label: "יין ואירוח",
      },
    ].forEach(({ image, title, alt, label }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.lightboxImage = image;
      button.dataset.lightboxTitle = title;
      button.innerHTML = `<img src="${image}" alt="${alt}" loading="lazy" decoding="async" /><span>${label}</span>`;
      galleryGrid.append(button);
    });
  }

  document.querySelectorAll("[data-lightbox-image]").forEach((button) => {
    button.addEventListener("click", () => {
      if (lightboxImage) {
        lightboxImage.src = button.dataset.lightboxImage || "";
        lightboxImage.alt = button.dataset.lightboxTitle || "";
      }
      if (lightboxCaption) {
        lightboxCaption.replaceChildren();
        const title = document.createElement("strong");
        title.textContent = button.dataset.lightboxTitle || "";
        lightboxCaption.append(title);
        if (button.dataset.lightboxCopy) {
          const copy = document.createElement("p");
          copy.textContent = button.dataset.lightboxCopy;
          lightboxCaption.append(copy);
        }
      }
      lightbox?.classList.toggle("has-copy", Boolean(button.dataset.lightboxCopy));
      lightbox?.classList.add("is-open");
      lightbox?.setAttribute("aria-hidden", "false");
      body.classList.add("modal-open");
    });
  });
  document.querySelector("[data-lightbox-close]")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  const mailbox = "sadafronia@gmail.com";
  const formEndpoint = "https://formsubmit.co/ajax/" + mailbox;
  const fieldLabels = {name:"שם",phone:"טלפון",email:"דוא״ל",topic:"נושא",message:"הודעה",notes:"הערות להזמנה",order:"פרטי הזמנה",request_type:"סוג בקשה",marketing_consent:"הסכמה לעדכונים"};
  const submitByEmail = async (form, subject, successMessage) => {
    const submitButton = form.querySelector('[type="submit"]');
    const originalLabel = submitButton?.innerHTML;
    const status = form.querySelector(".form-status");
    const formData = new FormData(form);
    const mailBody = Array.from(formData.entries())
      .filter(([key,value]) => Object.hasOwn(fieldLabels,key) && typeof value === "string")
      .map(([key,value]) => fieldLabels[key] + ": " + value).join("\n");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.setAttribute("aria-busy", "true");
    }
    if(status)status.textContent="שולחים...";
    try {
      formData.set("_subject", subject);
      formData.set("_template", "table");
      formData.set("_captcha", "false");
      formData.set("source_page", document.title);
      for (const [key,value] of Object.entries(window.sadafroniaAttribution||{}))formData.set(key,value);
      const response = await fetch(formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Form service returned ${response.status}`);
      const receipt=await response.json();
      if(receipt.success!==true && receipt.success!=="true")throw new Error("Delivery not confirmed");
      if(status)status.textContent=successMessage;
      window.dispatchEvent(new CustomEvent('sadafronia:activity',{detail:{event:'request_sent',form:form.matches('[data-newsletter]')?'newsletter':form.matches('[data-checkout-form]')?'order':'contact'}}));
      form.reset();
      showToast(successMessage);
    } catch (error) {
      if(status){
        status.textContent="לא התקבל אישור שליחה. הפרטים נשמרו בטופס. ";
        const link=document.createElement("a");
        link.href="mailto:"+mailbox+"?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(mailBody);
        link.textContent="פתיחת מייל עם פרטי הטופס";
        link.style.textDecoration="underline";
        status.append(link);
      }
      showToast("לא התקבל אישור שליחה. ניתן לשלוח ישירות במייל.");
    } finally {
      clearTimeout(timer);
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        if (originalLabel) submitButton.innerHTML = originalLabel;
      }
    }
  };

  document.querySelectorAll("[data-newsletter]").forEach((form) => {
    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput) emailInput.name = "email";
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitByEmail(form, "הצטרפות חדשה לניוזלטר SADAFRONIA", "תודה — בקשת ההצטרפות נשלחה.");
    });
  });

  const cartDrawer = document.querySelector("[data-cart-drawer]");
  const cartItems = document.querySelector("[data-cart-items]");
  const cartTotal = document.querySelector("[data-cart-total]");
  const cartCount = document.querySelector("[data-cart-count]");
  const checkoutItems = document.querySelector("[data-checkout-items]");
  const checkoutTotal = document.querySelector("[data-checkout-total]");
  const loadCart = () => {
    try {
      return JSON.parse(localStorage.getItem("sadafronia-cart") || "[]");
    } catch {
      return [];
    }
  };
  let cart = loadCart();

  productModalCart?.addEventListener("click", () => {
    const existing = cart.find((item) => item.id === productModalCart.dataset.id);
    if (existing) existing.quantity += 1;
    else {
      cart.push({
        id: productModalCart.dataset.id,
        name: productModalCart.dataset.name,
        price: Number(productModalCart.dataset.price || 0),
        image: productModalCart.dataset.image,
        quantity: 1,
      });
    }
    saveCart();
    closeProduct();
    showToast(`${productModalCart.dataset.name} נוסף לסל.`);
    setCart(true);
  });

  function setCart(open) {
    cartDrawer?.classList.toggle("is-open", open);
    cartDrawer?.setAttribute("aria-hidden", String(!open));
    body.classList.toggle("cart-open", open);
  }

  const saveCart = () => {
    localStorage.setItem("sadafronia-cart", JSON.stringify(cart));
    renderCart();
  };

  const orderItem = (item, withRemove = false) => `<div class="cart-item">
    <img src="${item.image}" alt="" />
    <div><strong>${item.name}</strong><small>${item.quantity} × ${money.format(item.price)}</small></div>
    ${withRemove ? `<button type="button" data-remove-cart="${item.id}" aria-label="הסרת ${item.name}">×</button>` : `<b>${money.format(item.price * item.quantity)}</b>`}
  </div>`;

  const renderCart = () => {
    const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (cartCount) cartCount.textContent = String(quantity);
    if (cartItems) cartItems.innerHTML = cart.length ? cart.map((item) => orderItem(item, true)).join("") : "<p>הסל עדיין ריק.</p>";
    if (cartTotal) cartTotal.textContent = money.format(total);
    if (checkoutItems) checkoutItems.innerHTML = cart.length ? cart.map((item) => orderItem(item)).join("") : "<p>לא נוספו פריטים להזמנה.</p>";
    if (checkoutTotal) checkoutTotal.textContent = money.format(total);
    document.querySelectorAll("[data-remove-cart]").forEach((button) => {
      button.addEventListener("click", () => {
        cart = cart.filter((item) => item.id !== button.dataset.removeCart);
        saveCart();
      });
    });
  };

  document.querySelector("[data-cart-open]")?.addEventListener("click", () => setCart(true));
  document.querySelector("[data-cart-close]")?.addEventListener("click", () => setCart(false));
  document.querySelectorAll("[data-add-cart]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.id;
      const existing = cart.find((item) => item.id === id);
      if (existing) existing.quantity += 1;
      else {
        cart.push({
          id,
          name: button.dataset.name,
          price: Number(button.dataset.price || 0),
          image: button.dataset.image,
          quantity: 1,
        });
      }
      saveCart();
      showToast(`${button.dataset.name} נוסף לסל.`);
      setCart(true);
    });
  });
  renderCart();

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    const params = new URLSearchParams(location.search);
    const topic = params.get("topic");
    if (topic) {
      const select = contactForm.querySelector("select");
      const topicMap = {
        tasting: "סדנה או אירוע",
        winemaker: "סדנה או אירוע",
        corporate: "סדנה או אירוע",
        private: "סדנה או אירוע",
        advertising: "פרסום ב־YAYIN",
        yayin: "רכישת גיליון YAYIN",
        quote: "בקשת הזמנה והצעת מחיר",
      };
      if (select && topicMap[topic]) select.value = topicMap[topic];
    }
    const service=params.get("service");if(service){const message=contactForm.querySelector("[name=message]");if(message&&!message.value)message.value="מתעניין/ת ב: "+service.slice(0,160);}
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitByEmail(contactForm, "פנייה חדשה מאתר SADAFRONIA", "תודה — הפנייה נשלחה ונחזור אליכם בהקדם.");
    });
  }

  document.querySelector("[data-checkout-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!cart.length) {
      showToast("הסל ריק. הוסיפו מוצר לפני השלמת הזמנה.");
      return;
    }
    const form=event.currentTarget;
    let order=form.querySelector('[name="order"]');if(!order){order=document.createElement('input');order.type='hidden';order.name='order';form.append(order);}
    order.value=cart.map(item=>`${item.name} × ${item.quantity} · ${money.format(item.price*item.quantity)}`).join('\n');
    let type=form.querySelector('[name="request_type"]');if(!type){type=document.createElement('input');type.type='hidden';type.name='request_type';form.append(type);}type.value='בקשת הזמנה בלבד — בכפוף לזמינות ואישור אישי, ללא חיוב';
    submitByEmail(form,"בקשת הזמנה חדשה — SADAFRONIA","בקשת ההזמנה נשלחה. ניצור קשר לאישור הזמינות והפרטים.");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    closeProduct();
    closeLightbox();
  });

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
