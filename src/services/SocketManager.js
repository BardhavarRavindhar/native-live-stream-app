import {io} from 'socket.io-client';

class SocketManager {
  constructor() {
    this.socket = io.connect('http://192.168.226.181:3000');

    this.socket.on('connect', () => console.log('Connected to server'));
  }

  // <==== Main Room Sockets ====>

  createMainRoom(mainRoom) {
    this.socket.emit('createMainRoom', mainRoom);
  }

  //<------------------------>

  joinMainRoom(userName, mainRoom) {
    this.socket.emit('join-main-room', {userName, roomName: mainRoom});
  }

  newUserJoinedInMainRoom(cb) {
    this.socket.on('newUserJoined', cb);
  }

  onUpdatedUserList(cb) {
    this.socket.on('update-user-list', cb);
  }

  // <==== End Of Main Room Sockets ====>

  // <=====Main Room Live Stream Peer Sockets====>

  sendOffer(userId, offer) {
    this.socket.emit('offer', {userId, offer});
  }

  receviedOffer(cb) {
    this.socket.on('offer', cb);
  }

  sendAnswer(creatorId, answer) {
    this.socket.emit('answer', {creatorId, answer});
  }

  receviedAnswer(cb) {
    this.socket.on('answer', cb);
  }

  sendIceCandidate(userId, candidate) {
    this.socket.emit('ice-candidate', {userId, candidate});
  }

  receviedIceCandidate(cb) {
    this.socket.on('ice-candidate', cb);
  }

  // <=====End Of Main Room Live Stream Peer Sockets====>

  // <==== SubRoom Sockets ====>

  // <------------------>
  onCreateSubRoom(roomName, seatNumber) {
    this.socket.emit('create-sub-room', {roomName, seatNumber});
  }

  onUpdatedSubRoomUserList(cb) {
    this.socket.on('update-sub-room', cb);
  }

  onSubRoomError(cb) {
    this.socket.on('sub-room-error', cb);
  }

  //<----------------------->

  onInviteUserToSubRoom(roomName, userName, userId, seatNumber) {
    this.socket.emit('invite-user-to-sub-room', {
      roomName,
      userName,
      userId,
      seatNumber,
    });
  }

  onSendSubRoomInvitation(cb) {
    this.socket.on('sub-room-invitation', cb);
  }

  onInvitedError(cb) {
    this.socket.on('invited-error', cb);
  }

  //<----------------------->

  onJoinSubRoom(roomName, seatNumber) {
    this.socket.emit('join-sub-room', {roomName, seatNumber});
  }

  onNewUserJoined(cb) {
    this.socket.on('new-user-joined', cb);
  }

  onSubRoomJoinError(cb) {
    this.socket.on('sub-room-not-found', cb);
  }

  //<------------------------>

  onStartStream(
    roomName,
    userId,
    isAudio,
    isVideo,
    isStreamStarted,
    seatNumber,
  ) {
    this.socket.emit('start-stream', {
      roomName,
      userId,
      isAudio,
      isVideo,
      isStreamStarted,
      seatNumber,
    });
  }

  onStreamStarted(cb) {
    this.socket.on('stream-started', cb);
  }

  //<----------------------------->

  onToggleVideo(roomName, userId, isVideo, seatNumber) {
    this.socket.emit('toggle-video', {
      roomName,
      userId,
      isVideo,
      seatNumber,
    });
  }

  onToggleVideoMedia(cb) {
    this.socket.on('toggle-video-media', cb);
  }

  //<------------------------------>

  onToggleAudio(roomName, userId, isAudio, seatNumber) {
    this.socket.emit('toggle-audio', {roomName, userId, isAudio, seatNumber});
  }

  onToggleAudioMedia(cb) {
    this.socket.on('toggle-audio-media', cb);
  }

  //<------------------------------->

  onSwitchCamera(roomName, userId, seatNumber) {
    this.socket.emit('switch-camera', {roomName, userId, seatNumber});
  }

  onCameraSwitched(cb) {
    this.socket.on('camera-switched', cb);
  }

  //<-------------------------------->

  onLeaveSubRoom(roomName, userId) {
    this.socket.emit('leave-sub-room', {roomName, userId});
  }

  onUserLeftSubRoom(cb) {
    this.socket.on('user-left-from-subroom', cb);
  }

  onGettingOwnId(cb) {
    this.socket.on('getting-own-id', cb);
  }

  //<-------------------------------->

  onRemoveFromSubRoom(roomName, userId) {
    this.socket.emit('remove-from-sub-room', {roomName, userId});
  }

  onUserRemovedFromSubRoom(cb) {
    this.socket.on('user-removed-from-sub-room', cb);
  }

  // <==== End Of SubRoom Sockets ====>

  // <==== SubRoom Peer Connection Sockets ====>

  onSendIceCandidate(candidate, userId) {
    this.socket.emit('send-ice-candidate', {candidate, userId});
  }

  onReceiveIceCandidate(cb) {
    this.socket.on('receive-ice-candidate', cb);
  }

  onSendOffer(offer, joinnerId, senderId, senderSeatNumber) {
    this.socket.emit('send-offer', {
      offer,
      joinnerId,
      senderId,
      senderSeatNumber,
    });
  }

  onReceiveOffer(cb) {
    this.socket.on('receive-offer', cb);
  }

  onSendAnswer(answer, creatorId) {
    this.socket.emit('send-answer', {answer, creatorId});
  }

  onReceiveAnswer(cb) {
    this.socket.on('receive-answer', cb);
  }

  //<====== End Of SubRoom Peer Connection Sockets =====>
}

const socketManager = new SocketManager();

export default socketManager;
