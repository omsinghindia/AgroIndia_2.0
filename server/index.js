require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
// API_PORT avoids clashing with CRA's PORT=3000 in the same shell / env.
const port = process.env.API_PORT || process.env.PORT || 8000;
const socketport = process.env.SOCKET_PORT || 7000;
// Listen on all interfaces so LAN / hostname access works (not only 127.0.0.1).
const listenHost = process.env.LISTEN_HOST || '0.0.0.0';
const cookieparser = require('cookie-parser');
var cors = require('cors');
var bodyParser = require('body-parser');

const app = express();
const path = require('path');
const db = require('./config/mongoose')




app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(cookieparser());// this both middleware is needed to run before router

// socket

const server = require('http').createServer(app);

const chatSockets = require('./config/chat_sockets').chatSockets(server);

server.on('error', function (err) {
    if (err.code === 'EADDRINUSE') {
        console.warn('Socket server: port', socketport, 'already in use; set SOCKET_PORT or free the port. REST API on', port, 'still runs.');
    } else {
        console.warn('Socket server error:', err.message);
    }
});

server.listen(socketport, listenHost, function () {
    console.log("socket on", listenHost + ":" + socketport);
});

app.use('/', require('./routes/index_route'));
app.use(express.static('static'));
// app.use(bodyParser.json());

app.set('view engine', 'ejs');
app.set('views', './views');


const apiServer = app.listen(port, listenHost, function () {
    console.log("REST API on", listenHost + ":" + port);
});

apiServer.on('error', function (err) {
    if (err.code === 'EADDRINUSE') {
        console.error('REST API: port', port, 'already in use. Set API_PORT or stop the other process.');
    } else {
        console.error('REST API error:', err.message);
    }
    process.exit(1);
});