// The back office API: login, logout, status, check, import (see backoffice/).
import { handle } from "../../../../backoffice/server.js";

export const prerender = false;
export const ALL = ({ request, params }) => handle(request, params.action);
