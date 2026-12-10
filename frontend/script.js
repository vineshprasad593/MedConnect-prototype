
/* ==========================================
   MEDCONNECT - MAIN JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ========================================
     1. NAVIGATION DRAWER
  ======================================== */

  const drawer = document.getElementById("medconnect-drawer");
  const closeBtn = document.getElementById("drawer-close-btn");

  // Find hamburger menu button
  const menuBtn = document.querySelector(
    '[aria-label="Open navigation"], #menu-btn, #hamburger-btn'
  );

  // Open drawer
  if (drawer && menuBtn) {
    menuBtn.addEventListener("click", () => {
      if (!drawer.open) {
        drawer.showModal();
      }
    });
  }

  // Close drawer
  if (drawer && closeBtn) {
    closeBtn.addEventListener("click", () => {
      drawer.close();
    });
  }

  // Close drawer when clicking outside its content
  if (drawer) {
    drawer.addEventListener("click", (event) => {
      if (event.target === drawer) {
        drawer.close();
      }
    });
  }


  /* ========================================
     2. LOGO HOVER EFFECT
  ======================================== */

  const logo = document.querySelector(
    'header a[href="index.html"]'
  );

  if (logo) {
    logo.addEventListener("mouseenter", () => {
      logo.style.transform = "scale(1.06)";
    });

    logo.addEventListener("mouseleave", () => {
      logo.style.transform = "scale(1)";
    });
  }


  /* ========================================
     3. EXPLORE BUTTON
  ======================================== */

  const exploreBtn = document.getElementById("explore-btn");

  if (exploreBtn && drawer) {
    exploreBtn.addEventListener("click", () => {
      if (!drawer.open) {
        drawer.showModal();
      }
    });
  }


  /* ========================================
     4. EMERGENCY BUTTON
  ======================================== */

  const emergencyBtn = document.getElementById("emergency-btn");

  if (emergencyBtn) {
    emergencyBtn.addEventListener("click", () => {
      window.location.href = "tel:108";
    });
  }


  /* ========================================
     5. BUTTON HOVER ANIMATION
  ======================================== */

  const buttons = document.querySelectorAll(
    "button, a[data-component-type='button']"
  );

  buttons.forEach((button) => {

    button.addEventListener("mouseenter", () => {
      button.style.transform = "scale(1.04)";
    });

    button.addEventListener("mouseleave", () => {
      button.style.transform = "scale(1)";
    });

  });


  /* ========================================
     6. ESCAPE KEY SUPPORT
  ======================================== */

  document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" && drawer && drawer.open) {
      drawer.close();
    }

  });

});
