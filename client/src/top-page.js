import m from "mithril";
import { MainView, NavBarView } from "./ui";
import { createNewBoard } from "./svg-board";

class TopPage {
	oninit(vnode) {
		vnode.state.boardIdInput = "";
	}

	view(vnode) {
		return [
			m(NavBarView),
			m(MainView, [
				m("p", [
					m("button[type=button].btn.btn-primary", {
						onclick: e => {
							createNewBoard().then(boardId => {
								m.route.set("/b/:id", { id: boardId });
							});
						}
					}, "ホワイトボードを作成"),
				]),
				m("p", [
					m(".input-group.mb-3", [
						m("input.form-control[type=text][placeholder=ホワイトボードIDを入力]", {
							value: vnode.state.boardIdInput,
							oninput: e => {
								vnode.state.boardIdInput = e.target.value;
							}
						}),
						m("button[type=button].btn.btn-primary", {
							disabled: vnode.state.boardIdInput.trim() === "",
							onclick: e => {
								if(vnode.state.boardIdInput.trim() !== "") {
									m.route.set("/b/:id", { id: vnode.state.boardIdInput.trim() });
								}
							}
						}, "参加"),
					]),
				]),
			]),
		];
	}
}

export { TopPage };