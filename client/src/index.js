import m from "mithril";
import { TopPage } from "./top-page";
import { BoardPage } from "./board-page";

const root = document.getElementById("root");
m.route(root, "/", {
	"/": TopPage,
	"/b/:id": BoardPage,
});