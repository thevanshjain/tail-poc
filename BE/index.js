import { Server } from "socket.io";
import { createReadStream, watch } from "fs";
import { createInterface } from "readline";

const io = new Server(3002, {
  cors: {
    origin: "*", // Allow all origins for POC (restrict in production)
    methods: ["GET", "POST"]
  }
});

console.log("PID:", process.pid)
const FILE = "./tail.txt";
const DEFAULT_LINES = 10;

// readFile(n) reads the last n lines from the file.
// Instead of loading the whole file into memory at once (which is slow for big files),
// we use a "stream" — it reads the file piece by piece (64KB at a time).
// readline helps us process it one line at a time as it comes in.
const readFile = (n) => new Promise((resolve) => {
    const lines = []; // this array will hold the last n lines we have seen so far

    const rl = createInterface({
        input: createReadStream(FILE, { encoding: "utf-8" }), // open file as a stream
        crlfDelay: Infinity, // handle both Windows (\r\n) and Unix (\n) line endings
    });

    rl.on("line", (line) => {
        if (line) lines.push(line); // add new line to the end of our array

        // if we have more than n lines, remove the oldest one from the front.
        // this way the array never holds more than n lines at a time.
        if (lines.length > n) lines.shift();
    });

    // file is fully read — join all lines with newline and return
    rl.on("close", () => resolve(lines.join("\n")));
});

io.on("connection", async (socket) => {
    console.log("BE user connected");
    socket.data.n = DEFAULT_LINES;
    socket.emit("welcome", await readFile(socket.data.n));

    socket.on("setLines", async (n) => {
        socket.data.num = n;
        socket.emit("welcome", await readFile(n));
    });
})
watch(FILE, async () => {
    for (const [, socket] of io.sockets.sockets) {
        socket.emit("welcome", await readFile(socket.data.num ?? DEFAULT_LINES));
    }
});
