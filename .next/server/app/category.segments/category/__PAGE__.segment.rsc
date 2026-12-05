1:"$Sreact.fragment"
2:"/_next/static/chunks/12zzghlqdi8c5.js"
3:I[39756,["$2"],"default"]
4:I[37457,["$2"],"default"]
b:"/_next/static/chunks/2eor3-cgyg-up.js"
c:"RestaurantScreen"
d:I[41273,["$2","$b"],"$c"]
13:"ViewportBoundary"
14:I[97367,["$2"],"$13"]
15:"MetadataBoundary"
16:I[97367,["$2"],"$15"]
17:"$Sreact.suspense"
:HL["/_next/static/chunks/2uqxt6a92fusn.css","style"]
6:X
9:X
9:C
e:T2cb9,
  <div class="min-h-[884px] w-full max-w-md mx-auto bg-light-surface flex flex-col" data-stitch-vh="min-h-[884px]===min-h-screen">

    <!-- Sticky App Header -->
    <header class="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-gutter-md flex items-center justify-between">
      <a href="/" class="font-display text-headline-md uppercase text-brand-orange tracking-tight leading-none">
        <span data-design-text-token="headline-md">NNN RESTAURANT</span>
      </a>
      <div class="flex items-center gap-gutter-sm">
        <a href="/checkout" class="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary">
          <span class="material-symbols-outlined text-[16px]" aria-hidden="true">shopping_bag</span>
          <span id="header-cart-count" data-design-text-token="label-sm" class="font-label text-label-sm tabular-nums">2</span>
        </a>
        <button data-component-id="button-icon" data-component-type="button" data-component-variant="icon" type="button" aria-label="Open navigation menu" class="inline-flex items-center justify-center w-9 h-9 rounded text-light-on-surface hover:bg-light-surface-container-low">
          <span class="material-symbols-outlined text-[22px]" aria-hidden="true">menu</span>
        </button>
      </div>
    </header>

    <main class="flex-1 px-page-margin pt-gutter-lg pb-28 flex flex-col gap-gutter-lg">

      <div class="flex flex-col items-center gap-gutter-xs text-center">
        <h1 data-design-text-token="headline-lg-mobile" class="font-headline text-headline-lg-mobile uppercase text-brand-orange">CATEGORIES</h1>
        <span class="material-symbols-outlined text-brand-orange text-[20px]" aria-hidden="true">arrow_downward</span>
      </div>

      <!-- Stacked Categories with Noodles Opened Below -->
      <div data-component-id="accordion-group" data-component-type="accordion" data-component-variant="group" class="flex flex-col gap-gutter-sm">

        <!-- Main Menu (Collapsed) -->
        <details class="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden group">
          <summary class="relative h-20 cursor-pointer list-none overflow-hidden flex items-center justify-center">
            <img src="/images/biryani.jpg" alt="Main Menu" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-light-inverse-surface/45"></div>
            <div class="relative z-10 flex items-center gap-gutter-sm">
              <span data-design-text-token="headline-md" class="font-headline text-headline-md uppercase text-light-inverse-on-surface">Main Menu</span>
              <span class="material-symbols-outlined text-light-inverse-on-surface transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
            </div>
          </summary>
          <div class="p-gutter-md bg-light-surface border-t border-light-outline-variant">
            <p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant">Cheese Corn Dog · Shrimp Dumplings</p>
          </div>
        </details>

        <!-- Noodles (Expanded Open Below) -->
        <details class="rounded-md border border-light-primary bg-light-surface-container-lowest overflow-hidden group" open>
          <summary class="relative h-20 cursor-pointer list-none overflow-hidden flex items-center justify-center">
            <img src="/images/noodles.jpg" alt="Noodles" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-light-inverse-surface/45"></div>
            <div class="relative z-10 flex items-center gap-gutter-sm">
              <span data-design-text-token="headline-md" class="font-headline text-headline-md uppercase text-light-inverse-on-surface">Noodles</span>
              <span class="material-symbols-outlined text-light-inverse-on-surface transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
            </div>
          </summary>

          <!-- Expanded Dish List Directly Below Category Banner -->
          <div class="p-gutter-md bg-light-surface border-t border-light-outline-variant grid grid-cols-2 gap-gutter-md items-stretch">
            <!-- Item 1 -->
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between h-full">
              <div>
                <div class="relative aspect-square bg-light-surface-container">
                  <img src="/images/noodles.jpg" alt="Spicy Veggie Noodles" class="w-full h-full object-cover">
                </div>
                <div class="p-gutter-sm flex flex-col gap-gutter-xs">
                  <h2 data-design-text-token="title-md" class="font-title text-title-md text-light-primary leading-snug">Spicy Veggie Noodles</h2>
                  <p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant">Wok noodles, bell pepper, broccoli.</p>
                  <span data-design-text-token="label-sm" class="font-label text-label-sm text-light-outline tabular-nums">350g · 400 kcal</span>
                </div>
              </div>
              <footer class="p-gutter-sm pt-0 flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <span data-design-text-token="title-md" class="font-title text-title-md text-light-primary tabular-nums">₹11.50</span>
                  <span class="material-symbols-outlined text-success text-[16px]" aria-hidden="true">eco</span>
                </div>
                <button type="button" onclick="addNoodleItem(11.50)" class="w-full py-gutter-sm px-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container">
                  <span data-design-text-token="label-lg" class="font-label text-label-lg">Add to cart</span>
                </button>
              </footer>
            </article>

            <!-- Item 2 -->
            <article data-component-id="card-action" data-component-type="card" data-component-variant="action" class="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col justify-between h-full">
              <div>
                <div class="relative aspect-square bg-light-surface-container">
                  <img src="/images/noodles.jpg" alt="Gochujang Squid Noodles" class="w-full h-full object-cover">
                </div>
                <div class="p-gutter-sm flex flex-col gap-gutter-xs">
                  <h2 data-design-text-token="title-md" class="font-title text-title-md text-light-primary leading-snug">Gochujang Squid Noodles</h2>
                  <p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant">Tender squid, gochujang, sesame.</p>
                  <span data-design-text-token="label-sm" class="font-label text-label-sm text-light-outline tabular-nums">350g · 550 kcal</span>
                </div>
              </div>
              <footer class="p-gutter-sm pt-0 flex flex-col gap-gutter-xs">
                <div class="flex items-center justify-between">
                  <span data-design-text-token="title-md" class="font-title text-title-md text-light-primary tabular-nums">₹12.90</span>
                  <span class="material-symbols-outlined text-light-error text-[16px]" aria-hidden="true">local_fire_department</span>
                </div>
                <button type="button" onclick="addNoodleItem(12.90)" class="w-full py-gutter-sm px-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container">
                  <span data-design-text-token="label-lg" class="font-label text-label-lg">Add to cart</span>
                </button>
              </footer>
            </article>
          </div>
        </details>

        <!-- Desserts (Collapsed) -->
        <details class="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden group">
          <summary class="relative h-20 cursor-pointer list-none overflow-hidden flex items-center justify-center">
            <img src="/images/biryani.jpg" alt="Desserts" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-light-inverse-surface/45"></div>
            <div class="relative z-10 flex items-center gap-gutter-sm">
              <span data-design-text-token="headline-md" class="font-headline text-headline-md uppercase text-light-inverse-on-surface">Desserts</span>
              <span class="material-symbols-outlined text-light-inverse-on-surface transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
            </div>
          </summary>
          <div class="p-gutter-md bg-light-surface border-t border-light-outline-variant">
            <p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant">Strawberry Cream Cake · ₹5.90</p>
          </div>
        </details>

        <!-- Drinks (Collapsed) -->
        <details class="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden group">
          <summary class="relative h-20 cursor-pointer list-none overflow-hidden flex items-center justify-center">
            <img src="/images/biryani.jpg" alt="Drinks" class="absolute inset-0 w-full h-full object-cover">
            <div class="absolute inset-0 bg-light-inverse-surface/45"></div>
            <div class="relative z-10 flex items-center gap-gutter-sm">
              <span data-design-text-token="headline-md" class="font-headline text-headline-md uppercase text-light-inverse-on-surface">Drinks</span>
              <span class="material-symbols-outlined text-light-inverse-on-surface transition-transform duration-state-change group-open:rotate-180" aria-hidden="true">expand_more</span>
            </div>
          </summary>
          <div class="p-gutter-md bg-light-surface border-t border-light-outline-variant">
            <p data-design-text-token="body-sm" class="font-body text-body-sm text-light-on-surface-variant">Sparkling Yuzu Lemonade · ₹4.50</p>
          </div>
        </details>

      </div>
    </main>

    <!-- Sticky Bottom Order Dock -->
    <div class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-light-surface-container-low border-t border-light-outline-variant px-page-margin py-gutter-md">
      <a href="/checkout" class="w-full py-gutter-md px-gutter-lg rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container flex items-center justify-between">
        <div class="flex items-center gap-gutter-sm">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">shopping_bag</span>
          <span id="dock-cart-label" data-design-text-token="label-lg" class="font-label text-label-lg">Checkout (2 items)</span>
        </div>
        <span id="dock-cart-total" data-design-text-token="title-md" class="font-title text-title-md tabular-nums">₹18.00</span>
      </a>
    </div>

  </div>

  


a:[["children",{"s":"__PAGE__","h":160,"d":{"r":["$","$1","c",{"children":[["$","$Ld",null,{"markup":"$e"}],["$Lf","$L10"],"$L11"]}],"p":"$@12","v":null,"s":"$6"}}]]
7:[["children",{"s":"category","h":96,"d":{"r":["$","$1","c",{"children":[null,["$","$L3",null,{"parallelRouterKey":"children","template":["$","$L4",null,{}]}]]}],"p":"$@8","v":"$9","s":"$6"},"c":"$Qa"}]]
0:{"t":{"t":{"s":"","h":80,"d":{"r":["$","$1","c",{"children":[[["$","link","0",{"rel":"stylesheet","href":"/_next/static/chunks/2uqxt6a92fusn.css","precedence":"next"}],["$","script","script-0",{"src":"/_next/static/chunks/12zzghlqdi8c5.js","async":true}]],["$","html",null,{"lang":"en","children":["$","body",null,{"children":["$","$L3",null,{"parallelRouterKey":"children","template":["$","$L4",null,{}],"notFound":[[["$","title",null,{"children":"404: This page could not be found."}],["$","div",null,{"style":{"fontFamily":"system-ui,\"Segoe UI\",Roboto,Helvetica,Arial,sans-serif,\"Apple Color Emoji\",\"Segoe UI Emoji\"","height":"100vh","textAlign":"center","display":"flex","flexDirection":"column","alignItems":"center","justifyContent":"center"},"children":["$","div",null,{"children":[["$","style",null,{"dangerouslySetInnerHTML":{"__html":"body{color:#000;background:#fff;margin:0}.next-error-h1{border-right:1px solid rgba(0,0,0,.3)}@media (prefers-color-scheme:dark){body{color:#fff;background:#000}.next-error-h1{border-right:1px solid rgba(255,255,255,.3)}}"}}],["$","h1",null,{"className":"next-error-h1","style":{"display":"inline-block","margin":"0 20px 0 0","padding":"0 23px 0 0","fontSize":24,"fontWeight":500,"verticalAlign":"top","lineHeight":"49px"},"children":404}],["$","div",null,{"style":{"display":"inline-block"},"children":["$","h2",null,{"style":{"fontSize":14,"fontWeight":400,"lineHeight":"49px","margin":0},"children":"This page could not be found."}]}]]}]}]],[]]}]}]}]]}],"p":"$@5","v":null,"s":"$6"},"c":"$Q7"},"h":{"r":["$","$1","h",{"children":[null,["$","$L14",null,{"children":[["$","meta","0",{"charSet":"utf-8"}],["$","meta","1",{"name":"viewport","content":"width=device-width, initial-scale=1"}]]}],["$","$L16",null,{"children":[["$","div",null,{"hidden":true,"children":["$","$17",null,{"name":"Next.Metadata","children":[["$","title","0",{"children":"NNN Restaurant"}],["$","meta","1",{"name":"description","content":"Street-crafted noodles and comfort food."}]]}]}],null]}],null]}],"p":"$@18","v":null,"s":"$6"}},"u":"$@19","b":"W79J3-B0xj4tIuVJzjzlC"}
1a:I[97367,["$2"],"OutletBoundary"]
:HL["/_next/static/chunks/1pbuz-63fb-7-.css","style"]
f:["$","link","0",{"rel":"stylesheet","href":"/_next/static/chunks/1pbuz-63fb-7-.css","precedence":"next"}]
10:["$","script","script-0",{"src":"/_next/static/chunks/2eor3-cgyg-up.js","async":true}]
11:["$","$L1a",null,{"children":["$","$17",null,{"name":"Next.MetadataOutlet","children":"$@1b"}]}]
6:300
1b:null
19:true
6:C
8:"$undefined"
5:"$undefined"
18:"$undefined"
12:"$undefined"
