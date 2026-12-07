import { css, html, LitElement, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import "./directive-demo-item.lit";

@customElement("directive-demo-two")
export class DirectiveDemoTwo extends LitElement {
	static styles = css`
		:host {
			display: block;
			color: black;
		}

		directive-demo-item {
			display: list-item;
			margin-inline-start: 2.5rem;
		}
	`;

	@state() private showList = true;
	@state() private items = ["Template", "Script", "Style"];

	private toggleList() {
		this.showList = !this.showList;
	}

	private addItem() {
		this.items = [...this.items, "new element"];
	}

	render() {
		return html`
			<section>
				<h2>Lit render() example</h2>
				<button type="button" @click=${this.toggleList} aria-expanded=${this.showList}>
					${this.showList ? "Hide list" : "Show list"}
				</button>

				${this.showList ? html`
					<h3>Lit components</h3>
					<div role="list">
						${this.items.map((item) => html`
							<directive-demo-item
								.label=${item}
								@click=${this.addItem}
								role="listitem"
							></directive-demo-item>
						`)}
					</div>
				` : nothing}
			</section>
		`;
	}
}
