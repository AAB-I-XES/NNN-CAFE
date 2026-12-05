"use client";

import {
  Component,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { menuSections, type MenuItem } from "../../menu/menu-data";
import CurvedLoop from "./CurvedLoop";
import RotatingText from "./RotatingText";

const ModelViewer = dynamic(() => import("./model-viewer"), { ssr: false });

class ModelErrorBoundary extends Component<
  { children: ReactNode; onError?: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("3D model viewer failed to load:", error);
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

type HtmlScreenProps = {
  markup: string;
  isHomePage?: boolean;
  showOrderDock?: boolean;
};

declare global {
  interface Window {
    addToCart?: (name: string, price: number) => void;
    addNoodleItem?: (price: number) => void;
  }
}

type CartItem = { name: string; price: number; quantity: number };
const CART_STORAGE_KEY = "nnn-restaurant-cart";
const formatRupees = (amount: number) => `₹${amount.toFixed(2)}`;
const iconFallbacks: Record<string, string> = {
  account_balance_wallet: "▣",
  arrow_back: "←",
  arrow_downward: "↓",
  arrow_forward: "→",
  check: "✓",
  credit_card: "▤",
  eco: "✿",
  expand_more: "⌄",
  favorite_border: "♡",
  local_fire_department: "♨",
  lock: "▣",
  menu: "≡",
  ramen_dining: "◉",
  shopping_bag: "▱",
  skillet: "◉",
  star: "★",
  two_wheeler: "↗",
};

function replaceIconLigatures(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".material-symbols-outlined").forEach((icon) => {
    const fallback = iconFallbacks[icon.textContent?.trim() ?? ""];
    if (!fallback) return;
    icon.textContent = fallback;
    icon.classList.add("symbol-fallback");
  });
}

function splitHeadingIntoLetters(heading: HTMLElement) {
  const text = heading.textContent?.trim() ?? "";
  heading.setAttribute("aria-label", text);

  const masks = Array.from(text, (character) => {
    const arc = document.createElement("span");
    arc.className = "hero-letter-arc";
    const mask = document.createElement("span");
    mask.className = "hero-letter-mask";
    mask.setAttribute("aria-hidden", "true");
    const letter = document.createElement("span");
    letter.className = "hero-letter";
    letter.textContent = character;
    mask.appendChild(letter);
    arc.appendChild(mask);
    return arc;
  });

  heading.replaceChildren(...masks);
  return masks
    .map((arc) => arc.querySelector(".hero-letter"))
    .filter((letter): letter is Element => letter !== null);
}

function readCart(): CartItem[] {
  const saved = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!saved) return [];

  try {
    const parsed: unknown = JSON.parse(saved);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          typeof item.name === "string" &&
          typeof item.price === "number" &&
          Number.isFinite(item.price) &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      )
    ) {
      return parsed;
    }
    throw new Error("Saved cart data has an invalid shape");
  } catch (error) {
    console.error("Could not read the saved cart.", error);
    window.localStorage.removeItem(CART_STORAGE_KEY);
    return [];
  }
}

function cartTotal(cart: CartItem[]) {
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

function updateCheckout(cart: CartItem[]) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>("section"));
  const orderSection = sections.find(
    (section) =>
      section.querySelector("h2")?.textContent?.trim() === "YOUR ORDER",
  );
  const orderBox = orderSection?.querySelector<HTMLElement>(":scope > div");

  if (orderBox) {
    orderBox.replaceChildren();
    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.className = "p-gutter-md text-light-on-surface-variant";
      empty.textContent = "Your cart is empty.";
      orderBox.appendChild(empty);
    } else {
      cart.forEach((item) => {
        const row = document.createElement("div");
        row.className =
          "p-gutter-md flex items-center justify-between gap-gutter-md border-b border-light-outline-variant";
        const itemName = document.createElement("span");
        itemName.className = "font-title text-title-md text-light-on-surface";
        itemName.textContent = `${item.name} · Qty: ${item.quantity}`;
        const price = document.createElement("span");
        price.className =
          "font-title text-title-md text-light-primary tabular-nums";
        price.textContent = formatRupees(item.price * item.quantity);
        row.append(itemName, price);
        orderBox.appendChild(row);
      });
    }
  }

  const totalsSection = sections.find((section) =>
    section.textContent?.includes("Delivery Fee"),
  );
  if (totalsSection) {
    totalsSection.replaceChildren();
    const amount = formatRupees(cartTotal(cart));
    const subtotal = document.createElement("div");
    subtotal.className = "flex items-center justify-between";
    subtotal.innerHTML =
      '<span class="font-body text-body-md text-light-on-surface-variant">Subtotal</span>';
    const subtotalAmount = document.createElement("span");
    subtotalAmount.className =
      "font-body text-body-md text-light-on-surface tabular-nums";
    subtotalAmount.textContent = amount;
    subtotal.appendChild(subtotalAmount);

    const total = document.createElement("div");
    total.className =
      "border-t border-light-outline-variant pt-gutter-sm mt-gutter-xs flex items-center justify-between";
    total.innerHTML =
      '<span class="font-title text-title-lg text-light-on-surface">Total</span>';
    const totalAmount = document.createElement("span");
    totalAmount.className =
      "font-title text-title-lg text-light-primary tabular-nums";
    totalAmount.textContent = amount;
    total.appendChild(totalAmount);
    totalsSection.append(subtotal, total);
  }

  if (window.location.pathname === "/checkout") {
    document
      .querySelector<HTMLAnchorElement>('[data-component-id="button-primary"]')
      ?.querySelector("span:last-child")?.replaceChildren(
        document.createTextNode(`Pay ${formatRupees(cartTotal(cart))}`),
      );
  }
}

function createItemRow(item: MenuItem) {
  const row = document.createElement("article");
  row.className =
    "flex items-center justify-between gap-gutter-md py-gutter-sm border-b border-light-outline-variant";
  const name = document.createElement("p");
  name.className = "font-title text-title-md text-light-on-surface";
  name.textContent = item.name;
  const actions = document.createElement("div");
  actions.className = "flex flex-wrap justify-end gap-gutter-xs";
  const prices =
    item.price !== undefined
      ? [{ label: "", amount: item.price }]
      : [
          { label: "Half", amount: item.halfPrice },
          { label: "Full", amount: item.fullPrice },
        ];

  prices.forEach(({ label, amount }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className =
      "px-gutter-sm py-gutter-xs rounded bg-light-primary text-light-on-primary text-label-sm";
    button.textContent = `${label ? `${label} ` : ""}${formatRupees(amount)} +`;
    button.addEventListener("click", () => {
      const displayName = label ? `${item.name} (${label})` : item.name;
      window.addToCart?.(displayName, amount);
    });
    actions.appendChild(button);
  });

  row.append(name, actions);
  return row;
}

function updateFeaturedItems(root: HTMLElement) {
  const featured = [
    { section: menuSections[3], item: menuSections[3].items[9] },
    { section: menuSections[4], item: menuSections[4].items[0] },
    { section: menuSections[7], item: menuSections[7].items[0] },
    { section: menuSections[8], item: menuSections[8].items[0] },
  ];

  root.querySelectorAll<HTMLElement>("#popular article").forEach((card, index) => {
    const selection = featured[index];
    if (!selection) return;
    const { section, item } = selection;
    const amount = item.price ?? item.fullPrice;
    if (amount === undefined) return;
    const image = card.querySelector<HTMLImageElement>("img");
    const title = card.querySelector<HTMLElement>("h3");
    const description = card.querySelector<HTMLElement>("p");
    const nutrition = card.querySelector<HTMLElement>("span.text-light-outline");
    const price = card.querySelector<HTMLElement>("footer .tabular-nums");
    const addButton = card.querySelector<HTMLButtonElement>("footer button");

    if (image) {
      image.src = section.image;
      image.alt = item.name;
    }
    card
      .querySelector<HTMLButtonElement>("[aria-label^='Favorite ']")
      ?.setAttribute("aria-label", `Favorite ${item.name}`);
    if (title) title.textContent = item.name;
    if (description) description.textContent = section.name;
    if (nutrition) nutrition.remove();
    if (price) price.textContent = formatRupees(amount);
    if (addButton) {
      addButton.removeAttribute("onclick");
      addButton.addEventListener("click", () =>
        window.addToCart?.(item.name, amount),
      );
    }
  });

  root.querySelectorAll<HTMLElement>("#popular span").forEach((heading) => {
    if (heading.textContent?.trim() === "POPULAR!") {
      heading.textContent = "FROM OUR MENU";
    }
  });
}

export function RestaurantScreen({
  markup,
  isHomePage = false,
  showOrderDock = false,
}: HtmlScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const introLoaderRef = useRef<HTMLDivElement>(null);
  const modelReadyRef = useRef(false);
  const [heroSection, setHeroSection] = useState<HTMLElement | null>(null);
  const [taglineElement, setTaglineElement] = useState<HTMLElement | null>(null);
  const [introVisible, setIntroVisible] = useState(isHomePage);
  const [modelReady, setModelReady] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [minimumLoadingElapsed, setMinimumLoadingElapsed] =
    useState(!isHomePage);
  const [loadingTimedOut, setLoadingTimedOut] = useState(false);

  const handleModelLoaded = useCallback(() => {
    modelReadyRef.current = true;
    setModelReady(true);
  }, []);
  const canRevealIntro =
    minimumLoadingElapsed && (modelReady || loadingTimedOut);

  useEffect(() => {
    gsap.registerPlugin(ScrollToPlugin);

    const categoryGroups: Array<{
      group: HTMLElement;
      menu: HTMLElement;
      buttons: HTMLButtonElement[];
    }> = [];

    screenRef.current
      ?.querySelectorAll<HTMLElement>('[data-component-id="accordion-group"]')
      .forEach((group) => {
        const existingMenu = group.nextElementSibling;
        if (
          existingMenu instanceof HTMLElement &&
          existingMenu.matches("[data-category-menu]")
        ) {
          categoryGroups.push({
            group,
            menu: existingMenu,
            buttons: Array.from(
              group.querySelectorAll<HTMLButtonElement>("[data-category-select]"),
            ),
          });
          return;
        }

        const buttons = menuSections.map((section) => {
          const button = document.createElement("button");
          button.type = "button";
          button.className =
            "w-full min-h-16 rounded-md bg-light-primary text-light-on-primary px-gutter-md py-gutter-sm flex items-center justify-between text-left";
          button.dataset.categorySelect = "true";
          button.setAttribute("aria-expanded", "false");
          const label = document.createElement("span");
          label.className = "font-headline text-title-md uppercase";
          label.textContent = section.name;
          const icon = document.createElement("span");
          icon.className = "material-symbols-outlined text-[20px]";
          icon.setAttribute("aria-hidden", "true");
          icon.textContent = "arrow_forward";
          button.append(label, icon);
          return button;
        });

        const menu = document.createElement("div");
        menu.dataset.categoryMenu = "true";
        menu.className =
          "mt-gutter-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden";
        group.replaceChildren(...buttons);
        group.insertAdjacentElement("afterend", menu);
        categoryGroups.push({ group, menu, buttons });
      });

    const renderMenu = (menu: HTMLElement, sectionIndex: number) => {
      const section = menuSections[sectionIndex];
      const image = document.createElement("img");
      image.src = section.image;
      image.alt = section.name;
      image.className = "w-full h-40 object-cover";
      const title = document.createElement("h2");
      title.className =
        "p-gutter-md font-headline text-headline-md uppercase text-light-primary";
      title.textContent = section.name;
      const items = document.createElement("div");
      items.className = "px-gutter-md pb-gutter-md";
      section.items.forEach((item) => items.appendChild(createItemRow(item)));
      menu.replaceChildren(image, title, items);
    };

    let cart = readCart();
    const updateCart = () => {
      const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
      const total = cartTotal(cart);
      setCartCount(itemCount);
      const countElement = document.getElementById("header-cart-count");
      const dockLabel = document.getElementById("dock-cart-label");
      const dockTotal = document.getElementById("dock-cart-total");
      const dockCount = document.getElementById("dock-cart-count");
      const dockItems = document.getElementById("dock-cart-items");

      if (countElement) countElement.textContent = String(itemCount);
      if (dockLabel) {
        dockLabel.textContent = `Checkout (${itemCount} ${itemCount === 1 ? "item" : "items"})`;
      }
      if (dockTotal) dockTotal.textContent = formatRupees(total);
      if (dockCount) {
        dockCount.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
      }
      if (dockItems) {
        dockItems.replaceChildren();
        if (cart.length === 0) {
          const empty = document.createElement("p");
          empty.textContent = "Your cart is empty.";
          dockItems.appendChild(empty);
        } else {
          cart.forEach((item) => {
            const row = document.createElement("div");
            row.className = "order-checkout-island__item";
            const name = document.createElement("span");
            name.textContent = `${item.name} × ${item.quantity}`;
            const price = document.createElement("span");
            price.textContent = formatRupees(item.price * item.quantity);
            row.append(name, price);
            dockItems.appendChild(row);
          });
        }
      }
      updateCheckout(cart);

      const confirmationPayment = Array.from(
        document.querySelectorAll<HTMLElement>("p"),
      ).find((element) => element.textContent?.startsWith("Paid "));
      if (confirmationPayment) {
        confirmationPayment.textContent = `Paid ${formatRupees(total)}`;
      }
      const preparingText = Array.from(
        document.querySelectorAll<HTMLElement>("p"),
      ).find((element) => element.textContent?.includes("Cheese Corn Dog"));
      if (preparingText) {
        preparingText.textContent = cart
          .map((item) => `${item.name} × ${item.quantity}`)
          .join(", ");
      }
    };

    window.addToCart = (name, price) => {
      const existing = cart.find((item) => item.name === name);
      if (existing) existing.quantity += 1;
      else cart.push({ name, price, quantity: 1 });
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
      updateCart();
    };

    window.addNoodleItem = (price) => {
      window.addToCart?.("Menu item", price);
    };

    if (isHomePage) {
      screenRef.current?.querySelector("header")?.remove();
      screenRef.current?.querySelector("#mobile-nav")?.remove();
    }

    categoryGroups.forEach(({ menu, buttons }) => {
      const firstButton = buttons[0];
      if (firstButton) {
        firstButton.setAttribute("aria-expanded", "true");
        firstButton.classList.add("ring-2", "ring-light-outline");
        renderMenu(menu, 0);
      }
    });
    if (screenRef.current) {
      replaceIconLigatures(screenRef.current);
      updateFeaturedItems(screenRef.current);
    }
    updateCart();

    const hero = screenRef.current?.querySelector<HTMLElement>(
      "main#top > section:first-child",
    );
    if (isHomePage && hero) {
      const heading = hero.querySelector<HTMLElement>("h1");
      if (heading) splitHeadingIntoLetters(heading);
      const tagline = hero.querySelector<HTMLElement>(".hero-tagline");
      if (tagline) {
        if (!tagline.dataset.rotatingReady) {
          tagline.replaceChildren();
          tagline.dataset.rotatingReady = "true";
        }
        setTaglineElement(tagline);
      }
      setHeroSection(hero);
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const categoryButton = target.closest<HTMLButtonElement>(
        "[data-category-select]",
      );
      if (categoryButton && screenRef.current?.contains(categoryButton)) {
        const categoryGroup = categoryGroups.find((group) =>
          group.group.contains(categoryButton),
        );
        const selectedIndex =
          categoryGroup?.buttons.indexOf(categoryButton) ?? -1;

        if (categoryGroup && selectedIndex >= 0) {
          event.preventDefault();
          renderMenu(categoryGroup.menu, selectedIndex);
          categoryGroup.buttons.forEach((button, index) => {
            const active = index === selectedIndex;
            button.setAttribute("aria-expanded", String(active));
            button.classList.toggle("ring-2", active);
            button.classList.toggle("ring-light-outline", active);
          });
        }
        return;
      }

      const islandToggle = target.closest<HTMLButtonElement>(
        "#dock-cart-toggle",
      );
      if (islandToggle && screenRef.current?.contains(islandToggle)) {
        const island = screenRef.current.querySelector<HTMLElement>(
          "#category-order-island",
        );
        if (island) {
          const collapsed = island.classList.toggle("is-collapsed");
          islandToggle.setAttribute("aria-expanded", String(!collapsed));
          islandToggle.setAttribute(
            "aria-label",
            collapsed ? "Expand checkout list" : "Minimize checkout list",
          );
          const icon = islandToggle.querySelector<HTMLElement>(
            "span",
          );
          if (icon) {
            icon.textContent = collapsed ? "↑" : "↓";
          }
          const items = island.querySelector<HTMLElement>(
            ".order-checkout-island__items",
          );
          const checkoutLink = island.querySelector<HTMLAnchorElement>(
            "#dock-cart-link",
          );
          items?.setAttribute("aria-hidden", String(collapsed));
          if (checkoutLink) {
            checkoutLink.setAttribute("aria-hidden", String(collapsed));
            checkoutLink.tabIndex = collapsed ? -1 : 0;
          }
        }
        return;
      }

      const link = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || !screenRef.current?.contains(link)) return;

      const destination = document.getElementById(link.hash.slice(1));
      if (!destination) return;

      event.preventDefault();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        destination.scrollIntoView();
        window.history.replaceState(null, "", link.hash);
        return;
      }

      gsap.to(window, {
        duration: 0.9,
        ease: "power2.inOut",
        scrollTo: { y: destination, offsetY: 16 },
        onComplete: () => window.history.replaceState(null, "", link.hash),
      });
    };

    screenRef.current?.addEventListener("click", handleClick);
    return () => {
      screenRef.current?.removeEventListener("click", handleClick);
      delete window.addToCart;
      delete window.addNoodleItem;
      gsap.killTweensOf(window);
    };
  }, [isHomePage]);

  useEffect(() => {
    if (!isHomePage) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroVisible(false);
      setMinimumLoadingElapsed(true);
      setLoadingTimedOut(true);
      return undefined;
    }

    const minimumTimer = window.setTimeout(
      () => setMinimumLoadingElapsed(true),
      1600,
    );
    const maximumTimer = window.setTimeout(() => {
      if (!modelReadyRef.current) setLoadingTimedOut(true);
    }, 3600);

    return () => {
      window.clearTimeout(minimumTimer);
      window.clearTimeout(maximumTimer);
    };
  }, [isHomePage]);

  useEffect(() => {
    const loader = introLoaderRef.current;
    if (!isHomePage || !introVisible || !loader) return undefined;

    const context = gsap.context(() => {
      gsap.to(".intro-loader__fill", {
        scaleX: 0.94,
        duration: 3.2,
        ease: "power1.inOut",
      });
    }, loader);

    return () => context.revert();
  }, [introVisible, isHomePage]);

  useEffect(() => {
    if (
      !isHomePage ||
      !introVisible ||
      !canRevealIntro
    ) {
      return undefined;
    }
    if (!heroSection) {
      console.error("Could not find the homepage hero for the intro animation.");
      setIntroVisible(false);
      return undefined;
    }

    const heading = heroSection.querySelector<HTMLElement>("h1");
    if (!heading) {
      console.error("Could not find the hero heading for the intro animation.");
      setIntroVisible(false);
      return undefined;
    }
    const letters = Array.from(
      heading.querySelectorAll<HTMLElement>(".hero-letter"),
    );
    if (!letters.length) {
      console.error("Could not find the hero letters for the intro animation.");
      setIntroVisible(false);
      return undefined;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIntroVisible(false);
      return undefined;
    }

    const loader = introLoaderRef.current;
    if (!loader) {
      console.error("Could not find the homepage loading screen.");
      setIntroVisible(false);
      return undefined;
    }
    const tagline = heroSection.querySelector<HTMLElement>(".hero-tagline");
    const menuLink = heroSection.querySelector<HTMLElement>(":scope > a");
    const modelWrap = heroSection.querySelector<HTMLElement>(".hero-model-wrap");

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        onComplete: () => setIntroVisible(false),
      });
      timeline
        .to(loader, {
          yPercent: -105,
          autoAlpha: 0,
          duration: 0.72,
          ease: "power4.inOut",
        })
        .addLabel("hero-reveal", "-=0.1")
        .fromTo(
          letters,
          { yPercent: 120, opacity: 0, rotateX: -45 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.78,
            stagger: 0.08,
            ease: "power4.out",
          },
          "hero-reveal",
        );

      if (modelWrap) {
        timeline.fromTo(
          modelWrap,
          { y: 160, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1.15, ease: "power4.out" },
          "hero-reveal+=0.1",
        );
      }

      if (tagline) {
        timeline.fromTo(
          tagline,
          { y: 22, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out" },
          "-=0.3",
        );
      }
      if (menuLink) {
        timeline.fromTo(
          menuLink,
          { y: 16, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45, ease: "power3.out" },
          "-=0.2",
        );
      }
    }, heroSection);

    return () => context.revert();
  }, [
    heroSection,
    introVisible,
    isHomePage,
    canRevealIntro,
  ]);

  return (
    <>
      <div
        ref={screenRef}
        className={[
          "restaurant-screen min-h-screen bg-light-surface text-light-on-surface font-body antialiased",
          isHomePage && "restaurant-screen--hero-islands",
          showOrderDock && "restaurant-screen--show-order-dock",
        ]
          .filter(Boolean)
          .join(" ")}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      {isHomePage && introVisible ? (
        <div
          ref={introLoaderRef}
          className="intro-loader"
          role="status"
          aria-label="Preparing the menu"
        >
          <div className="intro-loader__content">
            <svg
              className="intro-loader__art"
              viewBox="0 0 220 130"
              aria-hidden="true"
            >
              <path
                className="intro-loader__steam"
                d="M75 48c-7-10 7-14 0-23m28 23c7-10-7-14 0-23"
              />
              <path
                className="intro-loader__accent"
                d="M71 30c14-12 33-12 47-2"
              />
              <path
                className="intro-loader__pan"
                d="M31 57h104c-4 26-21 39-52 39S35 83 31 57Z"
              />
              <path
                className="intro-loader__handle"
                d="m132 61 57-15"
              />
            </svg>
            <p className="intro-loader__brand">NNN RESTAURANT</p>
            <p className="intro-loader__caption">Wok is warming up</p>
            <div className="intro-loader__track" aria-hidden="true">
              <span className="intro-loader__fill" />
            </div>
          </div>
        </div>
      ) : null}
      {heroSection
        ? createPortal(
            <>
              <nav className="hero-ui-islands" aria-label="Quick links">
                <a className="hero-island hero-island--brand" href="#top">
                  NNN RESTAURANT
                </a>
                <div className="hero-island-actions">
                  <a
                    className="hero-island hero-island--cart"
                    href="/checkout"
                    aria-label={`Cart, ${cartCount} items`}
                  >
                    <span
                      className="material-symbols-outlined"
                      aria-hidden="true"
                    >
                      shopping_bag
                    </span>
                    <span>{cartCount}</span>
                  </a>
                  <a className="hero-island hero-island--menu" href="/category">
                    Menu <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </nav>
              <div className="hero-curved-loop">
                <CurvedLoop
                  marqueeText="STREET NOODLES"
                  shape="circle"
                  speed={1.5}
                  direction="right"
                  fontSize={225}
                  fontWeight={700}
                  letterSpacing={8}
                  separator="✦"
                  color="#fffaf1"
                  separatorColor="#efbd4c"
                  interactive={true}
                  pauseOnHover={true}
                  className="font-display"
                />
              </div>
              <div
                className="hero-model-wrap"
                aria-label="Interactive 3D bowl with floating dumpling, ketchup bottle, donut, noodle nest, spring roll, and mushroom."
              >
                <span className="hero-model-hint" aria-hidden="true">
                  <span className="hero-model-hint-desktop">
                    SCROLL TO ROTATE · MOVE INGREDIENTS
                  </span>
                  <span className="hero-model-hint-mobile">
                    DRAG TO ROTATE
                  </span>
                </span>
                <ModelErrorBoundary onError={handleModelLoaded}>
                  <ModelViewer
                    url="/THIRD/BOWL/scene.gltf"
                    focusName="Object_4"
                    width={400}
                    height={400}
                    environment="studio"
                    intro="none"
                    autoRotate
                    autoRotateSpeed={0.42}
                    autoRotateDelay={0.7}
                    scrollOnlyOnDesktop
                    float={0.72}
                    fit={0.95}
                    hoverTilt={0.45}
                    startAngle={-5}
                    tilt={10}
                    style={{ width: "100%", height: "100%" }}
                    onModelLoaded={handleModelLoaded}
                  />
                </ModelErrorBoundary>
              </div>
            </>,
            heroSection,
          )
        : null}
      {taglineElement
        ? createPortal(
            <>
              Street-crafted{" "}
              <RotatingText
                texts={["noodles.", "momos.", "biryani.", "curries.", "thali."]}
                effect="slide"
                direction="up"
                highlight={true}
                highlightColor="#efbd4c"
                staggerFrom="last"
                staggerDuration={0.025}
                splitLevelClassName="overflow-hidden pb-0.5"
                mainClassName="hero-rotating-word"
                rotationInterval={2200}
                pauseOnHover={true}
              />
              <br />
              Big comfort. Bold flavor.
            </>,
            taglineElement,
          )
        : null}
    </>
  );
}
