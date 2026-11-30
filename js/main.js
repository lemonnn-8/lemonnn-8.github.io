(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- live clock ---------- */
  var clockEl = document.getElementById('term-clock');
  function tickClock() {
    if (!clockEl) return;
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    var ss = String(d.getSeconds()).padStart(2, '0');
    clockEl.textContent = hh + ':' + mm + ':' + ss;
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- mobile nav toggle ---------- */
  var navToggle = document.getElementById('nav-toggle');
  var navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- scrollspy ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main .section[id]'));
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
  function updateActiveNav() {
    var scrollPos = window.scrollY + 140;
    var current = sections[0];
    sections.forEach(function (sec) {
      if (sec.offsetTop <= scrollPos) current = sec;
    });
    navAnchors.forEach(function (a) {
      var match = current && a.getAttribute('href') === '#' + current.id;
      a.classList.toggle('active', !!match);
    });
  }
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ---------- scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- hero typing sequence ---------- */
  function typeInto(el, text, speed, cb) {
    if (!el) { if (cb) cb(); return; }
    if (reduceMotion) {
      el.textContent = text;
      if (cb) cb();
      return;
    }
    var i = 0;
    var cursor = document.createElement('span');
    cursor.className = 'type-cursor';
    cursor.textContent = ' ';
    function step() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        el.appendChild(cursor);
        i++;
        setTimeout(step, speed);
      } else {
        cursor.remove();
        if (cb) cb();
      }
    }
    step();
  }

  var nameEl = document.getElementById('type-name');
  var roleEl = document.getElementById('type-role');
  var statusEl = document.getElementById('type-status');

  typeInto(nameEl, 'Anand Kumar Panigrahi', 35, function () {
    typeInto(roleEl, 'Senior Backend Engineer — Go · PostgreSQL · gRPC · Kubernetes · AWS · GCP', 14, function () {
      if (statusEl) statusEl.textContent = 'available for contract work';
    });
  });

  /* ---------- mini interactive terminal ---------- */
  var termLog = document.getElementById('mini-term-log');
  var termInput = document.getElementById('mini-term-input');

  var COMMANDS = {
    help: 'available commands: about, skills, experience, projects, services, contact, resume, github, linkedin, whoami, sudo hire me, clear',
    whoami: 'Anand Kumar Panigrahi — senior backend engineer. Go, PostgreSQL, gRPC, Kubernetes, AWS, GCP.',
    about: 'scrolling to #about ...',
    skills: 'scrolling to #skills ...',
    experience: 'scrolling to #experience ...',
    projects: 'scrolling to #projects ...',
    services: 'scrolling to #services ...',
    contact: 'scrolling to #contact ...',
    resume: 'opening resume ...',
    github: 'opening github.com/anand-panigrahi ...',
    linkedin: 'opening linkedin.com/in/anankr ...'
  };

  var SCROLL_TARGETS = { about: '#about', skills: '#skills', experience: '#experience', projects: '#projects', services: '#services', contact: '#contact' };
  var OPEN_TARGETS = {
    resume: './anand_panigrahi_resume.pdf',
    github: 'https://github.com/anand-panigrahi',
    linkedin: 'https://www.linkedin.com/in/anankr/'
  };

  function appendLine(text, cls) {
    if (!termLog) return;
    var p = document.createElement('p');
    p.className = cls;
    p.textContent = text;
    termLog.appendChild(p);
    termLog.scrollTop = termLog.scrollHeight;
  }

  function runCommand(raw) {
    var cmd = raw.trim();
    appendLine('visitor@anand:~$ ' + cmd, 'echo');
    if (cmd === '') return;
    var key = cmd.toLowerCase();

    if (key === 'clear') {
      termLog.innerHTML = '';
      return;
    }
    if (key === 'sudo hire me') {
      appendLine('permission granted. redirecting to email...', 'out');
      window.location.href = 'mailto:anand.fmwork@gmail.com';
      return;
    }
    if (Object.prototype.hasOwnProperty.call(COMMANDS, key)) {
      appendLine(COMMANDS[key], 'out');
      if (SCROLL_TARGETS[key]) {
        var target = document.querySelector(SCROLL_TARGETS[key]);
        if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      }
      if (OPEN_TARGETS[key]) {
        window.open(OPEN_TARGETS[key], '_blank', 'noopener');
      }
      return;
    }
    appendLine('command not found: ' + cmd + " — type 'help' for available commands.", 'err');
  }

  if (termInput) {
    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var val = termInput.value;
        termInput.value = '';
        runCommand(val);
      }
    });
  }
})();
