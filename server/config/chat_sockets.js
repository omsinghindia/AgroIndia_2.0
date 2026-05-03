const Notification = require('../models/Notification')
const { appendExpertRoomMessage, findRoomMessages } = require('../services/expertMessageService');
const { normalizeExpertRoomId, canonicalExpertRoomId } = require('../utils/expertChat');

let ioInstance = null;
module.exports.getIo = function () {
  return ioInstance;
};

async function getnotifications(room){
    let msg = Notification.find({to : room});
    return msg;
  }

module.exports.chatSockets = function(socketServer){
    const io = require('socket.io')(socketServer, {
        cors: {
          // Match Express `cors({ origin: true })` — LAN / hostname dev URLs must be allowed or farmers cannot connect.
          origin: true,
          methods: ['GET', 'POST'],
          credentials: true,
        }
      })
    ioInstance = io;

    io.on('connection', function(socket){
        console.log('new connection received', socket.id);
    
        socket.on('disconnect', function(){
            console.log('socket disconnected!');
        });
    
        socket.on('join-notificationroom',async function(data)
        {
            // console.log(data);
            socket.join(data.to);
            let roomMessages = await getnotifications(data.to);
            // socket.to(data.to).emit('get-notification',roomMessages);
            // console.log(roomMessages);
            socket.emit('get-notification', roomMessages)
            console.log("join has been completed")
        })
    
        socket.on('send-notification', async function(data){
            // console.log(data);
            const newMessage = await Notification.create({content : data.content ,to: data.to});
            let roomMessages = await getnotifications(data.to);
            console.log(roomMessages);
            io.to(data.to).emit('get-notification',roomMessages);
        })

        socket.on('join-in-expertroom',async function(data)
        {
          const roomid = data.roomid
            ? normalizeExpertRoomId(data.roomid)
            : canonicalExpertRoomId(data.Farmer, data.expert_email);

          console.log('expert room join', roomid);
          socket.join(roomid);
          let messages = await findRoomMessages(roomid);
          console.log(messages);
          socket.emit("get-roommessages",messages);
          console.log("Join in Experts room");
        });

        
        socket.on('send-message-in-expertroom',async function(data)
        {
          const { rid, messages } = await appendExpertRoomMessage(data);
          console.log(messages.length);
          console.log("Send message in expertroom");
          io.to(rid).emit('get-roommessages',messages);
        })

        /** WebRTC signaling for Expert Talk voice/video (relay only; TURN may be needed for strict NAT) */
        socket.on('expert-webrtc-signal', function (data) {
          try {
            const rid = data.roomid
              ? normalizeExpertRoomId(String(data.roomid))
              : canonicalExpertRoomId(data.Farmer_number ?? data.Farmer, data.expert_email);
            if (!rid) return;
            socket.to(rid).emit('expert-webrtc-signal', {
              roomid: rid,
              fromRole: data.fromRole,
              payload: data.payload,
            });
          } catch (e) {
            console.warn('expert-webrtc-signal', e);
          }
        });


    });

}