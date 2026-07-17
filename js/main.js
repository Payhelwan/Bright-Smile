/* ============================================================
   Bright Smile Dental Care — Shared JavaScript
   Handles: header scroll, mobile menu, scroll-reveal, form
            and dynamic content loading from content.json.
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Header scroll shadow ---------- */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn   = document.querySelector('.mobile-menu-btn');
  const menu      = document.querySelector('.mobile-menu');
  const menuClose = document.querySelector('.mobile-menu-close');

  function openMenu()  { menu?.classList.add('open');    document.body.style.overflow = 'hidden'; }
  function closeMenu() { menu?.classList.remove('open'); document.body.style.overflow = ''; }

  menuBtn?.addEventListener('click', openMenu);
  menuClose?.addEventListener('click', closeMenu);
  menu?.addEventListener('click', (e) => { if (e.target === menu) closeMenu(); });

  // Close menu on link click
  menu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Scroll Reveal ---------- */
  let revealObserver;
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length > 0) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    reveals.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Form label focus interaction ---------- */
  document.querySelectorAll('.form-input, .form-select').forEach(input => {
    input.addEventListener('focus', () => {
      const label = input.closest('.form-group')?.querySelector('label');
      label?.classList.add('focused');
      label && (label.style.color = 'var(--color-primary)');
    });
    input.addEventListener('blur', () => {
      const label = input.closest('.form-group')?.querySelector('label');
      label?.classList.remove('focused');
      label && (label.style.color = '');
    });
  });

  /* ---------- Appointment Form submission ---------- */
  const appointmentForm = document.getElementById('appointment-form');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Collect form data
      const formData = new FormData(appointmentForm);
      const data = Object.fromEntries(formData.entries());

      // In production, POST this to your server or scheduling service
      console.log('Appointment request submitted:', data);

      // Show confirmation
      const btn = appointmentForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = '✓ Request Sent!';
      btn.style.background = 'var(--color-secondary)';
      btn.disabled = true;

      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
        appointmentForm.reset();
      }, 3000);
    });
  }

  /* ---------- Active nav link highlighting ---------- */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu-panel a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ---------- Load and populate content dynamically ---------- */
  async function loadDynamicContent() {
    try {
      const response = await fetch('content.json');
      if (!response.ok) return;
      const data = await response.json();

      // 1. General Practice Info
      document.querySelectorAll('.logo').forEach(el => el.textContent = data.practice.name);
      document.querySelectorAll('.header-phone').forEach(el => {
        el.href = data.practice.phoneHref;
        el.innerHTML = `<span class="material-symbols-outlined">call</span> ${data.practice.phone}`;
      });

      // 2. Services Grid (Home Page)
      const servicesGrid = document.querySelector('.services-grid');
      if (servicesGrid && data.services) {
        servicesGrid.innerHTML = '';
        data.services.forEach(service => {
          if (service.title === "Restorative Care") {
            servicesGrid.innerHTML += `
              <div class="card service-card-wide" id="service-restorative">
                <div class="service-card-wide-inner">
                  <div>
                    <div class="card-icon ${service.color || 'teal'}">
                      <span class="material-symbols-outlined">${service.icon}</span>
                    </div>
                    <h3 class="card-title">${service.title}</h3>
                    <p class="card-body">${service.description}</p>
                    <a href="appointment.html" class="card-link">
                      Discover Solutions <span class="material-symbols-outlined">arrow_forward</span>
                    </a>
                  </div>
                  <div class="service-card-wide-img">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuC-b6vXwT6tYaMvFF-yNplIcndUKIhCfgdHk6l0BJMS5N_FOc0RXdDDdDPsKp4pCc6nONOTKdKk3aiAXApngycolMJSbwZgbcsrPs-eKY7SjlN0AcKHgyDMM8Kqb6P7qli79tSDuUrIdbBdoEq7WWwsIBQZAmZaU4mSftWJ2zyjF047ZhHR2l8mwY4mE_88dzWRymt1KQtRNipnuOutCkd_SpX6WnWr6yz84A-GesxEs1zD-3At11Hm"
                         alt="Close-up of a dental implant restoration procedure"
                         width="400" height="300" loading="lazy">
                  </div>
                </div>
              </div>`;
          } else {
            servicesGrid.innerHTML += `
              <div class="card" id="service-${service.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}">
                <div class="card-icon ${service.color || 'teal'}">
                  <span class="material-symbols-outlined">${service.icon}</span>
                </div>
                <h3 class="card-title">${service.title}</h3>
                <p class="card-body">${service.description}</p>
                <a href="${service.title === 'Emergency Care' ? 'emergency.html' : 'appointment.html'}" class="card-link">
                  ${service.title === 'Emergency Care' ? 'Get Help Now' : 'Learn More'} <span class="material-symbols-outlined">arrow_forward</span>
                </a>
              </div>`;
          }
        });
      }

      // 3. Team Grid (Home Page)
      const teamGrid = document.querySelector('.team-grid');
      if (teamGrid && data.team) {
        teamGrid.innerHTML = '';
        data.team.forEach(member => {
          teamGrid.innerHTML += `
            <article class="team-card" id="team-${member.name.toLowerCase().split(' ').pop()}">
              <div class="team-photo-wrap">
                <img src="${member.imageSrc}" alt="${member.imageAlt || member.name}" width="300" height="400" loading="lazy">
                <div class="team-overlay">
                  <span class="role">${member.role}</span>
                  <span class="name">${member.name}</span>
                </div>
              </div>
              <p class="team-bio">${member.bio}</p>
            </article>`;
        });
      }

      // 4. Testimonials Grid (Home Page)
      const testimonialsGrid = document.querySelector('.testimonials-grid');
      if (testimonialsGrid && data.testimonials) {
        testimonialsGrid.innerHTML = '';
        data.testimonials.forEach(t => {
          testimonialsGrid.innerHTML += `
            <div class="testimonial-card">
              <p class="testimonial-quote">"${t.quote}"</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar">
                  <img src="${t.imageSrc}" alt="${t.name}, patient testimonial" width="48" height="48" loading="lazy">
                </div>
                <div>
                  <div class="testimonial-name">${t.name}</div>
                  <div class="testimonial-detail">${t.detail}</div>
                </div>
              </div>
            </div>`;
        });
      }

      // 5. Office Hours (Multiple Pages)
      const hoursGrid = document.querySelector('.hours-grid');
      if (hoursGrid && data.hours) {
        hoursGrid.innerHTML = '';
        data.hours.forEach(h => {
          hoursGrid.innerHTML += `<span>${h.days}</span><span>${h.time}</span>`;
        });
      }

      const sidebarHours = document.querySelector('.sidebar-hours');
      if (sidebarHours && data.hours) {
        sidebarHours.innerHTML = '';
        data.hours.forEach(h => {
          sidebarHours.innerHTML += `
            <li>
              <span class="day">${h.days}</span>
              <span class="time">${h.time}</span>
            </li>`;
        });
      }

      // 6. Emergency Tips Grid (Emergency Page)
      const emergencyTipsGrid = document.querySelector('.emergency-tips-grid');
      if (emergencyTipsGrid && data.emergency && data.emergency.tips) {
        emergencyTipsGrid.innerHTML = '';
        data.emergency.tips.forEach(tip => {
          if (tip.title === "Lost Filling or Crown") {
            emergencyTipsGrid.innerHTML += `
              <div class="tip-card tip-card-wide" id="tip-filling">
                <div class="service-card-wide-inner">
                  <div>
                    <div class="tip-icon">
                      <span class="material-symbols-outlined">${tip.icon}</span>
                    </div>
                    <h3>${tip.title}</h3>
                    <p>${tip.description}</p>
                    <a href="#" class="card-link" aria-label="Learn more about ${tip.title}">
                      Learn More <span class="material-symbols-outlined">arrow_forward</span>
                    </a>
                  </div>
                  <div class="service-card-wide-img">
                    <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuAG3hker8Vyq6HiCx6B7LwhkXFOII-VZ2MSE_4zFcmcaOqm4GJvDIJzTxzUGLVPvSDnHOw3UQ9H_kC00sWNp_O7H7gWQKDtcsoOs0p5hQJhigDi695oMU3IMbTmL6MroXAds2z_2_YOeNw8Txr0Kh3qD_1DRnuJsXt9YaVuEYHE18_wJIWF_t6B1cFVh7tO5-K5728homXa9yNUcqNK3eG1_hoN_A-aFKH3ToHHjyfnHdMdtPfK4Y2i"
                         alt="Dentist carefully examining a patient's filling and crown restoration"
                         loading="lazy">
                  </div>
                </div>
              </div>`;
          } else {
            emergencyTipsGrid.innerHTML += `
              <div class="tip-card" id="tip-${tip.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}">
                <div class="tip-icon">
                  <span class="material-symbols-outlined">${tip.icon}</span>
                </div>
                <h3>${tip.title}</h3>
                <p>${tip.description}</p>
                <a href="#" class="card-link" aria-label="Learn more about ${tip.title}">
                  Learn More <span class="material-symbols-outlined">arrow_forward</span>
                </a>
              </div>`;
          }
        });
      }

      // 7. Common Entry Fees Grid (Fees Page)
      const feesGrid = document.querySelector('.fees-grid');
      if (feesGrid && data.fees && data.fees.entryFees) {
        feesGrid.innerHTML = '';
        data.fees.entryFees.forEach(fee => {
          const isFeatured = fee.title === "Routine Cleaning";
          const includesList = fee.includes.map(inc => `
            <li>
              <span class="material-symbols-outlined filled">check_circle</span>
              ${inc}
            </li>`).join('');
          
          feesGrid.innerHTML += `
            <div class="fee-card ${isFeatured ? 'featured' : ''}" id="fee-${fee.title.toLowerCase().replace(/[^a-z0-9]/g, '-')}">
              <div class="fee-card-header">
                <span class="material-symbols-outlined">${fee.icon}</span>
                <div style="text-align: right;">
                  <div class="fee-price">${fee.price}</div>
                  <div class="fee-price-label">${fee.label}</div>
                </div>
              </div>
              <h3>${fee.title}</h3>
              <ul>
                ${includesList}
              </ul>
            </div>`;
        });
      }

      // 8. Insurance Chips (Fees Page)
      const insuranceGrid = document.querySelector('.insurance-grid');
      if (insuranceGrid && data.fees && data.fees.insurance) {
        insuranceGrid.innerHTML = '';
        data.fees.insurance.forEach(ins => {
          insuranceGrid.innerHTML += `<div class="insurance-chip">${ins}</div>`;
        });
      }

      // 9. Form Dropdown Visit Reasons (Appointment Page)
      const visitReasonSelect = document.getElementById('visit-reason');
      if (visitReasonSelect && data.appointmentReasons) {
        const firstOption = visitReasonSelect.options[0];
        visitReasonSelect.innerHTML = '';
        visitReasonSelect.appendChild(firstOption);
        data.appointmentReasons.forEach(reason => {
          const opt = document.createElement('option');
          opt.value = reason.toLowerCase().replace(/[^a-z0-9]/g, '-');
          opt.textContent = reason;
          visitReasonSelect.appendChild(opt);
        });
      }

      // Re-observe any dynamically added reveal elements
      if (revealObserver) {
        document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
      }

    } catch (e) {
      console.error('Failed to load dynamic content:', e);
    }
  }

  // Execute content loading
  loadDynamicContent();

});
