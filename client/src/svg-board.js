import m from "mithril";
import { SvgBoardTool } from "./svg-board-tool";
import { io } from "socket.io-client";
import { createShape } from "./svg-object";

function createNewBoard() {
	return m.request({
		url: "/api/create",
		method: "POST",
	}).then((result) => {
		const id = result.id;
		return id;
	}).catch((err) => {
		console.error("Error creating new board:", err);
		throw err;
	});
}

/**
 * ホワイトボード管理クラス
 */
class SvgBoard {
	#id = "";
	#socket = io();
	#objects = [];
	#tool = new SvgBoardTool();
	#selectionRect = [0, 0, 0, 0]; // 選択領域の矩形オブジェクト（x0, y0, x1, y1）
	#strokeColor = "black";

	constructor(id) {
		if(!id || id === "") {
			throw new Error("Board ID is required");
		}
		this.#id = id;
		this.#initSocket();
	}

	get id() {
		return this.#id;
	}

	get objects() {
		return this.#objects;
	}

	get tool() {
		return this.#tool;
	}

	get selectedObject() {
		return this.#objects.find(o => o.selected);
	}

	get selectedObjects() {
		return this.#objects.filter(o => o.selected);
	}

	get selectionRect() {
		return this.#selectionRect;
	}

	get strokeColor() {
		return this.#strokeColor;
	}

	set strokeColor(color) {
		this.#strokeColor = color;
		this.#tool.strokeColor = color;
		for(const obj of this.selectedObjects) {
			obj.stroke = color;
			this.#emitUpdateObject(obj);
		}
		m.redraw();
	}

	appendObject(obj) {
		this.#newObject(obj.id, obj.serialize());
		this.#socket.emit("new_object", this.#id, obj.id, obj.serialize()); // サーバに新規オブジェクトデータを送信
	}

	// 指定されたオブジェクトを削除する
	deleteObject(objId) {
		this.#deleteObject(objId);
		this.#socket.emit("delete_object", this.#id, objId); // サーバに削除するオブジェクトIDを送信
	}

	// 選択されたオブジェクトをすべて削除
	deleteSelectedObjects() {
		for(const obj of this.selectedObjects) {
			this.deleteObject(obj.id);
		}
	}

	selectObject(objId) {
		for(const obj of this.#objects) {
			obj.selected = (obj.id === objId);
		}
		m.redraw();
	}

	selectStart(x, y) {
		this.#selectionRect = [x, y, x, y];
	}

	selectMove(x, y) {
		const x0 = this.#selectionRect[0];
		const y0 = this.#selectionRect[1];
		this.#selectionRect = [
			Math.min(x0, x),
			Math.min(y0, y),
			Math.max(x0, x),
			Math.max(y0, y),
		];
	}

	selectEnd(x, y) {
		this.selectMove(x, y);
		this.#selectTest();
	}

	#selectTest() {
		for(const obj of this.#objects) {
			if(obj.selectTest(...this.#selectionRect)) {
				obj.selected = true;
			}
			else {
				obj.selected = false;
			}
		}
		m.redraw();
	}

	#emitUpdateObject(obj) {
		this.#socket.emit("update_object", this.#id, obj.id, obj.serialize()); // サーバに更新したオブジェクトデータを送信
	}

	#initSocket() {
		this.#socket.emit("join room", this.#id);
		this.#socket.on("initial_objects", (objects) => {
			console.log("Received initial objects:", objects);
			this.#objects = objects.map(objData => {
				const obj = createShape(objData.content);
				obj.board = this;
				return obj;
			});
			m.redraw();
		});
		this.#socket.on("new_object", (id, objData) => this.#newObject(id, objData));
		this.#socket.on("update_object", (id, objData) => this.#updateObject(id, objData));
		this.#socket.on("delete_object", (id) => this.#deleteObject(id));
	}

	#newObject(id, objData) {
		if(!this.#objects.find(o => o.id === id)) {
			const obj = createShape(objData);
			obj.board = this;
			this.#objects.push(obj);
			m.redraw();
		}
	}

	#updateObject(id, objData) {
		const obj = this.#objects.find(o => o.id === id);
		if(obj) {
			obj.update(JSON.parse(objData));
			m.redraw();
		}
	}

	#deleteObject(id) {
		this.#objects = this.#objects.filter(o => o.id !== id);
		m.redraw();
	}
}

export { SvgBoard, createNewBoard };