import {io} from 'socket.io-client';

class SocketManager {
  constructor() {
    this.socket = io.connect('http://192.168.226.181:3000');

    this.socket.on('connect', () => console.log('Connected to server'));
  }

  // emit function

  createMainRoom(mainRoom) {
    this.socket.emit('createMainRoom', mainRoom);
  }

  newUserJoinedInMainRoom(cb) {
    this.socket.on('newUserJoined', cb);
  } 

  joinMainRoom(userName, mainRoom) {
    console.log(userName, mainRoom);
    this.socket.emit('join-main-room', {userName, roomName: mainRoom});
  }

  sendIceCandidate(type, userId, candidate) {
    // console.log('onSendIceCandidate : ',candidate, to)
    this.socket.emit('ice-candidate', {type, userId, candidate});
  }

  sendOffer(type, userId, offer) {
    this.socket.emit('offer', {type, userId, offer});
  }

  sendAnswer(type, creatorId, answer) {
    this.socket.emit('answer', {type, creatorId, answer});
  }

  receviedOffer(cb) {
    this.socket.on(cb);
  }

  receviedAnswer(cb) {
    this.socket.on(cb);
  }

  receviedIceCandidate(cb) {
    this.socket.on(cb);
  }
}

const socketManager = new SocketManager();

export default socketManager;
