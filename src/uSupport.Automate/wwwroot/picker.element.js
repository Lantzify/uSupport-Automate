import { html } from '@umbraco-cms/backoffice/external/lit';
import { UmbLitElement } from '@umbraco-cms/backoffice/lit-element';
import { UmbChangeEvent } from '@umbraco-cms/backoffice/event';
import { tryExecute } from '@umbraco-cms/backoffice/resources';
import { umbHttpClient } from '@umbraco-cms/backoffice/http-client';

/**
 * Dropdown of uSupport ticket statuses or types (config "source": "ticket-status" | "ticket-type").
 * Stores the picked ID as a plain string, which the actions already accept.
 */
export default class uSupportAutomatePickerElement extends UmbLitElement {
	static properties = {
		value: { type: String },
		config: { attribute: false },
		_items: { state: true },
	};

	constructor() {
		super();
		this._items = [];
	}

	willUpdate(changed) {
		if (changed.has('config')) this.#load(this.config?.getValueByAlias('source'));
	}

	async #load(source) {
		if (!source) return;
		const { data } = await tryExecute(
			this,
			umbHttpClient.get({
				url: `/umbraco/management/api/v1/usupport/${source}`,
				security: [{ scheme: 'bearer', type: 'http' }],
			}),
		);
		this._items = data ?? [];
	}

	#onChange(e) {
		this.value = e.target.value;
		this.dispatchEvent(new UmbChangeEvent());
	}

	render() {
		// Older automations may have saved a name instead of an ID, so match either.
		const options = [
			{ name: this.localize.term('general_choose'), value: '', selected: !this.value },
			...this._items.map((i) => ({
				name: i.name,
				value: i.id,
				selected: i.id === this.value || i.name === this.value,
			})),
		];
		return html`<uui-select label="Select" .options=${options} @change=${this.#onChange}></uui-select>`;
	}
}

customElements.define('usupport-automate-picker', uSupportAutomatePickerElement);
