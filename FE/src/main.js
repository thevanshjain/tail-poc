import {io} from "socket.io-client";

const socket = io("http://localhost:3002", {
  transports: ["websocket"] 
});

socket.on("connect", () => {
    console.log("Connected to server with ID:", socket.id);
});


export default socket;