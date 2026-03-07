// ── Inject Nav & Footer ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {

  const currentPath = window.location.pathname.split('/').pop() || 'index.html';

  function isActive(href) {
    return currentPath === href ? 'active' : '';
  }

  const navHTML = `
  <nav class="site-nav">
    <a href="index.html" class="wordmark">COMMONS<span>COLLECTIVE</span></a>
    <ul class="nav-links" id="navLinks">
      <li><a href="ideology.html" class="${isActive('ideology.html')}">Ideology</a></li>
      <li><a href="program.html" class="${isActive('program.html')}">Draft Program</a></li>
      <li><a href="manifesto.html" class="${isActive('manifesto.html')}">Manifesto</a></li>
      <li><a href="Camps.html" class="${isActive('Camps.html')}">Camps</a></li>
      <li class="dropdown">
        <a href="#" class="dropdown-toggle">CopyFarLeft Licensing</a>
        <ul class="dropdown-menu">
          <li><a href="concept-note.html">Concept Note</a></li>
          <li><a href="commons-labour-license.html">Commons Labour License</a></li>
          <li><a href="declaration.html">Declaration</a></li>
        </ul>
      </li>
      <li><a href="joinus.html" class="${isActive('joinus.html')}">Join Us</a></li>
    </ul>
    <button class="nav-toggle" id="navToggle" aria-label="Toggle menu">
      <span></span><span></span><span></span>
    </button>
  </nav>`;

  const footerHTML = `
  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <div class="wordmark">COMMONS<span>COLLECTIVE</span></div>
        <p>A platform built on the principles of cooperation, equity, and sustainability — committed to placing the Commons at the centre of social change.</p>
        <div class="contact-email">hello@commonscollective.cc</div>
        <div class="contact-addr">Mithra Hills, Hyder Nagar<br>Hyderabad, India — 500072</div>
      </div>
      <div class="footer-col">
        <h4>Navigate</h4>
        <ul>
          <li><a href="ideology.html">Ideology of Commons</a></li>
          <li><a href="program.html">Draft Program</a></li>
          <li><a href="manifesto.html">Manifesto</a></li>
          <li><a href="Camps.html">Camps</a></li>
          <li><a href="joinus.html">Join Us</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>CopyFarLeft</h4>
        <ul>
          <li><a href="concept-note.html">Concept Note</a></li>
          <li><a href="commons-labour-license.html">Commons Labour License</a></li>
          <li><a href="declaration.html">Declaration</a></li>
        </ul>
        <br>
        <h4>Connect</h4>
        <ul>
          <li><a href="mailto:hello@commonscollective.cc">Email Us</a></li>
          <li><a href="https://www.linkedin.com/company/commonscollective/" target="_blank">LinkedIn</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <p><span class="copyleft">Copyleft</span> 2020–2026 Commons Collective. All content available under CopyFarLeft terms.</p>
      <p>Hyderabad, India</p>
    </div>
  </footer>`;

  document.body.insertAdjacentHTML('afterbegin', navHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);

  // Mobile toggle
  const toggle = document.getElementById('navToggle');
  const links = document.getElementById('navLinks');
  toggle.addEventListener('click', function () {
    links.classList.toggle('open');
  });

  // Mobile dropdown toggle
  document.querySelectorAll('.dropdown > a').forEach(function (el) {
    el.addEventListener('click', function (e) {
      if (window.innerWidth <= 900) {
        e.preventDefault();
        el.parentElement.classList.toggle('open');
      }
    });
  });
});
