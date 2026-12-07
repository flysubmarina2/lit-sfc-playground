import { html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js"


@customElement("test-two")
export class Test2 extends LitElement {
	@property() name = "World";

     render() {
        return html`<div>1</div>`
    }
}