import { io } from "socket.io-client";
import React from "react";
import { getSocketUrl } from "../../../config/apiBase";

export const socket = io(getSocketUrl(), { transports: ["websocket", "polling"] });
// app context
export const AppContext = React.createContext();