(function () {
  "use strict";

  const CONFIG = {
    // Update these selectors after inspecting the actual website
    planSelector: '[data-plan-id]',
    upsellTriggerPlans: ["basic", "standard"],

    upgradedPlanId: "premium",

    modalId: "fridays-upsell-modal"
  };

  let initialized = false;
  let currentOriginalPlan = null;

  /**
   * Create and inject modal styles
   */
  function injectStyles() {
    if (document.getElementById("fridays-upsell-styles")) return;

    const style = document.createElement("style");
    style.id = "fridays-upsell-styles";

    style.textContent = `
      #${CONFIG.modalId} {
        position: fixed;
        inset: 0;
        z-index: 999999;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(0, 0, 0, 0.55);
        font-family: Arial, sans-serif;
      }

      #${CONFIG.modalId}.is-visible {
        display: flex;
      }

      .fridays-upsell-card {
        width: 100%;
        max-width: 460px;
        background: #ffffff;
        border-radius: 20px;
        padding: 32px;
        position: relative;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
        animation: fridaysModalIn 0.25s ease;
      }

      @keyframes fridaysModalIn {
        from {
          opacity: 0;
          transform: translateY(20px) scale(0.97);
        }

        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .fridays-upsell-close {
        position: absolute;
        top: 16px;
        right: 18px;
        border: 0;
        background: transparent;
        font-size: 24px;
        cursor: pointer;
      }

      .fridays-upsell-badge {
        display: inline-block;
        padding: 6px 12px;
        border-radius: 999px;
        background: #e7f8ed;
        color: #16733c;
        font-size: 13px;
        font-weight: 700;
        margin-bottom: 16px;
      }

      .fridays-upsell-title {
        margin: 0 0 12px;
        font-size: 28px;
        line-height: 1.2;
      }

      .fridays-upsell-description {
        color: #666;
        line-height: 1.5;
        margin-bottom: 24px;
      }

      .fridays-upsell-product {
        padding: 18px;
        border-radius: 14px;
        background: #f7f7f7;
        margin-bottom: 20px;
      }

      .fridays-upsell-product-name {
        font-size: 18px;
        font-weight: 700;
        margin-bottom: 8px;
      }

      .fridays-upsell-price {
        display: flex;
        align-items: baseline;
        gap: 8px;
        margin-bottom: 8px;
      }

      .fridays-upsell-price strong {
        font-size: 26px;
      }

      .fridays-upsell-old-price {
        color: #999;
        text-decoration: line-through;
      }

      .fridays-upsell-savings {
        color: #16733c;
        font-weight: 700;
        font-size: 14px;
      }

      .fridays-upsell-benefits {
        padding-left: 18px;
        margin: 16px 0 0;
        color: #555;
      }

      .fridays-upsell-benefits li {
        margin-bottom: 8px;
      }

      .fridays-upsell-upgrade {
        width: 100%;
        border: 0;
        border-radius: 12px;
        padding: 15px;
        background: #111;
        color: white;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
      }

      .fridays-upsell-decline {
        width: 100%;
        border: 0;
        background: transparent;
        padding: 14px;
        margin-top: 8px;
        color: #666;
        cursor: pointer;
        text-decoration: underline;
      }

      @media (max-width: 480px) {
        .fridays-upsell-card {
          padding: 24px 20px;
          border-radius: 16px;
        }

        .fridays-upsell-title {
          font-size: 24px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  /**
   * Create the modal only once
   */
  function createModal() {
    if (document.getElementById(CONFIG.modalId)) return;

    const modal = document.createElement("div");

    modal.id = CONFIG.modalId;

    modal.innerHTML = `
      <div
        class="fridays-upsell-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="fridays-upsell-title"
      >
        <button
          class="fridays-upsell-close"
          type="button"
          aria-label="Close"
        >
          ×
        </button>

        <div class="fridays-upsell-badge">
          LIMITED-TIME SAVINGS
        </div>

        <h2
          id="fridays-upsell-title"
          class="fridays-upsell-title"
        >
          Upgrade your plan and save more
        </h2>

        <p class="fridays-upsell-description">
          Get more value and unlock additional benefits with our upgraded plan.
        </p>

        <div class="fridays-upsell-product">
          <div class="fridays-upsell-product-name">
            Premium Plan
          </div>

          <div class="fridays-upsell-price">
            <strong>$29.99</strong>
            <span class="fridays-upsell-old-price">
              $49.99
            </span>
          </div>

          <div class="fridays-upsell-savings">
            Save $20 today
          </div>

          <ul class="fridays-upsell-benefits">
            <li>Access to premium features</li>
            <li>More flexibility</li>
            <li>Better overall value</li>
          </ul>
        </div>

        <button
          type="button"
          class="fridays-upsell-upgrade"
        >
          Upgrade Now
        </button>

        <button
          type="button"
          class="fridays-upsell-decline"
        >
          No thanks, continue with my selected plan
        </button>
      </div>
    `;

    document.body.appendChild(modal);

    const closeButton = modal.querySelector(".fridays-upsell-close");
    const upgradeButton = modal.querySelector(".fridays-upsell-upgrade");
    const declineButton = modal.querySelector(".fridays-upsell-decline");

    closeButton.addEventListener("click", function () {
      closeModal();
      selectPlan(currentOriginalPlan);
    });

    declineButton.addEventListener("click", function () {
      closeModal();
      selectPlan(currentOriginalPlan);
    });

    upgradeButton.addEventListener("click", function () {
      closeModal();
      selectPlan(CONFIG.upgradedPlanId);
    });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeModal();
        selectPlan(currentOriginalPlan);
      }
    });
  }

  /**
   * Open modal
   */
  function openModal(originalPlan) {
    currentOriginalPlan = originalPlan;

    const modal = document.getElementById(CONFIG.modalId);

    if (!modal) return;

    modal.classList.add("is-visible");

    document.body.style.overflow = "hidden";
  }

  /**
   * Close modal
   */
  function closeModal() {
    const modal = document.getElementById(CONFIG.modalId);

    if (!modal) return;

    modal.classList.remove("is-visible");

    document.body.style.overflow = "";
  }

  /**
   * Select a plan programmatically
   */
  function selectPlan(planId) {
    const planElement = document.querySelector(
      `[data-plan-id="${planId}"]`
    );

    if (!planElement) {
      console.warn(
        `[Fridays Upsell] Plan not found: ${planId}`
      );

      return;
    }

    /*
     * Trigger the same interaction as a real user.
     * This allows the existing checkout logic to continue normally.
     */
    planElement.click();
  }

  /**
   * Check whether a plan should trigger upsell
   */
  function shouldShowUpsell(planElement) {
    const planId = planElement.dataset.planId;

    return CONFIG.upsellTriggerPlans.includes(planId);
  }

  /**
   * Handle plan clicks using event delegation
   */
  function handlePlanClick(event) {
    const planElement = event.target.closest(
      CONFIG.planSelector
    );

    if (!planElement) return;

    if (!shouldShowUpsell(planElement)) return;

    /*
     * Stop the original plan selection.
     */
    event.preventDefault();
    event.stopPropagation();

    currentOriginalPlan = planElement.dataset.planId;

    openModal(currentOriginalPlan);
  }

  /**
   * Initialize functionality
   */
  function init() {
    injectStyles();
    createModal();

    if (initialized) return;

    /*
     * Event delegation works even if the SPA
     * dynamically replaces the plan elements.
     */
    document.addEventListener(
      "click",
      handlePlanClick,
      true
    );

    initialized = true;

    console.log(
      "[Fridays Upsell] Initialized"
    );
  }

  /**
   * SPA navigation handling
   */
  function observeNavigation() {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function () {
      originalPushState.apply(this, arguments);

      setTimeout(init, 0);
    };

    history.replaceState = function () {
      originalReplaceState.apply(this, arguments);

      setTimeout(init, 0);
    };

    window.addEventListener("popstate", function () {
      setTimeout(init, 0);
    });

    window.addEventListener("hashchange", function () {
      setTimeout(init, 0);
    });
  }

  /**
   * Observe DOM changes caused by SPA rendering
   */
  function observeDOM() {
    const observer = new MutationObserver(function () {
      if (!document.getElementById(CONFIG.modalId)) {
        createModal();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Start
   */
  function start() {
    init();
    observeNavigation();
    observeDOM();
  }

  start();

})();