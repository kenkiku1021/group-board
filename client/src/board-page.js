import m from "mithril";
import { SvgBoardView } from "./svg-board-view";

class BoardPage {
	view(vnode) {
		return [
			m("main.container-fluid", [
				m(SvgBoardView, { boardId: vnode.attrs.id }),
			]),
		];
	}
}

export { BoardPage };