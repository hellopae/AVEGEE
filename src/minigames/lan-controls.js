import {el} from './util.js';

export function makePowerControl(label) {
  const element = el('div', 'lan-power-control');
  const meter = el('div', 'lan-power-gauge');
  meter.setAttribute('role', 'meter');
  meter.setAttribute('aria-label', label);
  meter.setAttribute('aria-valuemin', '0');
  meter.setAttribute('aria-valuemax', '100');
  meter.setAttribute('aria-valuenow', '0');
  meter.append(el('i', 'lan-power-needle'));
  const button = el('button', 'gold lan-power-button');
  button.type = 'button';
  element.append(meter, button);
  let previous = 0;
  return {element, button, update(value) {
    const percent = Math.round(value);
    if (percent === previous) return;
    previous = percent;
    meter.style.setProperty('--lan-power', percent+'%');
    meter.setAttribute('aria-valuenow', String(percent));
  }};
}
