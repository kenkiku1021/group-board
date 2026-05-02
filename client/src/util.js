export function isDevelopment() {
	return location.hostname === "localhost" && location.port === "8080";
}
