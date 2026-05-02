import { EllipseShape, PathShape, RectangleShape } from "./svg-object";

const ToolType = {
	CURSOR: 0,
	PEN: 1,
	RECTANGLE: 2,
	ELLIPSE: 3,
}

const DRAWABLE_TOOLS = [ToolType.PEN, ToolType.RECTANGLE, ToolType.ELLIPSE];

class SvgBoardTool {
	#type = ToolType.PEN;
	#strokeColor = "black";

	constructor() {
	}

	get type() {
		return this.#type;
	}	

	set type(value) {
		this.#type = value;
	}

	get drawable() {
		return DRAWABLE_TOOLS.includes(this.#type);
	}

	get selectable() {
		return this.#type === ToolType.CURSOR;
	}

	get strokeColor() {
		return this.#strokeColor;
	}

	set strokeColor(color) {
		this.#strokeColor = color;
	}

	createObject() {
		let object;
		switch(this.#type) {
			case ToolType.PEN:
				object = new PathShape();
				break;
			case ToolType.RECTANGLE:
				object = new RectangleShape();
				break;
			case ToolType.ELLIPSE:
				object = new EllipseShape();
				break;
		}

		if(object) {
			object.stroke = this.#strokeColor;
		}
		return object;
	}
}

export { ToolType, SvgBoardTool };