/* ================================================================
   PORTFOLIO — index.js
   Author : Dhruv Kumar
   Stack  : Vanilla JavaScript (no frameworks or libraries)

   TABLE OF CONTENTS
   1.  Sticky navbar — adds .scrolled class after 50px scroll
   2.  Active nav-link highlight on scroll
   3.  Mobile hamburger menu toggle
   4.  Hero typing effect — cycles through role strings
   5.  Scroll-reveal animation — fades elements in as they enter view
   6.  Skill-bar animation — fills progress bars when visible
   7.  Contact form validation & submission feedback
   8.  Back-to-top button
   9.  Footer year — always shows the current year
   ================================================================ */


/* ----------------------------------------------------------------
   Wait for the full HTML to load before running any JavaScript.
   DOMContentLoaded fires as soon as the HTML is parsed.
   ---------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {

  /* ============================================================
     0. THEME TOGGLE — Light (Day) / Dark (Night)
     Reads saved preference from localStorage on load.
     Saves the new preference whenever the button is clicked.
     ============================================================ */
  var themeToggle = document.getElementById('theme-toggle');
  var body = document.body;

  // Apply saved theme before anything renders (avoids flash)
  var savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'light') {
    body.classList.add('light');
  }

  themeToggle.addEventListener('click', function () {
    var isLight = body.classList.toggle('light');
    localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark');
  });

  /* ============================================================
     1. STICKY NAVBAR
     Add a solid background to the navbar once the user scrolls
     more than 50 pixels down the page.
     ============================================================ */
  const navbar = document.getElementById('navbar');

  function handleNavbarScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');    // CSS gives it a solid BG
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Run once on load in case the page opens mid-scroll
  handleNavbarScroll();
  window.addEventListener('scroll', handleNavbarScroll);


  /* ============================================================
     2. ACTIVE NAV-LINK HIGHLIGHT
     Highlights the nav link whose section is currently on screen.
     ============================================================ */
  const navLinks = document.querySelectorAll('.nav-link');

  // Build a list of [sectionId, navLinkElement] pairs
  const sections = Array.from(navLinks).map(function (link) {
    var id = link.getAttribute('href').replace('#', ''); // e.g. "about"
    return { id: id, el: document.getElementById(id), link: link };
  }).filter(function (item) { return item.el !== null; });

  function highlightActiveLink() {
    var scrollPos = window.scrollY + window.innerHeight / 3;

    sections.forEach(function (item) {
      var top    = item.el.offsetTop;
      var bottom = top + item.el.offsetHeight;

      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        item.link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', highlightActiveLink);
  highlightActiveLink(); // set correct link on first load


  /* ============================================================
     3. MOBILE HAMBURGER MENU
     Toggles the .open class on both the button and the nav-links
     list when the hamburger is clicked.
     ============================================================ */
  const hamburger = document.getElementById('hamburger');
  const navLinksList = document.getElementById('nav-links');

  hamburger.addEventListener('click', function () {
    var isOpen = navLinksList.classList.toggle('open');
    hamburger.classList.toggle('open');
    // Update aria-expanded for accessibility (screen readers)
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  // Close the menu when any nav link is clicked
  navLinksList.querySelectorAll('.nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      navLinksList.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });


  /* ============================================================
     4. HERO TYPING EFFECT
     Cycles through an array of role strings, typing and erasing
     each one character by character.
     ============================================================ */
  const roles = [
    'Aspiring Software Developer',
    'Full-Stack Enthusiast',
    'AI & ML Student',
    'Flutter Developer',
    'Problem Solver'
  ];

  const roleDynamic = document.getElementById('role-dynamic');

  var roleIndex   = 0;  // which role string we're on
  var charIndex   = 0;  // which character within that string
  var isDeleting  = false; // are we typing or erasing?

  function typeEffect() {
    var currentRole = roles[roleIndex];

    if (isDeleting) {
      // Remove one character
      roleDynamic.textContent = currentRole.substring(0, charIndex - 1);
      charIndex--;
    } else {
      // Add one character
      roleDynamic.textContent = currentRole.substring(0, charIndex + 1);
      charIndex++;
    }

    // Decide the delay until the next character
    var delay = isDeleting ? 60 : 100;

    if (!isDeleting && charIndex === currentRole.length) {
      // Finished typing — pause then start deleting
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      // Finished deleting — move to next role
      isDeleting = false;
      roleIndex  = (roleIndex + 1) % roles.length;
      delay = 400;
    }

    setTimeout(typeEffect, delay);
  }

  // Start after a short delay so the page has settled
  setTimeout(typeEffect, 800);


  /* ============================================================
     5. SCROLL-REVEAL ANIMATION
     Elements with class "reveal" fade in when they scroll into
     the viewport. IntersectionObserver is more performant than
     listening to the scroll event for this.
     ============================================================ */

  // Add "reveal" class to every element we want to animate
  var revealTargets = document.querySelectorAll(
    '.section-header, .about-grid, .skill-category, .project-card, ' +
    '.timeline-item, .contact-info, .contact-form, .fact-card'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  // Create an observer that fires when 15% of an element is visible
  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target); // stop watching once revealed
        }
      });
    },
    { threshold: 0.15 }
  );

  revealTargets.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ============================================================
     6. SKILL-BAR ANIMATION
     Each .skill-fill element has a data-width attribute (e.g. "75").
     Once the skill card scrolls into view the bar fills to that %.
     ============================================================ */
  var skillFills = document.querySelectorAll('.skill-fill');

  var skillObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var fill  = entry.target;
          var width = fill.getAttribute('data-width') || '0';
          fill.style.width = width + '%'; // triggers CSS transition
          skillObserver.unobserve(fill);
        }
      });
    },
    { threshold: 0.5 }
  );

  skillFills.forEach(function (fill) {
    skillObserver.observe(fill);
  });


  /* ============================================================
     7. CONTACT FORM VALIDATION & FEEDBACK
     Validates each field on submit; shows inline errors.
     On success displays a thank-you message (no real backend).
     ============================================================ */
  var contactForm    = document.getElementById('contact-form');
  var formFeedback   = document.getElementById('form-feedback');

  /* Helper: show or clear an error on a field */
  function setError(inputId, message) {
    var group = document.getElementById(inputId).closest('.form-group');
    var errorEl = document.getElementById(inputId + '-error');

    if (message) {
      group.classList.add('invalid');
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    } else {
      group.classList.remove('invalid');
      errorEl.textContent = '';
      errorEl.classList.remove('visible');
    }
  }

  /* Basic email format check */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault(); // prevent actual page reload

      // Read values
      var name    = document.getElementById('name').value.trim();
      var email   = document.getElementById('email').value.trim();
      var subject = document.getElementById('subject').value.trim();
      var message = document.getElementById('message').value.trim();

      var hasError = false;

      // Validate name
      if (name.length < 2) {
        setError('name', 'Please enter your name (at least 2 characters).');
        hasError = true;
      } else {
        setError('name', '');
      }

      // Validate email
      if (!isValidEmail(email)) {
        setError('email', 'Please enter a valid email address.');
        hasError = true;
      } else {
        setError('email', '');
      }

      // Validate subject
      if (subject.length < 3) {
        setError('subject', 'Please enter a subject.');
        hasError = true;
      } else {
        setError('subject', '');
      }

      // Validate message
      if (message.length < 10) {
        setError('message', 'Message must be at least 10 characters long.');
        hasError = true;
      } else {
        setError('message', '');
      }

      // If all fields are valid, show success message
      if (!hasError) {
        formFeedback.className = 'form-feedback success';
        formFeedback.textContent =
          '✅ Thanks for reaching out, ' + name + '! I\'ll get back to you soon.';
        contactForm.reset(); // clear the form fields

        // Hide the message after 5 seconds
        setTimeout(function () {
          formFeedback.className = 'form-feedback';
          formFeedback.textContent = '';
        }, 5000);
      } else {
        // Scroll to the first error field
        var firstError = contactForm.querySelector('.form-group.invalid input, .form-group.invalid textarea');
        if (firstError) {
          firstError.focus();
        }
      }
    });

    // Clear error on a field as soon as the user starts typing again
    contactForm.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        var id = field.id;
        setError(id, '');
      });
    });
  }


  /* ============================================================
     8. BACK-TO-TOP BUTTON
     Appears after the user scrolls 300px; clicking it scrolls
     smoothly back to the very top.
     ============================================================ */
  var backToTop = document.getElementById('back-to-top');

  function handleBackToTop() {
    if (window.scrollY > 300) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', handleBackToTop);

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* ============================================================
     9. FOOTER YEAR
     Keeps the copyright year up to date automatically.
     ============================================================ */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

}); // end DOMContentLoaded
