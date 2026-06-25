import {io} from "socket.io-client";

const socket = io(process.env.REACT_APP_SOCKET_URL || window.location.origin, {
  transports: ["websocket"]
});


socket.on("connect", () => {
    console.log("Connected to server with ID:", socket.id);
});


export default socket;