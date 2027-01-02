// Both classroom scenes use the recording's clock, including after a seek.
const classMotion = (() => {
  const smooth = x => x * x * (3 - 2 * x);
  function voice(track, audio, peak = 15) {
    if (audio.paused || audio.ended) return 0;
    const frame = (audio.currentTime + .035) * 25;
    const i = Math.floor(frame);
    const value = index => parseInt(track[index] || '0', 16) / peak;
    const mix = frame - i;
    return value(i) * (1 - mix) + value(i + 1) * mix;
  }
  function speak(mouth, x, y, level) {
    const width = .79 + .21 * level;
    mouth.setAttribute('transform',
      'translate('+x+' '+y+') scale('+width+' '+level+') translate('+(-x)+' '+(-y)+')');
    mouth.nextElementSibling.style.opacity = Math.max(0, 1 - 5 * level);
  }

  // Ease into and out of a crossing. Each foot travels only on its own step.
  function walk(legs, progress, distance, steps, guest, trousers = false) {
    const ramp = .12;
    const edge = Math.min(progress, 1 - progress);
    const eased = (edge < ramp ? edge * edge / (2 * ramp) : edge - ramp / 2) / (1 - ramp);
    const position = progress < .5 ? eased : 1 - eased;
    const phase = position * steps;
    const step = Math.min(steps - 1, Math.floor(phase));
    const fraction = phase - step;
    const weight = smooth(Math.min(1, edge / ramp));
    const swing = Math.sin(Math.PI * phase) * weight;
    const bob = -4 * Math.abs(swing);
    legs.forEach((leg, i) => {
      const moving = step % 2 === i;
      const start = Math.max(0, step - 1);
      const end = Math.min(steps, step + 1);
      const planted = moving ? start + (end - start) * smooth(fraction) : step;
      const direction = guest ? (i ? 1 : -1) : (i ? -1 : 1);
      const dx = direction * distance * (planted - phase) / steps;
      const lift = moving ? Math.sin(Math.PI * fraction) : 0;
      const dy = -15 * lift - (guest ? 0 : bob);
      const knee = dx * .5 + Math.sign(distance) * direction * lift * 14;
      const shin = leg.querySelector('.stride-leg');
      const shoe = leg.querySelector('use');
      const top = guest ? bob : -9;
      const ankle = (guest ? 117 : 86) + dy;
      if (trousers) {
        shin.setAttribute('d', 'M-23 -6 Q'+(knee-21)+' 43 '+(dx-23)+' '+(ankle+1)+
          'q15 1 30 0 Q'+(knee+20)+' 46 25 -6Z');
      } else if (guest) {
        shin.setAttribute('d','M-22 '+top+' Q'+(knee-22)+' 58 '+(dx-17)+' '+ankle+
          'h34 Q'+(knee+22)+' 58 23 '+top+'Z');
      } else {
        shin.setAttribute('d','M-13 -9 Q'+(knee-8)+' 42 '+(dx-23)+' '+ankle+
          'l-8 9 23 -6 Q'+(knee+15)+' 42 11 -8');
      }
      shoe.setAttribute('transform','translate('+dx+' '+dy+') rotate('+
        (direction * Math.sign(distance) * lift * 12)+' 0 '+(guest ? 115 : 85)+')');
    });
    return {position, weight, swing, bob};
  }
  return {walk, voice, speak};
})();
