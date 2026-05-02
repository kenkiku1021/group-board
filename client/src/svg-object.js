/**4
 * 図形オブジェクトの基底クラス
 */
class AbstractShape {
	#id = crypto.randomUUID(); // オブジェクトを識別するための一意なID
	#storoke = "black";
	#strokeWidth = 2;
	#fill = "transparent";
	#dragging = false;
	#selected = false;
	#board = false;
	type = "";

	get id() {
		return this.#id;
	}

	get type() {
		return this.type;
	}

	get selected() {
		return this.#selected;
	}
	
	set selected(value) {
		this.#selected = !!value;
	}

	get board() {
		return this.#board;
	}

	set board(newBoard) {
		this.#board = newBoard;
	}

	get valid() {
		return false;
	}

	get fill() {
		return this.#fill;
	}

	set fill(value) {
		this.#fill = value;
	}

	get strokeWidth() {
		return this.#strokeWidth;
	}

	set strokeWidth(value) {
		this.#strokeWidth = parseInt(value);
	}

	get stroke() {
		return this.#storoke;
	}

	set stroke(value) {
		this.#storoke = value;
	}

	get dragging() {
		return this.#dragging;
	}

	start(x, y) {
		this.#dragging = true;
	}

	move(x, y) {}
	
	end(x, y) {
		this.#dragging = false;
	}

	select() {
		if(this.#board) {
			this.#board.selectObject(this.#id);
		}
	}

	selectTest(x0, y0, x1, y1) {
		// 選択領域との交差判定を行う
		return false;
	}

	update(obj) {
	}

	/**
	 * オブジェクトの状態をシリアライズしてJSON文字列として返す
	 */
	serialize() {}

	/**
	 * JSON文字列からオブジェクトの状態を復元する
	 */
	deserialize(data) {
		const obj = JSON.parse(data);
		this.#id = obj.id;
		this.type = obj.type;
		this.#storoke = obj.stroke;
		this.#strokeWidth = obj.strokeWidth;
		this.#fill = obj.fill;
	}
}

/**
 * パス図形オブジェクト
 */
class PathShape extends AbstractShape {
	#points = [];

	constructor(data = null) {
		super();
		this.type = "path";
		if(data) {
			this.deserialize(data);
		}
	}

	valid() {
		return this.#points.length >= 2;
	}

	start(x, y) {
		super.start(x, y);
		this.#points = [[x, y]];
	}

	move(x, y) {
		super.move(x, y);
		this.#points.push([x, y]);
	}

	end(x, y) {
		super.end(x, y);
		this.#points.push([x, y]);
	}

	get d() {
		if (this.#points.length === 0) {
			return "";
		}

		return this.#points.map((point, index) => {
			const [x, y] = point;
			return (index === 0 ? "M" : "L") + x + " " + y;
		}).join(" ");
	}

	update(obj) {
		super.update(obj);
		if(obj.type === "path") {
			this.#points = obj.points;
			this.stroke = obj.stroke;
			this.strokeWidth = obj.strokeWidth;
			this.fill = obj.fill;
		}
	}

	serialize() {
		const data = {
			id: this.id,
			type: this.type,
			stroke: this.stroke,
			strokeWidth: this.strokeWidth,
			fill: this.fill,
			points: this.#points,
		};
		return JSON.stringify(data);
	}

	deserialize(data) {
		super.deserialize(data);
		const obj = JSON.parse(data);
		this.update(obj);
	}

	selectTest(x0, y0, x1, y1) {
		let result = false;
		for(let point of this.#points) {
			if(point[0] >= x0 && point[0] <= x1 && point[1] >= y0 && point[1] <= y1) {
				result = true;
				break;
			}
		}
		return result;
	}
}

class RectangleShape extends AbstractShape {
	#x0 = 0;
	#y0 = 0;
	#topLeft = [0, 0];
	#bottomRight = [0, 0];

	constructor(data = null) {
		super();
		this.type = "rectangle";
		if(data) {
			this.deserialize(data);
		}
	}

	valid() {
		return (this.width > 0) && (this.height > 0);
	}

	#setRect(x, y) {
		this.#topLeft = [Math.min(this.#x0, x), Math.min(this.#y0, y)];
		this.#bottomRight = [Math.max(this.#x0, x), Math.max(this.#y0, y)];
	}

	start(x, y) {
		super.start(x, y);
		this.#x0 = x;
		this.#y0 = y;
		this.#setRect(x, y);
	}
	
	move(x, y) {
		super.move(x, y);
		this.#setRect(x, y);
	}

	end(x, y) {
		super.end(x, y);
		this.#setRect(x, y);
	}

	get x() {
		return this.#topLeft[0];
	}

	get y() {
		return this.#topLeft[1];
	}

	get width() {
		return this.#bottomRight[0] - this.#topLeft[0];
	}

	get height() {
		return this.#bottomRight[1] - this.#topLeft[1];
	}

	update(obj) {
		super.update(obj);
		if(obj.type === "rectangle") {
			this.#topLeft = [obj.x, obj.y];
			this.#bottomRight = [obj.x + obj.width, obj.y + obj.height];
			this.stroke = obj.stroke;
			this.strokeWidth = obj.strokeWidth;
			this.fill = obj.fill;
		}
	}

	serialize() {
		const data = {
			id: this.id,
			type: this.type,
			stroke: this.stroke,
			strokeWidth: this.strokeWidth,
			fill: this.fill,
			x: this.x,
			y: this.y,
			width: this.width,
			height: this.height,
		};
		return JSON.stringify(data);
	}

	deserialize(data) {
		super.deserialize(data);
		const obj = JSON.parse(data);
		this.update(obj);
	}

	selectTest(x0, y0, x1, y1) {
		return this.#topLeft[0] <= x1 && this.#bottomRight[0] >= x0 && this.#topLeft[1] <= y1 && this.#bottomRight[1] >= y0;
	}
}

class EllipseShape extends AbstractShape {
	#x0 = 0;
	#y0 = 0;
	#center = [0, 0];
	#radiusX = 0;
	#radiusY = 0;

	constructor(data = null) {
		super();
		this.type = "ellipse";
		if(data) {
			this.deserialize(data);
		}
	}

	valid() {
		return (this.#radiusX > 0) && (this.#radiusY > 0);
	}

	#update(x, y) {
		this.#center = [(this.#x0 + x) / 2, (this.#y0 + y) / 2];
		this.#radiusX = Math.abs(x - this.#x0) / 2;
		this.#radiusY = Math.abs(y - this.#y0) / 2;
	}

	start(x, y) {
		super.start(x, y);
		this.#x0 = x;
		this.#y0 = y;
		this.#update(x, y);
	}

	move(x, y) {
		super.move(x, y);
		this.#update(x, y);
	}

	end(x, y) {
		super.end(x, y);
		this.#update(x, y);
	}

	get cx() {
		return this.#center[0];
	}

	get cy() {
		return this.#center[1];
	}

	get rx() {
		return this.#radiusX;
	}

	get ry() {
		return this.#radiusY;
	}

	update(obj) {
		super.update(obj);
		if(obj.type === "ellipse") {
			this.#center = [obj.cx, obj.cy];
			this.#radiusX = obj.rx;
			this.#radiusY = obj.ry;
			this.stroke = obj.stroke;
			this.strokeWidth = obj.strokeWidth;
			this.fill = obj.fill;
		}
	}

	serialize() {
		const data = {
			id: this.id,
			type: this.type,
			stroke: this.stroke,
			strokeWidth: this.strokeWidth,
			fill: this.fill,
			cx: this.cx,
			cy: this.cy,
			rx: this.rx,
			ry: this.ry,
		};
		return JSON.stringify(data);
	}

	deserialize(data) {
		super.deserialize(data);
		const obj = JSON.parse(data);
		this.update(obj);
	}

	selectTest(x0, y0, x1, y1) {
		return (this.cx + this.rx >= x0) && (this.cx - this.rx <= x1) && (this.cy + this.ry >= y0) && (this.cy - this.ry <= y1);
	}
}

/**
 * JSON文字列から適切な図形オブジェクトを作成する
 * @param {*} data 
 * @returns AbstractShape instance
 */
function createShape(data) {
	const obj = JSON.parse(data);
	switch(obj.type) {
		case "path":
			return new PathShape(data);
		case "rectangle":
			return new RectangleShape(data);
		case "ellipse":
			return new EllipseShape(data);
		default:
			return null;
	}
}

export { createShape, PathShape, RectangleShape, EllipseShape };