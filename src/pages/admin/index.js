// The back office page (see backoffice/). Runs on the server, so it is not
// built into a static file like the rest of the site.
import { handle } from "../../../backoffice/server.js";

export const prerender = false;
export const ALL = ({ request }) => handle(request, null);
