/**
 * Reusable pricing card as a Web Component.
 *
 * Usage (HTML):
 *   <pricing-card
 *     title="Basic Plan"
 *     price="$9.99 /month"
 *     features="1 GB Storage,Basic Support,All Core Features"
 *     button-text="Start Trial">
 *   </pricing-card>
 *
 * Usage (JavaScript):
 *   PricingCard.create({
 *     title: 'Pro Plan',
 *     price: '$19.99 /month',
 *     features: ['10 GB Storage', 'Priority Support'],
 *     buttonText: 'Get Started',
 *     onSelect: () => console.log('Selected Pro Plan'),
 *   });
 */

const cardStylesPromise = fetch(new URL('./pricing-card.css', import.meta.url)).then(
  (response) => response.text()
);

class PricingCard extends HTMLElement {
  static stylesReady = cardStylesPromise.then((css) => {
    PricingCard.cssText = css;
  });
  static get observedAttributes() {
    return ['title', 'price', 'features', 'button-text'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._content = document.createElement('div');
    this.shadowRoot.append(this._content);
    this._onSelect = null;
    this._stylesInjected = false;
  }

  async connectedCallback() {
    await PricingCard.stylesReady;

    if (!this._stylesInjected) {
      const style = document.createElement('style');
      style.textContent = PricingCard.cssText;
      this.shadowRoot.prepend(style);
      this._stylesInjected = true;
    }

    this.render();
    this.bindEvents();
  }

  attributeChangedCallback() {
    if (this.shadowRoot) {
      this.render();
      this.bindEvents();
    }
  }

  set onSelect(callback) {
    this._onSelect = typeof callback === 'function' ? callback : null;
  }

  get onSelect() {
    return this._onSelect;
  }

  get cardData() {
    const featuresAttr = this.getAttribute('features') || '';
    const features = featuresAttr
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    return {
      title: this.getAttribute('title') || 'Plan',
      price: this.getAttribute('price') || '',
      features,
      buttonText: this.getAttribute('button-text') || 'Start Trial',
    };
  }

  render() {
    const { title, price, features, buttonText } = this.cardData;

    this._content.innerHTML = `
      <article class="pricing">
        <h2 class="title">${this.escapeHtml(title)}</h2>
        <p class="price">${this.escapeHtml(price)}</p>
        <ul class="features">
          ${features.map((feature) => `<li>${this.escapeHtml(feature)}</li>`).join('')}
        </ul>
        <button type="button" class="btn">${this.escapeHtml(buttonText)}</button>
      </article>
    `;
  }

  bindEvents() {
    const button = this._content.querySelector('.btn');
    if (!button) return;

    button.addEventListener('click', () => {
      this.dispatchEvent(
        new CustomEvent('select', {
          bubbles: true,
          composed: true,
          detail: this.cardData,
        })
      );

      if (this._onSelect) {
        this._onSelect(this.cardData);
      }
    });
  }

  escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Factory helper: Card({ title, price, features, buttonText, onSelect })
   */
  static create({ title, price, features = [], buttonText = 'Start Trial', onSelect } = {}) {
    const card = document.createElement('pricing-card');
    card.setAttribute('title', title);
    card.setAttribute('price', price);
    card.setAttribute('features', features.join(','));
    card.setAttribute('button-text', buttonText);
    if (onSelect) card.onSelect = onSelect;
    return card;
  }
}

if (!customElements.get('pricing-card')) {
  customElements.define('pricing-card', PricingCard);
}

export { PricingCard };
