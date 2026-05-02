import m from "mithril";
import { SvgBoardTool, ToolType } from "./svg-board-tool";
import { PenIconView, RectangleIconView, EllipseIconView, EraserIconView, CursorIconView } from "./ui";
import { SvgBoard } from "./svg-board";

const DRAWING_DASHARRAY = "4 2";
const MIN_MOVE_DISTANCE = 10;
const SELECTED_STOKE_COLOR = "gold";
const SELECT_RECT_COLOR = "gray";
const SELECT_RECT_DASHARRAY = "4 4";
const COLORS = ["black", "red", "blue", "green"];

class SvgBoardView {
	oninit(vnode) {
		vnode.state.isDrawing = false;
		vnode.state.isSelecting = false;
		vnode.state.prevX = 0;
		vnode.state.prevY = 0;
		vnode.state.board = new SvgBoard(vnode.attrs.boardId); // ボード管理オブジェクト
		vnode.state.currentObject = null; // 現在編集中のオブジェクト
	}

	oncreate(vnode) {
		vnode.dom.addEventListener("pointerdown", (e) => this.pointerDown(vnode, e));
		vnode.dom.addEventListener("pointermove", (e) => this.pointerMove(vnode, e));
		vnode.dom.addEventListener("pointerup", (e) => this.pointerUp(vnode, e));
		vnode.dom.addEventListener("pointercancel", (e) => this.pointerUp(vnode, e));
		vnode.dom.addEventListener("pointerleave", (e) => this.pointerUp(vnode, e));
		window.addEventListener("keydown", (e) => this.keyDown(vnode, e));
	}

	onremove(vnode) {
		window.removeEventListener("keydown", (e) => this.keyDown(vnode, e));
	}

	view(vnode) {
		return [
			m("svg.svg-board", {
				xmlns: "http://www.w3.org/2000/svg",
				version: "1.1",
			}, [
				// 既存オブジェクトの表示
				vnode.state.board.objects.map((obj) => {
					return createObjectView(obj, false);
				}),
				// 編集中オブジェクトの表示
				vnode.state.isDrawing ? createObjectView(vnode.state.currentObject, true) : null,
				// 選択領域の表示
				vnode.state.isSelecting ? m(SelectionRectView, { rect: vnode.state.board.selectionRect }) : null,
			]),
			m(ToolButtonsView, {
				board: vnode.state.board,
				tool: vnode.state.board.tool, 
				boardId: vnode.state.board.id,
				onerase: () => {
					// 選択されたオブジェクトをすべて削除する
					vnode.state.board.deleteSelectedObjects();
				},
			}),
		];
	}

	pointerDown(vnode, e) {
		if(vnode.state.board.tool.drawable) {
			// 描画ツールが選択されている場合は、新しいオブジェクトを作成して描画開始
			vnode.state.isDrawing = true;
			vnode.state.currentObject = vnode.state.board.tool.createObject();
			vnode.state.currentObject.start(e.offsetX, e.offsetY);
			vnode.state.prevX = e.offsetX;
			vnode.state.prevY = e.offsetY;
		}
		else if(vnode.state.board.tool.selectable) {
			// 選択ツール
			vnode.state.isSelecting = true;
			vnode.state.prevX = e.offsetX;
			vnode.state.prevY = e.offsetY;
			vnode.state.board.selectStart(e.offsetX, e.offsetY);
		}
		m.redraw();
	}

	pointerMove(vnode, e) {
		if (vnode.state.isDrawing) {
			const dx = e.offsetX - vnode.state.prevX;
			const dy = e.offsetY - vnode.state.prevY;
			if(Math.sqrt(dx*dx + dy*dy) > MIN_MOVE_DISTANCE) {
				// マウスの移動距離が一定値以下の場合は、無視する
				vnode.state.currentObject.move(e.offsetX, e.offsetY);
				vnode.state.prevX = e.offsetX;
				vnode.state.prevY = e.offsetY;
				m.redraw();
			}
		}
		else if(vnode.state.isSelecting) {
			vnode.state.board.selectMove(e.offsetX, e.offsetY);
			m.redraw();
		}
	}

	pointerUp(vnode, e) {
		if (vnode.state.isDrawing) {
			vnode.state.currentObject.end(e.offsetX, e.offsetY);
			vnode.state.board.appendObject(vnode.state.currentObject);
			vnode.state.isDrawing = false;
			vnode.state.currentObject = null;
		}
		else if(vnode.state.isSelecting) {
			vnode.state.board.selectEnd(e.offsetX, e.offsetY);
			vnode.state.isSelecting = false;
		}
		m.redraw();
	}

	keyDown(vnode, e) {
		// Deleteキーが押されたら、選択中のオブジェクトを削除する
		const selectedObject = vnode.state.board.selectedObject;
		if(e.key === "Delete") {
			vnode.state.board.deleteSelectedObjects();
		}
	}
}

/**
 * オブジェクトの表示コンポーネントを生成する
 * @param {*} obj 
 * @param {boolean} isDrawing 
 * @returns 
 */
function createObjectView(obj, isDrawing = false) {
	let view = null;

	if(obj && obj.valid) {
		switch(obj.type) {
			case "path":
				view = m(PathObjectView, { object: obj, isDrawing: isDrawing });
				break;
			case "rectangle":
				view = m(RectangleObjectView, { object: obj, isDrawing: isDrawing });
				break;
			case "ellipse":
				view = m(EllipseObjectView, { object: obj, isDrawing: isDrawing });
				break;
		}
	}

	return view;
}

/**
 * オブジェクト表示コンポーネントの基底クラス
 */
class AbstractObjectView {
	oncreate(vnode) {
		vnode.dom.addEventListener("click", e => {
			// オブジェクトがクリックされたら、選択状態にする
			vnode.attrs.object.select();
		});
	}
}

/**
 * パスオブジェクトの表示コンポーネント
 */
class PathObjectView extends AbstractObjectView {
	view(vnode) {
		return m("path", {
			d: vnode.attrs.object.d,
			stroke: vnode.attrs.object.selected ? SELECTED_STOKE_COLOR : vnode.attrs.object.stroke,
			"stroke-width": vnode.attrs.object.strokeWidth,
			fill: vnode.attrs.object.fill,
		});
	}
}

/**
 * 矩形オブジェクトの表示コンポーネント
 */
class RectangleObjectView extends AbstractObjectView {
	view(vnode) {
		return m("rect", {
			x: vnode.attrs.object.x,
			y: vnode.attrs.object.y,
			width: vnode.attrs.object.width,
			height: vnode.attrs.object.height,
			stroke: vnode.attrs.object.selected ? SELECTED_STOKE_COLOR : vnode.attrs.object.stroke,
			"stroke-width": vnode.attrs.isDrawing ? 1 : vnode.attrs.object.strokeWidth,
			"stroke-dasharray": vnode.attrs.isDrawing ? DRAWING_DASHARRAY : null, // 描画中は点線で表示
			fill: vnode.attrs.object.fill,
		});
	}
}

/**
 * 楕円オブジェクトの表示コンポーネント
 */
class EllipseObjectView extends AbstractObjectView {
	view(vnode) {
		return m("ellipse", {
			cx: vnode.attrs.object.cx,
			cy: vnode.attrs.object.cy,
			rx: vnode.attrs.object.rx,
			ry: vnode.attrs.object.ry,
			stroke: vnode.attrs.object.selected ? SELECTED_STOKE_COLOR : vnode.attrs.object.stroke,
			"stroke-width": vnode.attrs.isDrawing ? 1 : vnode.attrs.object.strokeWidth,
			"stroke-dasharray": vnode.attrs.isDrawing ? DRAWING_DASHARRAY : null, // 描画中は点線で表示
			fill: vnode.attrs.object.fill,
		});
	}
}

/**
 * ツール選択ボタン群の表示コンポーネント
 */
class ToolButtonsView {
	view(vnode) {
		return m(".tool-buttons.d-flex", [
			m(ToolButtonView, {
				active: vnode.attrs.tool.type === ToolType.CURSOR,
				onclick: e => {
					vnode.attrs.tool.type = ToolType.CURSOR;
				}
			}, m(CursorIconView)),
			m(ToolButtonView, {
				active: vnode.attrs.tool.type === ToolType.PEN,
				onclick: e => {
					vnode.attrs.tool.type = ToolType.PEN;
				}
			}, m(PenIconView)),
			m(ToolButtonView, {
				active: vnode.attrs.tool.type === ToolType.RECTANGLE,
				onclick: e => {
					vnode.attrs.tool.type = ToolType.RECTANGLE;
				}
			}, m(RectangleIconView)),
			m(ToolButtonView, {
				active: vnode.attrs.tool.type === ToolType.ELLIPSE,
				onclick: e => {
					vnode.attrs.tool.type = ToolType.ELLIPSE;
				}
			}, m(EllipseIconView)),
			m(ToolButtonView, {
				onclick: e => {
					if(vnode.attrs.onerase) {
						vnode.attrs.onerase();
					}
				}
			}, m(EraserIconView)),
			m(ColorButtonsView, { board: vnode.attrs.board }),
			m("button.btn.btn-sm.btn-outline-primary[type=button]", {
				onclick: e => {
					navigator.clipboard.writeText(vnode.attrs.boardId);
					alert("コピーしました");
				}
			}, "ホワイトボードIDをコピー"),
		]);
	}
}

/**
 * ツールボタンの表示コンポーネント
 */
class ToolButtonView {
	view(vnode) {
		return m("button.btn.btn-sm[type=button]", {
			class: vnode.attrs.active ? "btn-primary" : "btn-outline-primary",
			onclick: vnode.attrs.onclick
		}, vnode.children);
	}
}

/**
 * カラー選択ボタンの表示コンポーネント
 */
class ColorButtonsView {
	view(vnode) {
		return m(".color-buttons", COLORS.map(color => {
			return m("button.btn.btn-sm[type=button]", {
				class: vnode.attrs.board.strokeColor === color ? "btn-primary" : "btn-outline-primary",
				style: { backgroundColor: color },
				onclick: e => {
					vnode.attrs.board.strokeColor = color;
				}
			}, m(RectangleIconView));
		}));
	}
}

/**
 * 選択領域を表す矩形オブジェクトの表示コンポーネント
 */
class SelectionRectView {
	view(vnode) {
		return m("rect.selection-rect", {
			x: vnode.attrs.rect[0],
			y: vnode.attrs.rect[1],
			width: vnode.attrs.rect[2] - vnode.attrs.rect[0],
			height: vnode.attrs.rect[3] - vnode.attrs.rect[1],
			stroke: SELECT_RECT_COLOR,
			"stroke-width": 1,
			"stroke-dasharray": SELECT_RECT_DASHARRAY,
			fill: "transparent",
		});
	}
}

export { SvgBoardView };