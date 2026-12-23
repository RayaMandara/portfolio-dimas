(() => {
  const root = document.documentElement;
  const pointer = document.createElement('div');
  pointer.id = 'snoopy-pointer';
  pointer.setAttribute('aria-hidden', 'true');
  pointer.innerHTML = `
    <svg viewBox="65 38 340 252">
      <clipPath id="cursor-head">
        <path d="M120 138Q128 86 192 59L216 47 216 53Q236 54 254 65L247 55Q258 59 262 73L273 77Q299 60 319 85C410 100 426 227 339 243Q275 259 277 281L236 282Q232 267 181 261Q160 302 119 266Q104 254 96 208Q88 237 75 224Q70 216 102 173Z"/>
      </clipPath>
      <image href="assets/snoopy-cool.jpg" width="496" height="536" clip-path="url(#cursor-head)"/>
    </svg>`;
  const photo = pointer.querySelector('image');
  let ready = false;
  photo.addEventListener('load', () => { ready = true; });
  document.body.append(pointer);

  function hide() {
    root.classList.remove('with-snoopy');
    pointer.classList.remove('pressed');
  }
  function move(event) {
    if (!ready || event.pointerType !== 'mouse' || event.clientX >= root.clientWidth) {
      hide();
      return;
    }
    pointer.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    pointer.classList.toggle('active', Boolean(event.target.closest('button,a[href]')));
    root.classList.add('with-snoopy');
  }
  document.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerdown', event => {
    move(event);
    pointer.classList.toggle('pressed', event.pointerType === 'mouse');
  });
  window.addEventListener('pointerup', () => pointer.classList.remove('pressed'));
  root.addEventListener('pointerleave', hide);
  window.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
})();
