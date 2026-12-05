"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { menuSections, type MenuItem } from "../../menu/menu-data";

const ModelViewer = dynamic(() => import("./model-viewer"), { ssr: false });

type HtmlScreenProps = {
  markup: string;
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

export function RestaurantScreen({ markup }: HtmlScreenProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [heroSection, setHeroSection] = useState<HTMLElement | null>(null);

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
      const countElement = document.getElementById("header-cart-count");
      const dockLabel = document.getElementById("dock-cart-label");
      const dockTotal = document.getElementById("dock-cart-total");

      if (countElement) countElement.textContent = String(itemCount);
      if (dockLabel) {
        const label = window.location.pathname === "/category" ? "View Order" : "Checkout";
        dockLabel.textContent = `${label} (${itemCount} items)`;
      }
      if (dockTotal) dockTotal.textContent = formatRupees(total);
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
    if (window.location.pathname === "/" && hero) {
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
  }, []);

  return (
    <>
      <div
        ref={screenRef}
        className="restaurant-screen min-h-screen bg-light-surface text-light-on-surface font-body antialiased"
        dangerouslySetInnerHTML={{ __html: markup }}
      />
      {heroSection
        ? createPortal(
            <div
              className="hero-model-wrap"
              aria-label="Floating 3D noodle bowl"
            >
              <ModelViewer
                url="/models/noodle-bowl.glb"
                width={400}
                height={400}
                environment="studio"
                autoRotate
                autoRotateSpeed={0.18}
                float={0.28}
                fit={0.92}
                hoverTilt={0.12}
                startAngle={-5}
                tilt={10}
                style={{ width: "100%", height: "100%" }}
              />
            </div>,
            heroSection,
          )
        : null}
    </>
  );
}
