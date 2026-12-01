/**
 * Directiva v-reveal: anima la entrada de un elemento cuando aparece en pantalla.
 * Uso: v-reveal o v-reveal="índice" para escalonar.
 */
let observer;

const getObserver = () => {
  observer ??= new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
  );
  return observer;
};

export const reveal = {
  mounted(el, binding) {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-i', binding.value ?? 0);
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible');
      return;
    }
    getObserver().observe(el);
  },
  unmounted(el) {
    observer?.unobserve(el);
  },
};
