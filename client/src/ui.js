import m from "mithril";

class NavBarView {
	view(vnode) {
		return m("nav.navbar.navbar-expand-sm.navbar-dark.bg-dark.fixed-top",
			[
				m(".container", [
					m("a.navbar-brand", { href: "/" }, "Group Board"),
					m(
						"div.collapse.navbar-collapse",
						m(
							"ul.navbar-nav.mr-auto",
							[
								m(NavItemView, { href: "/", label: "Top" }),
							]
						)
					)
				])
			]
		);
	}
}

class NavItemView {
	view(vnode) {
		return m("li.nav-item", [
			m("a.nav-link", { href: vnode.attrs.href }, vnode.attrs.label)
		]);
	}
}

class MainView {
	view(vnode) {
		return m("main.container", { style: "margin-top: 70px;" }, vnode.children);
	}
}

class IconView {
	view(vnode) {
		return m("i.bi", {
			class: vnode.attrs.class,
			id: vnode.attrs.id,
		});
	}
}

class PenIconView {
	view(vnode) {
		return m(IconView, { class: "bi-pen" });
	}
}

class RectangleIconView {
	view(vnode) {
		return m(IconView, { class: "bi-square" });
	}
}

class EllipseIconView {
	view(vnode) {
		return m(IconView, { class: "bi-circle" });
	}
}

class EraserIconView {
	view(vnode) {
		return m(IconView, { class: "bi-eraser" });
	}
}

class CursorIconView {
	view(vnode) {
		return m(IconView, { class: "bi-cursor" });
	}
}

export { IconView, PenIconView, RectangleIconView, EllipseIconView, EraserIconView, CursorIconView, NavBarView, MainView };